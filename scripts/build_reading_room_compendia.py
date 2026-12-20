# Automatically maintained by the Reading Room Word Compendia workflow.
#!/usr/bin/env python3
from pathlib import Path
from bs4 import BeautifulSoup
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from datetime import datetime, timezone
import json, re, os, html
ROOT=Path("."); OUT=ROOT/"downloads"; OUT.mkdir(exist_ok=True)
SITE="https://shivainstituteofenglish.github.io/the-reading-room/"
NAVY,GOLD,WINE="14283F","B58B4B","6D2638"
SKIP={".git",".github","node_modules","vendor","assets","images","css","js","downloads"}
PERIODS=[
("Old English / Anglo-Saxon (c. 450–1066)",["old english","anglo-saxon","beowulf","caedmon","cynewulf","bede"]),
("Middle English (1066–c. 1500)",["middle english","chaucer","langland","gower","malory","julian of norwich"]),
("Renaissance / Early Modern (c. 1500–1660)",["renaissance","early modern","elizabethan","jacobean","shakespeare","marlowe","spenser","sidney","donne","milton","wyatt"]),
("Restoration (1660–1700)",["restoration","dryden","behn","congreve","wycherley"]),
("Augustan / Neoclassical (1700–1745)",["augustan","neoclassical","pope","swift","addison","steele"]),
("Sensibility / Pre-Romantic (1745–1798)",["pre-romantic","sensibility","gothic","gray","goldsmith","sterne","walpole","burns"]),
("Romantic (1798–1832)",["romantic","wordsworth","coleridge","blake","byron","shelley","keats"]),
("Victorian (1832–1901)",["victorian","dickens","bronte","brontë","george eliot","tennyson","browning","hardy","wilde"]),
("Modernism / Early Twentieth Century (1901–1945)",["modernism","modernist","yeats","eliot","joyce","woolf","lawrence","beckett"]),
("Post-war / Contemporary (1945–present)",["postmodern","postcolonial","contemporary","pinter","rushdie","roy","atwood","ishiguro"]),
("American Literature",["american","hawthorne","poe","whitman","emerson","dickinson","faulkner","hemingway","morrison"]),
("Indian Writing",["indian","tagore","narayan","naipaul","rushdie","roy","mahapatra","kolatkar","daruwalla"]),
("World Literature",["world literature","african","caribbean","canadian","australian","translation"])]
def clean(s): return re.sub(r"\s+"," ",html.unescape(s or "")).strip()
def classify(path,title,text):
 h=(str(path)+" "+title).lower()
 def has(term):
  return re.search(r"(?<![a-z])"+re.escape(term)+r"(?![a-z])",h) is not None
 for label,keys in PERIODS:
  if any(has(k) for k in keys): return label
 if any(has(k) for k in ["criticism","theory","critic","structuralism","feminist","marxist","narratology","orientalism","linguistic","phonetic","syntax","semantics"]): return "Criticism, Theory & Linguistics"
 if any(has(k) for k in ["research","ugc-net","ugc net","cat-varc","gre","exam","mock","question","quiz","test"]): return "Research, Examination & Study Resources"
 if any(has(k) for k in ["drama","theatre","play","novel","fiction","poem","poetry","prose","essay"]): return "Genre & Text Study — period to be confirmed"
 return "General Reading Room Resources — classify on review"
def publication_year(title,text):
 # A two-year title range is normally an author's life span, not a work's publication date.
 if re.search(r"\b(1[0-9]{3}|20[0-2][0-9])\s*[–—-]\s*(1[0-9]{3}|20[0-2][0-9])\b",title):
  return None
 patterns=[r"(?:first published|first publication|published in|publication year|publication date|appeared in|issued in)\D{0,45}(1[0-9]{3}|20[0-2][0-9])",
           r"(1[0-9]{3}|20[0-2][0-9])\s+(?:first publication|first published|publication)"]
 for pat in patterns:
  m=re.search(pat,text,re.I)
  if m: return int(m.group(1))
 m=re.search(r"\b(1[0-9]{3}|20[0-2][0-9])\b",title)
 return int(m.group(1)) if m else None
