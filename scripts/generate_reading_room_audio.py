#!/usr/bin/env python3
"""Generate British-English MP3 narration for configured Reading Room pages.

Long pages are split into sentence-aware chunks before synthesis, then joined
losslessly with FFmpeg so the speech service never receives an oversized text
request. Page extraction deliberately excludes navigation, controls and scripts.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import subprocess
import tempfile
from pathlib import Path

from bs4 import BeautifulSoup
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "audio" / "audio-pages.json"
MAX_CHARS = 3000
PILOT_PAGES = {
    "index.html",
    "literary-history/index.html",
    "literary-criticism/master-revision-centre.html",
    "prose-reading-room/jane-austen/index.html",
    "prose-reading-room/robert-louis-stevenson-jekyll-hyde.html",
    "cat-varc.html",
}


def narration_for(page: Path) -> str:
    soup = BeautifulSoup(page.read_text(encoding="utf-8"), "html.parser")
    title = soup.title.get_text(" ", strip=True) if soup.title else page.stem.replace("-", " ")

    for node in soup.select(
        "script, style, noscript, nav, footer, header, aside, form, button, "
        "select, textarea, input, .audio-player, .rr-audio-player, .site-tour, "
        "#sree-assistant, .sree-assistant, [aria-hidden='true']"
    ):
        node.decompose()

    main = soup.find("main") or soup.find("article") or soup.body or soup
    parts = [title]
    selectors = "h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, caption, dt, dd"
    for node in main.select(selectors):
        text = node.get_text(" ", strip=True)
        if text:
            parts.append(text)

    # Include meaningful table content (headers and cells), which is often
    # essential in chronology, comparison and examination pages.
    for table in main.find_all("table"):
        for row in table.find_all("tr"):
            cells = [cell.get_text(" ", strip=True) for cell in row.find_all(["th", "td"])]
            cells = [cell for cell in cells if cell]
            if cells:
                parts.append(". ".join(cells))

    if len(parts) == 1:
        text = main.get_text(" ", strip=True)
        if text:
            parts.append(text)

    clean = []
    seen = set()
    for part in parts:
        part = re.sub(r"\s+", " ", part).strip()
        if part and part not in seen:
            clean.append(part)
            seen.add(part)
    return "\n\n".join(clean)


def split_text(text: str, limit: int = MAX_CHARS) -> list[str]:
    """Split on paragraph/sentence boundaries while staying below the limit."""
    paragraphs = [p.strip() for p in text.splitlines() if p.strip()]
    chunks: list[str] = []
    current = ""

    def add_piece(piece: str):
        nonlocal current
        piece = piece.strip()
        if not piece:
            return
        candidate = f"{current}\n\n{piece}" if current else piece
        if len(candidate) <= limit:
            current = candidate
        else:
            if current:
                chunks.append(current)
                current = ""
            if len(piece) <= limit:
                current = piece
            else:
                # Last-resort split for a single exceptionally long table row.
                for start in range(0, len(piece), limit):
                    segment = piece[start:start + limit]
                    if len(segment) == limit:
                        chunks.append(segment)
                    else:
                        current = segment

    for paragraph in paragraphs:
        if len(paragraph) <= limit:
            add_piece(paragraph)
            continue
        sentences = re.split(r"(?<=[.!?])\s+", paragraph)
        for sentence in sentences:
            if len(sentence) <= limit:
                add_piece(sentence)
            else:
                add_piece(sentence[:limit])
                remainder = sentence[limit:]
                while len(remainder) > limit:
                    chunks.append(remainder[:limit])
                    remainder = remainder[limit:]
                if remainder:
                    add_piece(remainder)

    if current:
        chunks.append(current)
    return chunks


async def synthesise_chunk(text: str, voice: str, output: Path):
    """Retry transient Edge TTS disconnects and remove incomplete chunk files."""
    delays = (2, 5, 10, 20, 30, 45)
    last_error = None
    for attempt, delay in enumerate(delays, start=1):
        try:
            if output.exists():
                output.unlink()
            await edge_tts.Communicate(text, voice).save(str(output))
            if not output.is_file() or output.stat().st_size < 256:
                raise RuntimeError("TTS returned an empty or incomplete audio chunk.")
            return
        except Exception as exc:
            last_error = exc
            if output.exists():
                output.unlink()
            if attempt == len(delays):
                break
            print(f"  TTS attempt {attempt}/{len(delays)} failed: {exc}; retrying in {delay}s.", flush=True)
            await asyncio.sleep(delay)
    raise RuntimeError(f"Speech synthesis failed after {len(delays)} attempts: {last_error}") from last_error


async def generate_mp3(text: str, voice: str, output: Path):
    output.parent.mkdir(parents=True, exist_ok=True)
    chunks = split_text(text)
    if not chunks:
        raise RuntimeError("No narration text was extracted.")

    with tempfile.TemporaryDirectory(prefix="rr-audio-") as temp_dir:
        temp = Path(temp_dir)
        files = []
        for index, chunk in enumerate(chunks, start=1):
            part = temp / f"part-{index:04d}.mp3"
            await synthesise_chunk(chunk, voice, part)
            files.append(part)
            await asyncio.sleep(0.5)

        concat_list = temp / "concat.txt"
        concat_list.write_text(
            "".join(f"file '{path.as_posix()}'\n" for path in files),
            encoding="utf-8",
        )
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
             "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-c", "copy", str(output)],
            check=True,
        )
    if not output.is_file() or output.stat().st_size < 1024:
        raise RuntimeError(f"MP3 output is missing or unexpectedly small: {output}")


def ensure_player_script(page: Path) -> bool:
    """Ensure every configured HTML page loads the shared audio player."""
    source = page.read_text(encoding="utf-8")
    tag = '<script src="/the-reading-room/assets/reading-room-audio.js?v=3" defer></script>'
    if "reading-room-audio.js" in source:
        updated = re.sub(
            r'<script\b[^>]*reading-room-audio\.js[^>]*></script>',
            tag,
            source,
            flags=re.IGNORECASE,
        )
    elif re.search(r"</body\s*>", source, flags=re.IGNORECASE):
        updated = re.sub(r"</body\s*>", tag + "\n</body>", source, count=1, flags=re.IGNORECASE)
    else:
        updated = source.rstrip() + "\n" + tag + "\n"
    if updated != source:
        page.write_text(updated, encoding="utf-8")
        return True
    return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--changed-files", default="")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--install-player-only", action="store_true")
    parser.add_argument("--pilot", action="store_true", help="Generate the approved pilot pages.")
    parser.add_argument("--batch-index", type=int, default=0, help="Zero-based batch number.")
    parser.add_argument("--batch-size", type=int, default=25, help="Pages per batch.")
    args = parser.parse_args()

    if args.batch_index < 0 or args.batch_size < 1:
        raise SystemExit("Batch index must be non-negative and batch size must be positive.")

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    changed = {line.strip() for line in args.changed_files.splitlines() if line.strip()}

    # Install the shared player on every configured HTML page. This is
    # idempotent and keeps the page markup connected to the catalogue-driven UI.
    installed = 0
    for item in config["pages"]:
        source_page = ROOT / item["page"]
        if source_page.is_file() and ensure_player_script(source_page):
            installed += 1
    print(f"Installed or refreshed the audio player on {installed} HTML pages.")

    if args.install_player_only:
        print("Player installation completed; audio generation was not requested.")
        return

    if args.pilot:
        pages = [item for item in config["pages"] if item["page"] in PILOT_PAGES]
    elif args.all:
        start = args.batch_index * args.batch_size
        pages = config["pages"][start:start + args.batch_size]
        print(
            "Processing batch {}: pages {}-{} of {} (batch size {}).".format(
                args.batch_index + 1, start + 1, start + len(pages),
                len(config["pages"]), args.batch_size
            ),
            flush=True,
        )
    else:
        pages = [item for item in config["pages"] if item["page"] in changed]
    if not pages:
        print("No configured pilot pages changed; nothing to generate.")
        return

    failures = []
    generated = 0
    skipped_existing = 0
    for item in pages:
        source = ROOT / item["page"]
        if not source.is_file():
            raise SystemExit(f"Configured source page is missing: {item['page']}")
        spoken = narration_for(source)
        if len(spoken.strip()) < 25:
            print(f"Skipping page with no meaningful narration text: {item['page']}")
            continue
        target = ROOT / item["audio"]
        if target.is_file() and target.stat().st_size >= 1024:
            print(f"Audio already exists; keeping it: {item['audio']}")
            skipped_existing += 1
            continue
        print(
            f"Generating {target.relative_to(ROOT)} from {item['page']} "
            f"({len(spoken)} characters; {len(split_text(spoken))} speech chunks)"
        )
        try:
            asyncio.run(generate_mp3(spoken, config["voice"], target))
            generated += 1
        except Exception as exc:
            failures.append((item["page"], str(exc)))
            print(f"FAILED page (continuing with remaining pages): {item['page']}: {exc}", flush=True)

    print(f"Audio generation summary: {generated} generated, {skipped_existing} already present, {len(failures)} failed.")
    if failures:
        print("Some pages could not be synthesised in this pass. Successful MP3s will still be committed; run the workflow again to retry only missing files.")
        for page, error in failures:
            print(f" - {page}: {error}")


if __name__ == "__main__":
    main()
