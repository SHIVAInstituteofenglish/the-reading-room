# Automatically maintained by the Reading Room Word Compendia workflow. UGC NET English scope only.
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
from PIL import Image, ImageDraw, ImageFont
import hashlib, textwrap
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
 if any(has(k) for k in ["drama","theatre","play","novel","fiction","short story","poem","poetry","prose","essay"]): return "UGC NET English Syllabus — Drama, Poetry, Fiction, Short Story & Non-Fictional Prose"
 if any(has(k) for k in ["research methods","research methodology","english in india","cultural studies"]): return "UGC NET English Syllabus — Language, English in India, Cultural Studies, Criticism, Theory & Research"
 return "Outside identified UGC NET English syllabus — exclude"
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
 # Dedicated GRE/CAT material is excluded even if it contains generic exam language.
 identity=(x["path"]+" "+x["title"]+" "+" ".join(x["headings"])).lower()
 if re.search(r"(?<![a-z0-9])(gre|cat)(?![a-z0-9])",identity):
  return False
 period=x.get("period","")
 syllabus_periods=("Old English / Anglo-Saxon","Middle English","Renaissance / Early Modern",
  "Restoration","Augustan / Neoclassical","Sensibility / Pre-Romantic","Romantic",
  "Victorian","Modernism / Early Twentieth Century","Post-war / Contemporary",
  "American Literature","Indian Writing","World Literature","Criticism, Theory & Linguistics",
  "UGC NET English Syllabus — Drama, Poetry, Fiction, Prose & Language",
  "UGC NET English Syllabus — Language, English in India, Cultural Studies, Criticism, Theory & Research",
  "UGC NET English Syllabus — Drama, Poetry, Fiction, Short Story & Non-Fictional Prose")
 explicit=bool(re.search(r"ugc\s*net.{0,40}english|english.{0,40}ugc\s*net|national eligibility test.{0,40}english",identity,re.I))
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
 d.styles["Normal"].font.name="Cambria"; d.styles["Normal"].font.size=Pt(9)
 d.styles["Normal"].paragraph_format.space_after=Pt(5)
 for st,sz,col in [("Title",25,NAVY),("Heading 1",18,NAVY),("Heading 2",12,GOLD)]:
  d.styles[st].font.name="Georgia"; d.styles[st].font.size=Pt(sz); d.styles[st].font.color.rgb=RGBColor.from_string(col)
 h=s.header.paragraphs[0]; h.alignment=2; rr=h.add_run("SHIVA INSTITUTE OF ENGLISH  |  THE READING ROOM"); rr.font.size=Pt(7); rr.font.color.rgb=RGBColor.from_string(GOLD)
 f=s.footer.paragraphs[0]; f.alignment=1; f.add_run(footer+"  •  Page "); pagefield(f)