def extract(path):
 soup=BeautifulSoup(path.read_text(encoding="utf-8",errors="replace"),"html.parser")
 scripts=[x.get_text() for x in soup.find_all("script") if x.get_text()]
 for x in soup(["script","style","noscript","svg"]): x.decompose()
 title=clean(soup.title.get_text(" ",strip=True)) if soup.title else path.stem.replace("-"," ").title()
 heads=list(dict.fromkeys(clean(x.get_text(" ",strip=True)) for x in soup.find_all(["h1","h2","h3","h4"]) if clean(x.get_text(" ",strip=True))))
 paras=[clean(x.get_text(" ",strip=True)) for x in soup.find_all(["p","li"])]
 body=clean(soup.get_text(" ",strip=True))
 return {"path":path.as_posix(),"title":title,"headings":heads[:35],"summary":" ".join(paras[:5])[:1000],"text":body,"year":publication_year(title,body),"scripts":scripts,"soup":soup}
def is_ugc_net_page(x):
 # Exclude dedicated GRE/CAT resources before applying the English-syllabus filter.
 identity=(x["path"]+" "+x["title"]+" "+" ".join(x["headings"])).lower()
 if re.search(r"(?<![a-z0-9])(gre|cat)(?![a-z0-9])",identity):
  return False
 period=x.get("period","")
 # UGC NET English Paper II domains and the relevant Paper I areas.
 syllabus_periods=("Old English / Anglo-Saxon","Middle English","Renaissance / Early Modern",
  "Restoration","Augustan / Neoclassical","Sensibility / Pre-Romantic","Romantic",
  "Victorian","Modernism / Early Twentieth Century","Post-war / Contemporary",
  "American Literature","Indian Writing","World Literature",
  "Criticism, Theory & Linguistics","Genre & Text Study")
 explicit=bool(re.search(r"ugc\\s*net|national eligibility test|paper\\s*[12]\\b",identity,re.I))
 return explicit or any(period.startswith(label) for label in syllabus_periods)
def discover():
 out=[]
 for p in ROOT.rglob("*.html"):
  if any(part in SKIP for part in p.parts): continue
  x=extract(p); x["period"]=classify(p,x["title"],x["text"])
  if is_ugc_net_page(x): out.append(x)
 return sorted(out,key=lambda x:(x["period"],x["year"] or 9999,x["title"].casefold(),x["path"]))
def shade(c,fill):
 pr=c._tc.get_or_add_tcPr(); sh=OxmlElement("w:shd"); sh.set(qn("w:fill"),fill); pr.append(sh)
def link(p,label,url):
 rid=p.part.relate_to(url,"http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",is_external=True)
 h=OxmlElement("w:hyperlink"); h.set(qn("r:id"),rid); r=OxmlElement("w:r"); rp=OxmlElement("w:rPr")
 co=OxmlElement("w:color"); co.set(qn("w:val"),"1D5C83"); rp.append(co)
 u=OxmlElement("w:u"); u.set(qn("w:val"),"single"); rp.append(u); r.append(rp)
 t=OxmlElement("w:t"); t.text=label; r.append(t); h.append(r); p._p.append(h)
def pagefield(p):
 r=p.add_run()
 for typ in ["begin","instr","end"]:
  if typ=="instr":
   e=OxmlElement("w:instrText"); e.set(qn("xml:space"),"preserve"); e.text=" PAGE "
  else:
   e=OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"),typ)
  r._r.append(e)
