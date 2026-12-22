#!/usr/bin/env python3
"""Build the searchable SHIVA Reading Room Sub Pages directory from repository HTML files."""
from html.parser import HTMLParser
from pathlib import Path
from collections import defaultdict
from html import escape
from urllib.parse import quote
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "sub-pages" / "index.html"
SKIP_DIRS = {".git", ".github", "node_modules", "vendor", "__pycache__"}
SKIP_FILES = {"sub-pages/index.html"}

class PageMeta(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = []
        self.h1 = []
        self.capture = None
        self.seen_title = False
        self.seen_h1 = False
    def handle_starttag(self, tag, attrs):
        if tag == "title" and not self.seen_title:
            self.capture = "title"; self.seen_title = True
        elif tag == "h1" and not self.seen_h1:
            self.capture = "h1"; self.seen_h1 = True
    def handle_endtag(self, tag):
        if (tag == "title" and self.capture == "title") or (tag == "h1" and self.capture == "h1"):
            self.capture = None
    def handle_data(self, data):
        if self.capture == "title": self.title.append(data)
        elif self.capture == "h1": self.h1.append(data)

def nice_name(path: Path) -> str:
    name = path.stem.replace("_", " ").replace("-", " ")
    name = re.sub(r"\s+", " ", name).strip()
    return name[:1].upper() + name[1:] if name else "Untitled page"

def page_title(path: Path) -> str:
    try:
        parser = PageMeta()
        parser.feed(path.read_text(encoding="utf-8", errors="replace")[:250000])
        title = " ".join(" ".join(parser.h1).split()).strip()
        if not title:
            title = " ".join(" ".join(parser.title).split()).strip()
        title = re.sub(r"\s*[|–—-]\s*(The Reading Room|SHIVA Institute of English).*?$", "", title, flags=re.I)
        return title or nice_name(path)
    except Exception:
        return nice_name(path)

def folder_label(folder: str) -> str:
    if folder == ".":
        return "Main Directory"
    return " / ".join(part.replace("-", " ").replace("_", " ").title() for part in folder.split("/"))

pages = []
for path in ROOT.rglob("*.html"):
    rel = path.relative_to(ROOT)
    if any(part in SKIP_DIRS for part in rel.parts) or rel.as_posix() in SKIP_FILES:
        continue
    pages.append((rel, page_title(path)))

groups = defaultdict(list)
for rel, title in pages:
    folder = rel.parent.as_posix()
    groups[folder].append((rel, title))

parts = []
for folder in sorted(groups, key=lambda x: (x != ".", x.lower())):
    entries = sorted(groups[folder], key=lambda item: (item[1].casefold(), item[0].as_posix().casefold()))
    label = folder_label(folder)
    cards = []
    for rel, title in entries:
        path = rel.as_posix()
        href = "../" + quote(path, safe="/")
        search = escape((title + " " + path).casefold(), quote=True)
        cards.append(f'<a class="page-link" href="{href}" data-search="{search}"><span>{escape(title)}</span><small>{escape(path)}</small></a>')
    parts.append(f'<section class="folder" data-folder="{escape(folder, quote=True)}"><h2>{escape(label)} <span>{len(entries)}</span></h2><div class="links">{"".join(cards)}</div></section>')

count = len(pages)
html = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="An automatically updated, searchable directory of pages and subpages in the SHIVA Institute of English Reading Room.">
<title>Sub Pages Directory | The Reading Room</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#272321;--muted:#6d625b;--paper:#f7f1e6;--card:#fffdf8;--wine:#6d2638;--gold:#b38a45;--line:#dfd2bd}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 "DM Sans",Arial,sans-serif}
header{background:#fbf7ef;border-bottom:1px solid var(--line);padding:22px 0}.wrap{width:min(1180px,92%);margin:auto}
.brand{font:600 14px "DM Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--wine);text-decoration:none}
.hero{padding:45px 0 28px}.eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);font-weight:700}
h1{font:600 clamp(34px,5vw,54px)/1.12 "Playfair Display",Georgia,serif;color:var(--wine);margin:8px 0}
.intro{color:var(--muted);max-width:760px}.searchbar{position:sticky;top:0;z-index:5;background:rgba(247,241,230,.97);padding:14px 0;border-block:1px solid var(--line);backdrop-filter:blur(10px)}
input{width:100%;padding:14px 16px;border:1px solid #cfc4b9;border-radius:8px;font:16px "DM Sans",sans-serif;background:#fffdf8}
.count{font-size:13px;color:var(--muted);margin:9px 0 0}
.folder{padding:24px 0;border-bottom:1px solid var(--line)}.folder h2{font:600 22px "Playfair Display",serif;color:var(--wine);margin:0 0 13px;display:flex;justify-content:space-between;gap:12px}
.folder h2 span{font:600 12px "DM Sans",sans-serif;color:var(--gold);background:#efe5d4;border-radius:20px;padding:4px 9px}
.links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.page-link{display:flex;flex-direction:column;gap:3px;padding:11px 13px;border:1px solid var(--line);border-radius:7px;background:var(--card);color:var(--wine);text-decoration:none;min-width:0}
.page-link:hover{border-color:var(--gold);background:#fffaf2}.page-link span{font-weight:600;font-size:14px;overflow-wrap:anywhere}.page-link small{font-size:10px;color:var(--muted);overflow-wrap:anywhere}
.empty{display:none;padding:30px;color:var(--muted);text-align:center}
footer{text-align:center;padding:28px 0;color:var(--muted);font-size:13px}
@media(max-width:800px){.links{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.links{grid-template-columns:1fr}.hero{padding-top:32px}}
</style></head><body>
<header><div class="wrap"><a class="brand" href="../index.html">SHIVA Institute of English · The Reading Room</a></div></header>
<main class="wrap"><section class="hero"><div class="eyebrow">Automatically updated site directory</div><h1>Sub Pages</h1><p class="intro">Browse the Reading Room’s complete page directory. This directory is rebuilt automatically whenever HTML pages are added or updated in the website repository. Pages are arranged by folder; search by title, topic, examination, author or page address.</p></section>
<div class="searchbar"><input id="pageSearch" type="search" placeholder="Search all pages and subpages…" aria-label="Search all pages and subpages"><p class="count" id="resultCount">""" + str(count) + """ pages and subpages listed</p></div>
<div id="directory">""" + "\n".join(parts) + """</div><p class="empty" id="emptyState">No matching pages found. Try another keyword.</p></main>
<footer>THE READING ROOM · SHIVA INSTITUTE OF ENGLISH</footer>
<script>
const input=document.getElementById('pageSearch'),cards=[...document.querySelectorAll('.page-link')],folders=[...document.querySelectorAll('.folder')],count=document.getElementById('resultCount'),empty=document.getElementById('emptyState');
input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();let shown=0;folders.forEach(folder=>{let local=0;folder.querySelectorAll('.page-link').forEach(a=>{const match=!q||a.dataset.search.includes(q);a.hidden=!match;if(match){shown++;local++}});folder.hidden=local===0});count.textContent=shown+' of '+cards.length+' pages and subpages';empty.style.display=shown?'none':'block'});
</script></body></html>
"""
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(html, encoding="utf-8")
print(f"Generated {OUTPUT.relative_to(ROOT)} with {count} pages in {len(groups)} folder groups.")
