#!/usr/bin/env python3
"""Generate British-English MP3 narration for the configured pilot pages."""
from __future__ import annotations
import argparse, asyncio, json, re, subprocess
from pathlib import Path
from bs4 import BeautifulSoup
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "audio" / "audio-pages.json"

def narration_for(page: Path) -> str:
    soup = BeautifulSoup(page.read_text(encoding="utf-8"), "html.parser")
    title = soup.title.get_text(" ", strip=True) if soup.title else page.stem.replace("-", " ")
    for node in soup.select("script, style, noscript, nav, footer, header, aside, form, button, .audio-player, .site-tour, #sree-assistant, .sree-assistant"):
        node.decompose()
    main = soup.find("main") or soup.find("article") or soup.body or soup
    parts = [title]
    for node in main.find_all(["h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "blockquote", "figcaption", "caption"]):
        text = node.get_text(" ", strip=True)
        if text:
            parts.append(text)
    if len(parts) == 1:
        text = main.get_text(" ", strip=True)
        if text:
            parts.append(text)
    clean = []
    seen = set()
    for part in parts:
        part = re.sub(r"\s+", " ", part).strip()
        if part and part not in seen:
            clean.append(part); seen.add(part)
    return "\n\n".join(clean)

async def make_audio(text: str, voice: str, output: Path):
    output.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(str(output))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--changed-files", default="")
    parser.add_argument("--all", action="store_true")
    args = parser.parse_args()
    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    changed = {x.strip() for x in args.changed_files.splitlines() if x.strip()}
    pages = config["pages"] if args.all else [p for p in config["pages"] if p["page"] in changed]
    if not pages:
        print("No configured pilot pages changed; nothing to generate.")
        return
    for item in pages:
        source = ROOT / item["page"]
        if not source.is_file():
            raise SystemExit(f"Configured source page is missing: {item['page']}")
        spoken = narration_for(source)
        if len(spoken) < 80:
            raise SystemExit(f"Extracted narration is unexpectedly short for {item['page']}")
        target = ROOT / item["audio"]
        print(f"Generating {target.relative_to(ROOT)} from {item['page']} ({len(spoken)} characters)")
        asyncio.run(make_audio(spoken, config["voice"], target))

if __name__ == "__main__":
    main()