def setup(d,footer):
 s=d.sections[0]; s.top_margin=Inches(.62); s.bottom_margin=Inches(.62); s.left_margin=Inches(.68); s.right_margin=Inches(.68)
 d.styles["Normal"].font.name="Aptos"; d.styles["Normal"].font.size=Pt(8.5)
 for st,sz,col in [("Title",25,NAVY),("Heading 1",18,NAVY),("Heading 2",12,GOLD)]:
  d.styles[st].font.name="Georgia"; d.styles[st].font.size=Pt(sz); d.styles[st].font.color.rgb=RGBColor.from_string(col)
 h=s.header.paragraphs[0]; h.alignment=2; rr=h.add_run("SHIVA INSTITUTE OF ENGLISH  |  THE READING ROOM"); rr.font.size=Pt(7); rr.font.color.rgb=RGBColor.from_string(GOLD)
 f=s.footer.paragraphs[0]; f.alignment=1; f.add_run(footer+"  •  Page "); pagefield(f)
def cover(d,title,subtitle,n,sha):
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(58); r=p.add_run("SHIVA INSTITUTE OF ENGLISH"); r.bold=True; r.font.size=Pt(14); r.font.color.rgb=RGBColor.from_string(GOLD)
 p=d.add_paragraph(); p.alignment=1; r=p.add_run("THE READING ROOM"); r.bold=True; r.font.size=Pt(12); r.font.color.rgb=RGBColor.from_string(NAVY)
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(30); r=p.add_run(title); r.bold=True; r.font.name="Georgia"; r.font.size=Pt(25); r.font.color.rgb=RGBColor.from_string(NAVY)
 p=d.add_paragraph(); p.alignment=1; r=p.add_run(subtitle); r.font.size=Pt(12); r.font.color.rgb=RGBColor.from_string(GOLD)
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(25); p.add_run(f"Repository scan: {datetime.now(timezone.utc).strftime('%d %B %Y')} UTC | {n:,} HTML pages")
 p=d.add_paragraph(); p.alignment=1; p.add_run("Source commit: "+(sha or "scheduled/manual build"))
 p=d.add_paragraph(); p.alignment=1; link(p,"Open The Reading Room",SITE); d.add_page_break()
def box(d,title,body):
 t=d.add_table(rows=1,cols=1); c=t.cell(0,0); shade(c,"EAF0F3"); c.text=""
 p=c.paragraphs[0]; r=p.add_run(title); r.bold=True; r.font.color.rgb=RGBColor.from_string(NAVY)
 c.add_paragraph(body); d.add_paragraph()