def visual_png(key,title,subtitle,kind="map"):
 out=OUT/".generated_visuals"; out.mkdir(exist_ok=True)
 digest=hashlib.sha256((key+title+subtitle+kind).encode("utf-8")).hexdigest()
 palette=[(20,40,63),(181,139,75),(109,38,56),(45,92,112),(89,105,76)]
 bg=(248,246,239); ink=palette[int(digest[:2],16)%len(palette)]; accent=palette[int(digest[2:4],16)%len(palette)]
 im=Image.new("RGB",(1200,560),bg); dr=ImageDraw.Draw(im)
 fp="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; bp="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
 try: ft=ImageFont.truetype(bp,34); fb=ImageFont.truetype(fp,23); fs=ImageFont.truetype(fp,18)
 except: ft=fb=fs=ImageFont.load_default()
 dr.rounded_rectangle((18,18,1182,542),radius=30,outline=ink,width=5)
 dr.text((55,45),kind.upper()+" | SHIVA MEMORY ATLAS",font=fs,fill=accent)
 for i,line in enumerate(textwrap.wrap(title,48)[:2]): dr.text((55,88+i*43),line,font=ft,fill=ink)
 terms=[]
 for w in re.findall(r"[A-Za-z][A-Za-z'-]{3,}",subtitle):
  if w.lower() not in {"which","what","when","where","identify","select","question","chapter","according","following"} and w.lower() not in [z.lower() for z in terms]: terms.append(w)
 terms=terms[:5] or ["Core idea","Evidence","Context"]
 cx,cy=600,365
 dr.ellipse((cx-105,cy-64,cx+105,cy+64),fill=ink)
 core=title[:24]; bb=dr.textbbox((0,0),core,font=fb); dr.text((cx-(bb[2]-bb[0])/2,cy-14),core,font=fb,fill="white")
 import math
 for i,t in enumerate(terms):
  angle=(-math.pi/2)+(2*math.pi*i/max(1,len(terms))); x=int(cx+390*math.cos(angle)); y=int(cy+135*math.sin(angle))
  dr.line((cx,cy,x,y),fill=accent,width=5); dr.ellipse((x-115,y-38,x+115,y+38),fill=(255,255,255),outline=accent,width=4)
  label=t[:23]; bb=dr.textbbox((0,0),label,font=fb); dr.text((x-(bb[2]-bb[0])/2,y-15),label,font=fb,fill=ink)
 path=out/(digest+".png"); im.save(path); return path
def add_visual(d,key,title,subtitle,kind="mind map"):
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(3); p.paragraph_format.space_after=Pt(5)
 p.add_run().add_picture(str(visual_png(key,title,subtitle,kind)),width=Inches(6.2))
def back_cover(d,title):
 d.add_page_break()
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(20)
 p.add_run().add_picture(str(visual_png("back-"+title,title,"Read • Connect • Retrieve • Revisit","back-cover")),width=Inches(6.2))
 p=d.add_paragraph(); p.alignment=1; r=p.add_run("PUBLISHED BY"); r.bold=True; r.font.color.rgb=RGBColor.from_string(GOLD)
 p=d.add_paragraph(); p.alignment=1; r=p.add_run("SHIVA INSTITUTE OF ENGLISH"); r.bold=True; r.font.name="Georgia"; r.font.size=Pt(19); r.font.color.rgb=RGBColor.from_string(NAVY)
 p=d.add_paragraph(); p.alignment=1; p.add_run("THE READING ROOM").bold=True
 p=d.add_paragraph(); p.alignment=1; p.add_run("INTRODUCTION").bold=True
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.left_indent=Inches(.55); p.paragraph_format.right_indent=Inches(.55)
 p.add_run("A source-led companion for serious English studies. This volume organises Reading Room lessons and examination practice for structured revision. Use its visual maps to connect ideas, retrieval prompts to strengthen recall, and linked source chapters to verify context. Dates, answer keys and explanations are reproduced only where the source provides them; items requiring editorial confirmation remain clearly identified.")
 p=d.add_paragraph(); p.alignment=1; p.add_run("Learn with evidence. Remember through connections.").italic=True

