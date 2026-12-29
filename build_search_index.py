#!/usr/bin/env python3
"""Build the SHIVA Reading Room client-side search catalogue.

Run from the repository root:
    python3 build_search_index.py --out search-index.js
"""
from __future__ import annotations

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote

SKIP_DIRS = {".git", ".github", "node_modules", "__pycache__", "drafts", "templates"}
STOPWORDS = {
    "the", "and", "for", "with", "from", "into", "your", "this", "that",
    "are", "was", "were", "will", "have", "has", "how", "what", "when",
    "where", "who", "why", "you", "our", "their", "about", "index", "html",
    "shiva", "reading", "room", "institute", "english",
}

def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()

class MetaExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.headings: list[str] = []
        self.description = ""
        self._in_title = False
        self._heading_level = 0
        self._heading_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        attrs = dict(attrs)
        if tag.lower() == "title":
            self._in_title = True
        elif tag.lower() in {"h1", "h2"}:
            self._heading_level = int(tag[1])
            self._heading_parts = []
        elif tag.lower() == "meta" and attrs.get("name", "").lower() == "description":
            self.description = clean_text(attrs.get("content", ""))

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "title":
            self._in_title = False
        elif tag.lower() in {"h1", "h2"} and self._heading_level:
            heading = clean_text(" ".join(self._heading_parts))
            if heading and heading not in self.headings:
                self.headings.append(heading)
            self._heading_level = 0
            self._heading_parts = []

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_parts.append(data)
        if self._heading_level:
            self._heading_parts.append(data)

def infer_category(path: str, title: str) -> str:
    p = path.lower()
    t = title.lower()
    if any(x in p for x in ("literary-criticism", "literary-theory", "critical-theory", "criticism", "theorist")) or any(x in t for x in ("literary criticism", "critical theory")):
        return "Literary Criticism"
    if any(x in p for x in ("ugc-net-paper-one", "paper-one", "paper-1", "teaching-aptitude", "research-aptitude", "communication-ict", "data-interpretation", "logical-reasoning", "higher-education", "environment-sustainable", "people-society")):
        return "Paper 1"
    if any(x in p for x in ("mock", "pyq", "previous-year", "solved-paper", "question-paper", "ugc-net-english-")) or any(x in t for x in ("mock test", "previous year", "solved paper", "pyq")):
        return "Mock Tests & PYQs"
    if "audio" in p or "mp3" in p:
        return "Audio Library"
    if "video" in p or "classroom" in p:
        return "Video Classroom"
    if any(x in p for x in ("grammar", "vocabulary", "word-of", "gre-", "gmat-", "phrasal", "pronunciation")):
        return "Grammar & Vocabulary"
    if any(x in p for x in ("paper-two", "paper-2", "ugc-net-paper-2", "drama-theatre", "poetry-prosody", "fiction-novel", "indian-world-literature", "british-literature", "american-literature", "world-literature", "linguistics")):
        return "Paper 2"
    if any(x in p for x in ("blog/", "nobel", "laureate", "journal", "editorial")):
        return "Journal & Pantheon"
    return "Reading Room"

def extract_keywords(path: str, title: str, headings: list[str]) -> list[str]:
    source = " ".join([path.replace("/", " ").replace("-", " "), title, *headings[:3]])
    words = re.findall(r"[a-zA-Z][a-zA-Z0-9'-]{2,}", source.lower())
    seen: set[str] = set()
    result: list[str] = []
    for word in words:
        word = word.strip("'-")
        if word and word not in STOPWORDS and word not in seen:
            seen.add(word)
            result.append(word)
    return result[:45]

def build_index(root: Path, overrides_path: Path | None = None) -> list[dict]:
    overrides = {}
    if overrides_path and overrides_path.is_file():
        overrides = json.loads(overrides_path.read_text(encoding="utf-8"))
        if not isinstance(overrides, dict):
            raise ValueError("search-overrides.json must contain a JSON object keyed by site-relative path")

    records = []
    for file_path in sorted(root.rglob("*")):
        if not file_path.is_file() or file_path.suffix.lower() not in {".html", ".htm"}:
            continue
        relative = file_path.relative_to(root)
        if any(part.startswith(".") or part.lower() in SKIP_DIRS for part in relative.parts[:-1]):
            continue
        rel = relative.as_posix()
        try:
            parser = MetaExtractor()
            parser.feed(file_path.read_text(encoding="utf-8", errors="replace"))
            title = clean_text(" ".join(parser.title_parts)) or clean_text(" ".join(parser.headings[:1])) or file_path.stem.replace("-", " ").title()
            override = overrides.get(rel, {})
            if not isinstance(override, dict):
                override = {}
            title = clean_text(override.get("title", title))
            category = clean_text(override.get("category", infer_category(rel, title)))
            description = clean_text(override.get("summary", override.get("description", parser.description or " ".join(parser.headings[:2]))))
            keywords = extract_keywords(rel, title, parser.headings)
            extra = override.get("keywords", [])
            if isinstance(extra, str):
                extra = re.split(r"[,;]", extra)
            keywords = list(dict.fromkeys(keywords + [clean_text(x).lower() for x in extra if clean_text(x)]))
            if override.get("exclude") is True:
                continue
            url = quote(rel, safe="/-._~")
            records.append({
                "title": title,
                "category": category,
                "keywords": " ".join(keywords[:65]),
                "url": url,
                "summary": description[:320],
            })
        except (OSError, UnicodeError) as exc:
            print(f"Warning: skipped {rel}: {exc}")
    records.sort(key=lambda item: (item["category"].casefold(), item["title"].casefold(), item["url"]))
    return records

def main() -> None:
    parser = argparse.ArgumentParser(description="Build the SHIVA Reading Room search index.")
    parser.add_argument("--root", default=".", help="Site root directory (default: current directory)")
    parser.add_argument("--out", default="search-index.js", help="Output JavaScript file")
    parser.add_argument("--overrides", default="search-overrides.json", help="Optional metadata overrides JSON")
    args = parser.parse_args()
    root = Path(args.root).resolve()
    if not root.is_dir():
        raise SystemExit(f"Site root is not a directory: {root}")
    overrides = Path(args.overrides)
    if not overrides.is_absolute():
        overrides = root / overrides
    records = build_index(root, overrides)
    output = Path(args.out)
    if not output.is_absolute():
        output = Path.cwd() / output
    output.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(records, ensure_ascii=False, separators=(",", ":"))
    # Escape HTML-significant characters so the generated JS is safe in script contexts.
    payload = payload.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    output.write_text("// Generated by build_search_index.py; do not edit by hand.\nwindow.SHIVA_SEARCH_INDEX = " + payload + ";\n", encoding="utf-8")
    print(f"Indexed {len(records)} HTML pages from {root}")
    print(f"Wrote {output}")

if __name__ == "__main__":
    main()