def master(pages,sha):
 d=Document(); setup(d,"MASTER CHRONOLOGICAL STUDY GUIDE"); cover(d,"MASTER CHRONOLOGICAL\nSTUDY GUIDE","Era • Period • Year • Topic • Website Navigation",len(pages),sha)
 d.add_heading("How to navigate the Reading Room",0)
 box(d,"WEBSITE MIND MAP","HOME → SHELVES / DIRECTORY → PERIOD OR SUBJECT → AUTHOR / CRITIC / TEXT → FULL HTML CHAPTER → TIMELINE / MIND MAP → QUESTIONS → MOCK TEST → ERROR REVIEW")
 box(d,"STUDY CYCLE","PREVIEW → READ ACTIVELY → BUILD A TIMELINE OR CONCEPT MAP → RETRIEVE WITHOUT LOOKING → ANSWER 1 / 2 / 5 / 9 MARK QUESTIONS → REVIEW DISTRACTORS → SPACED REVISION")
 for s in ["Begin at the home page and choose a shelf or directory.","Use the direct HTML link in this guide as the stable locator for each lesson.","Inspect headings, examples, images, diagrams, tables, captions, source notes and quiz feedback.","Follow cross-links to related writers, works, movements and concepts.","Finish with the chapter quiz or relevant examination set; keep an error log and revisit weak areas."]:
  d.add_paragraph(s,style="List Number")
 d.add_heading("Chronological framework",1)
 for label,_ in PERIODS[:10]: d.add_paragraph(label,style="List Bullet")
 d.add_paragraph("American, Indian and World literature are parallel traditions; do not force them into British period boundaries.")
 d.add_heading("UGC NET English topic and chapter directory",1)
 d.add_paragraph("Only UGC NET English syllabus-aligned literature, criticism, theory, linguistics and relevant examination-topic pages are indexed below. Dedicated GRE and CAT pages are excluded. Period labels are provisional classifications based on path, title and visible text; ambiguous cases are grouped for review. Word page numbers are generated by Word at open/print time; the live HTML link is the stable locator.")
 groups={}
 for x in pages: groups.setdefault(x["period"],[]).append(x)
 for group,items in groups.items():
  d.add_heading(group,2)
  for x in items:
   p=d.add_paragraph(); p.paragraph_format.space_after=Pt(0); p.add_run(x["title"]+"  ").bold=True; link(p,"Open HTML page",SITE+x["path"])
   p=d.add_paragraph(); p.paragraph_format.left_indent=Inches(.18); p.paragraph_format.space_after=Pt(4)
   p.add_run("Year: "+(str(x["year"]) if x["year"] else "not reliably stated")+" | Path: "+x["path"]+" | Headings: "+("; ".join(x["headings"][:5]) or "No headings extracted"))
   if x["summary"]:
    p=d.add_paragraph(x["summary"][:320]); p.paragraph_format.left_indent=Inches(.18); p.paragraph_format.space_after=Pt(4)
 d.add_heading("Visual aids and assessment standard",1)
 for a,b in [("Timeline bars","Keep author life, composition, first publication and award dates in separate lanes."),("Mind maps","Critic → school → central claim → vocabulary → key work → influence / critique."),("Comparison grids","Clarify concepts commonly confused."),("Flowcharts and maps","Explain plot, argument, dramatic action, research and literary geography."),("9 marks — about 800 words","Analytical response with thesis, context, evidence, interpretation and conclusion."),("5 marks — about 300 words","Focused explanation, comparison or critical argument."),("2 marks — about 50 words","Definition, distinction or concise explanation."),("1 mark — one word","Unambiguous author, title, term, movement, place or year.")]:
  box(d,a,b)
 d.add_paragraph("Date rules: separate composition, serialisation, first book publication, revised edition, translation and award year. Mark conflicting or uncertain dates for human review.")
 out=OUT/"SHIVA_Reading_Room_Master_Chronological_Study_Guide.docx"; d.save(out); return out
def questions(page):
 # Prefer structured JavaScript question banks (the Reading Room commonly stores DATA=[{q,o,a,e,topic}, ...]).
 found=[]; seen=set()
 for js in page.get("scripts",[]):
  pattern=r"(?:const|let|var)\s+(?:DATA|QUESTIONS|questions|quizData|questionBank|mcqs)\s*=\s*(\[[\s\S]*?\])\s*;"
  for match in re.finditer(pattern,js,re.I):
   try: records=json.loads(match.group(1))
   except Exception: continue
   if not isinstance(records,list): continue
   for row in records:
    if not isinstance(row,dict): continue
    stem=clean(row.get("q") or row.get("question") or row.get("prompt") or "")
    opts=row.get("o") or row.get("options") or row.get("choices") or []
    if not stem or not isinstance(opts,list): continue
    answer=row.get("a",row.get("answer",row.get("correct")))
    if isinstance(answer,str) and len(answer.strip())==1 and answer.strip().upper() in "ABCDEFGH": answer=ord(answer.strip().upper())-65
    try: answer=int(answer) if answer is not None else None
    except Exception: answer=None
    found.append({"text":stem[:1200],"options":[clean(z) for z in opts][:8],"answer":answer,"explanation":clean(row.get("e") or row.get("explanation") or row.get("rationale") or ""),"topic":clean(row.get("topic") or "")})
   if found: return found
 soup=page["soup"]
 for sel in ["[data-question]","[data-quiz-question]",".question",".quiz-question",".mcq-question",".question-card",".quiz-item"]:
  for node in soup.select(sel):
   txt=clean(node.get_text(" ",strip=True))
   if len(txt)<18 or txt in seen: continue
   seen.add(txt); opts=[clean(z.get_text(" ",strip=True)) for z in node.select("button,label,[class*=option],input")]
   found.append({"text":txt[:1200],"options":[z for z in opts if z and len(z)<300][:8],"answer":None,"explanation":"","topic":""})
 if not found:
  pat=re.compile(r"(?:Question\s*)?\b(\d{1,3})[.)]\s+(.{20,450}?)(?=(?:\s+[A-D][.)]\s)|(?:\s+\d{1,3}[.)]\s)|$)",re.I)
  for m in pat.finditer(page["text"]):
   if re.search(r"\b(which|who|what|when|where|why|how|identify|choose|select|match)\b",m.group(2),re.I):
    found.append({"text":m.group(2).strip(),"options":[],"answer":None,"explanation":"","topic":""})
   if len(found)>=80: break
 return found