def cover(d,title,subtitle,n,sha,bookkey):
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(8)
 p.add_run().add_picture(str(visual_png("front-"+bookkey,title,subtitle,"front-cover")),width=Inches(5.9))
 p=d.add_paragraph(); p.alignment=1; p.paragraph_format.space_before=Pt(8); r=p.add_run("SHIVA INSTITUTE OF ENGLISH"); r.bold=True; r.font.size=Pt(14); r.font.color.rgb=RGBColor.from_string(GOLD)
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
 d=Document(); setup(d,"UGC NET ENGLISH PAPER II — MASTER STUDY GUIDE"); cover(d,"UGC NET ENGLISH\nMASTER STUDY GUIDE","Paper II • Syllabus Units • Literary History • Authors • Works • Critical Concepts",len(pages),sha,"master")
 d.add_heading("Preface and scope",0)
 d.add_paragraph("This book is organised as a subject-specific UGC NET English Paper II study guide. It includes literary history, genres, authors, works, language, English in India, cultural studies, criticism, literary theory and research-method topics relevant to the English syllabus. It is not a general resource directory.")
 d.add_heading("How this book is organised",1)
 box(d,"BOOK STRUCTURE","SYLLABUS UNIT → TOPIC / PERIOD → AUTHOR, WORK OR CONCEPT → KEY FACTS AND DEFINITIONS → RELEVANT CHAPTER LINK → EXAM-ORIENTED REVISION")
 box(d,"EXAM FOCUS","Prioritise author–work associations, chronology, genres, literary movements, critical terms, theorists, linguistic concepts, Indian English contexts and research terminology.")
 d.add_heading("Chronological framework",1)
 for label,_ in PERIODS[:10]: d.add_paragraph(label,style="List Bullet")
 d.add_paragraph("American, Indian and World literature are parallel traditions and are studied in their own historical contexts.")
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
   add_visual(d,x["path"],x["title"]," ".join(x["headings"][:5])+" "+x["summary"],"chapter mind map")
   p=d.add_paragraph(); p.paragraph_format.space_after=Pt(0); p.add_run(x["title"]+"  ").bold=True; link(p,"Open HTML page",SITE+x["path"])
   p=d.add_paragraph(); p.paragraph_format.left_indent=Inches(.18); p.paragraph_format.space_after=Pt(4)
   p.add_run("Year: "+(str(x["year"]) if x["year"] else "not reliably stated")+" | Path: "+x["path"]+" | Headings: "+("; ".join(x["headings"][:5]) or "No headings extracted"))
   if x["summary"]:
    p=d.add_paragraph(x["summary"][:320]); p.paragraph_format.left_indent=Inches(.18); p.paragraph_format.space_after=Pt(4)
 d.add_heading("UGC NET English Paper II revision framework",1)
 for a,b in [("Literary chronology","Study periods, movements, writers and works in sequence; keep composition and publication dates distinct."),("Drama, poetry, fiction and prose","Revise genre conventions, forms, major texts, authors and literary contexts."),("Language and linguistics","Revise phonetics, phonology, morphology, syntax, semantics, pragmatics and core language concepts."),("English in India and cultural studies","Study the development and contexts of English in India, cultural formations and relevant debates."),("Criticism and literary theory","Connect critics and theorists with schools, concepts, terminology and major works."),("Research methods","Revise research design, methods, academic conventions, documentation and terminology relevant to English studies.")]:
  box(d,a,b)
 d.add_paragraph("Chronological and publication details are retained only where they support UGC NET English subject preparation. Unverified facts are not supplied as certainties.")
 back_cover(d,"Master Chronological Study Guide"); out=OUT/"SHIVA_Reading_Room_Master_Chronological_Study_Guide.docx"; d.save(out); return out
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
 d=Document(); setup(d,"UGC NET ENGLISH PAPER II — QUESTION BANK"); cover(d,"UGC NET ENGLISH\nCHAPTER-WISE QUESTION BANK","Paper II • Syllabus-Linked MCQs • Answer Key • Explanations",len(pages),sha,"mcq")
 d.add_heading("Preface and instructions",0)
 d.add_paragraph("This question bank contains only questions connected with UGC NET English Paper II subject areas. Questions are grouped by syllabus topic and linked to their source chapters. Answer keys and explanations are reproduced only when exposed by the source; missing information is clearly marked for editorial verification.")
 box(d,"QUESTION FORMAT","QUESTION → OPTIONS → CORRECT ANSWER (WHERE VERIFIED) → EXPLANATION (WHERE AVAILABLE) → SOURCE CHAPTER")
 total=0
 for x in pages:
  qs=[q for q in questions(x) if len(q.get("options",[])) >= 2]
  if not qs: continue
  d.add_heading(x["period"],1); d.add_heading(x["title"],2); p=d.add_paragraph(); link(p,"Open source chapter",SITE+x["path"])
  for i,q in enumerate(qs,1):
   total+=1; add_visual(d,x["path"]+str(i),q["text"][:70]," ".join(q.get("options",[])[:5]),"question mind map")
   p=d.add_paragraph(); p.add_run(f"Q{i}. ").bold=True; p.add_run(q["text"])
   for j,o in enumerate(q["options"]): d.add_paragraph(f"{'ABCDEFGH'[j]}. {o}",style="List Bullet 2")
   if q.get("answer") is not None and 0 <= q["answer"] < len(q["options"]):
    p=d.add_paragraph(); p.add_run("Correct answer: ").bold=True; p.add_run(f"{'ABCDEFGH'[q['answer']]}. {q['options'][q['answer']]}")
   else:
    p=d.add_paragraph(); p.add_run("Correct answer: ").bold=True; p.add_run("Not exposed in a recognised answer-key field; verify on the source page.")
   if q.get("explanation"):
    p=d.add_paragraph(); p.add_run("Explanation: ").bold=True; p.add_run(q["explanation"])
   else:
    p=d.add_paragraph(); p.add_run("Explanation: ").bold=True; p.add_run("No machine-readable explanation was found; consult the source chapter and add an editor-verified explanation.")
   cue_words=[w for w in re.findall(r"[A-Za-z][A-Za-z'-]{3,}",q["text"]) if w.lower() not in {"which","what","when","where","following","identify","select","correct","incorrect","according","question"}][:3]
   anchor=" · ".join(cue_words) if cue_words else "stem · options · source"
   initials="–".join(w[0].upper() for w in cue_words) if cue_words else "S–O–S"
   p=d.add_paragraph(); p.add_run("UNIQUE RECALL ANCHOR: ").bold=True; p.add_run(anchor+" | Initial cue: "+initials+". Form a short phrase from these initials, then expand it back into the three source terms.")
   p=d.add_paragraph(); p.add_run("MEMORY ROUTE: ").bold=True; p.add_run("Recall the anchor → compare the options → prove the choice from the linked source passage. The anchor is a study aid, not evidence for the answer.")
   p=d.add_paragraph(); p.add_run("DISTRACTOR CHECK: ").bold=True; p.add_run("Write one source-based reason each alternative does not fit; do not memorise an unverified rejection.")
   for j,opt in enumerate(q["options"]):
    if q.get("answer") is not None and 0 <= q["answer"] < len(q["options"]) and j != q["answer"]:
     p=d.add_paragraph(); p.add_run(f"Why option {'ABCDEFGH'[j]} is incorrect: ").bold=True
     p.add_run("It does not satisfy the stem; verify its proper author / work / period / concept association against the linked chapter before adding a specific rationale.")

 d.add_heading("Answer-key and editorial verification notes",1)
 d.add_paragraph("A correct answer is shown only when the source page exposes a recognised answer field. Explanations are included only when present in the source. Questions without a verified key remain explicitly marked for editorial checking; no answer or rationale is fabricated.")
 d.add_heading("Build audit",1); d.add_paragraph(f"HTML pages scanned: {len(pages)}. Question-like blocks extracted: {total}. Unrecognised quiz markup and missing explanations remain flagged for parser / editorial review. No fabricated answer key or award date is inserted.")
 back_cover(d,"Chapterwise MCQ Revision Compendium"); out=OUT/"SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.docx"; d.save(out); return out,total
def main():
 pages=discover(); sha=os.getenv("GITHUB_SHA","")
 a=master(pages,sha); b,n=mcqbook(pages,sha)
 manifest={"generated_utc":datetime.now(timezone.utc).isoformat(),"commit":sha,"html_pages_scanned":len(pages),"question_blocks_extracted":n,
 "pages":[{"path":x["path"],"title":x["title"],"period":x["period"],"publication_year":x["year"],"headings":x["headings"]} for x in pages]}
 (OUT/"reading-room-index-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
 print(f"Indexed {len(pages)} HTML pages; extracted {n} question-like blocks."); print(a); print(b)
if __name__=="__main__": main()
