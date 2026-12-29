#!/usr/bin/env python3
"""Validate registered theorist MCQ banks; optionally initialize missing banks."""
import argparse, json, re, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/"data"/"theorists"
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--init",action="store_true")
    args=ap.parse_args()
    errors=[]
    seen=set()
    for t in read(ROOT/"index.json")["theorists"]:
        slug=t["id"]
        if not re.fullmatch(r"[a-z0-9-]+",slug) or slug in seen: errors.append(f"Invalid ID: {slug}")
        seen.add(slug)
        if t["file"]!=slug+".json": errors.append(f"{slug}: invalid filename")
        p=ROOT/t["file"]
        if args.init and not p.exists(): p.write_text(json.dumps(dict(schema_version=1,id=slug,name=t["name"],status="pending",source=None,questions=[]),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        if not p.exists(): errors.append(f"{slug}: missing"); continue
        b=read(p); qs=b["questions"]
        if b["id"]!=slug or b["name"]!=t["name"] or b["status"]!=t["status"] or len(qs)!=t["question_count"]: errors.append(f"{slug}: metadata mismatch")
        if b["status"]=="ready" and len(qs)!=100: errors.append(f"{slug}: expected 100 questions")
        for i,q in enumerate(qs,1):
            if q["id"]!=i or not q["question"].strip() or not q["section"].strip() or not q["explanation"].strip() or len(q["options"])!=4 or any(not o.strip() for o in q["options"]) or q["answer"] not in ("A","B","C","D"): errors.append(f"{slug}: invalid question {i}")
    for e in errors: print(e,file=sys.stderr)
    if not errors: print("All registered banks valid.")
    return bool(errors)
if __name__=="__main__": sys.exit(main())