def mcqbook(pages,sha):
 d=Document(); setup(d,"CHAPTER-WISE MCQ & REVISION COMPENDIUM"); cover(d,"CHAPTER-WISE MCQ &\nREVISION COMPENDIUM","Extracted Questions • Recall • Mnemonics • Games",len(pages),sha)
 d.add_heading("How to use this UGC NET English question book",0)
 box(d,"ATTEMPT → JUSTIFY → EXPLAIN → REVIEW","Answer before consulting the key. Explain why the correct answer is right and why every distractor is wrong. Return to the linked chapter to verify evidence.")
 d.add_paragraph("This volume is restricted to UGC NET English syllabus-aligned topics; dedicated GRE and CAT material is excluded. Questions are extracted from recognised quiz structures in the repository. This build does not invent answer keys, distractor explanations, author life dates or award dates where the HTML does not expose verified data.")
 total=0
 for x in pages:
  qs=questions(x)
  if not qs: continue
  d.add_heading(x["title"],1); p=d.add_paragraph(); link(p,"Open source chapter",SITE+x["path"]); p.add_run(" | "+x["period"])
  for i,q in enumerate(qs,1):
   total+=1; p=d.add_paragraph(); p.add_run(f"Q{i}. ").bold=True; p.add_run(q["text"])
   for j,o in enumerate(q["options"]): d.add_paragraph(f"{'ABCDEFGH'[j]}. {o}",style="List Bullet 2")
   if q.get("answer") is not None and 0 <= q["answer"] < len(q["options"]):
    p=d.add_paragraph(); p.add_run("Correct answer: ").bold=True; p.add_run(f"{'ABCDEFGH'[q['answer']]}. {q['options'][q['answer']]}")
   else:
    p=d.add_paragraph(); p.add_run("Correct answer: ").bold=True; p.add_run("Not exposed in a recognised answer-key field; verify on the source page.")
   if q.get("explanation"):
    p=d.add_paragraph(); p.add_run("Explanation: ").bold=True; p.add_run(q["explanation"])
   else:
    p=d.add_paragraph(); p.add_run("Explanation: ").bold=True; p.add_run("No machine-readable explanation was found; consult the source chapter and add an editor-verified explanation.")
   for j,opt in enumerate(q["options"]):
    if q.get("answer") is not None and j != q["answer"]:
     p=d.add_paragraph(); p.add_run(f"Why option {'ABCDEFGH'[j]} is incorrect: ").bold=True
     p.add_run("It does not satisfy the stem; verify its proper author / work / period / concept association against the linked chapter before adding a specific rationale.")

 d.add_heading("One-line questions with answers",1)
 for x in pages:
  qs=questions(x)
  if qs:
   d.add_heading(x["title"],2)
   for q in qs:
    p=d.add_paragraph(); p.add_run("Q: ").bold=True; p.add_run(q["text"])
    if q.get("answer") is not None and 0 <= q["answer"] < len(q["options"]):
     p=d.add_paragraph(); p.add_run("A: ").bold=True; p.add_run(q["options"][q["answer"]])
    else:
     p=d.add_paragraph(); p.add_run("A: ").bold=True; p.add_run("See verified answer key on source page.")
    if q.get("explanation"):
     p=d.add_paragraph(); p.add_run("Why: ").bold=True; p.add_run(q["explanation"])
    p=d.add_paragraph(); link(p,"Verify in HTML chapter",SITE+x["path"])
  elif x["headings"]:
   p=d.add_paragraph(); p.add_run(x["title"]+": ").bold=True; p.add_run("Recall the central idea, key author / work, period and one date from: "+"; ".join(x["headings"][:4])+".")
   p=d.add_paragraph(); link(p,"Verify in HTML chapter",SITE+x["path"])
 d.add_heading("Mnemonic and memory methods",1)
 for a,b in [("British period chain","Old → Middle → Renaissance → Restoration → Augustan → Sensibility → Romantic → Victorian → Modern → Contemporary."),("Aristotelian terms","H–P–A–C: Hamartia (error), Peripeteia (reversal), Anagnorisis (recognition), Catharsis (tragic effect)."),("Linguistic levels","P–P–M–S–S–P: Phonetics, Phonology, Morphology, Syntax, Semantics, Pragmatics."),("Postcolonial recall","Said = Orientalism; Bhabha = hybridity / mimicry; Spivak = subaltern critique; Fanon = colonial psychology."),("Two-way flashcards","Practise author → work and work → author; add publication year separately."),("Date lanes","Keep birth/death, composition, first publication, translation and award year separate.")]:
  p=d.add_paragraph(); p.add_run(a+": ").bold=True; p.add_run(b)
 d.add_heading("UGC NET English revision games",1)
 for a,b in [("Author–Work Match","Pair writer and title cards; justify period and genre."),("Chronology Relay","Arrange authors, works, movements and events in order."),("Birth–Death Timeline","Place writers on a century line; add publication and award cards."),("Publication-Year Auction","Estimate first-publication years and justify with author and title."),("Award Winners' Ladder","Match prize, author, winning work and award year using official records."),("One Clue, One Author","Identify a writer from movement, form, place or style."),("Four-Corner Theory","Match hegemony, différance, heteroglossia and performativity to theorists."),("Error Detective","Correct mixed-up author–work–year statements."),("Literary Bingo","Use writers, titles, concepts, awards and periods as squares."),("Memory Palace","Assign periods to rooms and writers / works to objects."),("Publication vs Award Sort","Sort composition, serialisation, publication, translation and award dates."),("Critic Speed Dating","Explain a critical term in 30 seconds; peers identify thinker and school.")]:
  p=d.add_paragraph(); p.add_run(a+" — ").bold=True; p.add_run(b)
 d.add_heading("Verified author, work, date and award register",1)
 t=d.add_table(rows=1,cols=7); t.style="Light Shading Accent 1"
 for i,h in enumerate(["Writer","Tradition","Birth","Death","Work","Publication","Award / year"]):
  c=t.rows[0].cells[i]; c.text=h; shade(c,NAVY)
  for r in c.paragraphs[0].runs: r.bold=True; r.font.color.rgb=RGBColor(255,255,255); r.font.size=Pt(7)
 for _ in range(12):
  cells=t.add_row().cells
  for c in cells: c.text="[verified fact + source]"
 d.add_heading("Build audit",1); d.add_paragraph(f"HTML pages scanned: {len(pages)}. Question-like blocks extracted: {total}. Unrecognised quiz markup and missing explanations remain flagged for parser / editorial review. No fabricated answer key or award date is inserted.")
 out=OUT/"SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.docx"; d.save(out); return out,total
def main():
 pages=discover(); sha=os.getenv("GITHUB_SHA","")
 a=master(pages,sha); b,n=mcqbook(pages,sha)
 manifest={"generated_utc":datetime.now(timezone.utc).isoformat(),"commit":sha,"html_pages_scanned":len(pages),"question_blocks_extracted":n,
 "pages":[{"path":x["path"],"title":x["title"],"period":x["period"],"publication_year":x["year"],"headings":x["headings"]} for x in pages]}
 (OUT/"reading-room-index-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
 print(f"Indexed {len(pages)} HTML pages; extracted {n} question-like blocks."); print(a); print(b)
if __name__=="__main__": main()
