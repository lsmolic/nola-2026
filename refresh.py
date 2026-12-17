"""Only publish records that were explicitly reviewed in catalog.json."""
import json, os, re, urllib.request
from pathlib import Path

doc_id = os.environ["DOC_ID"]
if not re.fullmatch(r"[a-zA-Z0-9_-]+", doc_id):
    raise SystemExit("Check DOC_ID")
try:
    with urllib.request.urlopen(f"https://docs.google.com/document/d/{doc_id}/export?format=txt", timeout=30) as response:
        body = response.read().decode("utf-8-sig")
except Exception:
    raise SystemExit("Could not read the document. Check sharing and DOC_ID.") from None
section = body.partition('General “Must See” NOLA')[2]
catalog = json.loads(Path("catalog.json").read_text())
# Lodging is outside the destination section. Keep its reviewed record on every build.
hotel = catalog["Comfort Inn & Suites At Copeland Tower"]
places = [hotel]
unknown = 0
for line in section.splitlines():
    if not line.startswith("* "):
        continue
    title = re.split(r" —| ー| - | \(", line[2:].strip())[0].strip()
    if title in ("", "Christmas / NYE Stuff"):
        continue
    if title not in catalog:
        unknown += 1
    elif catalog[title] not in places:
        places.append(catalog[title])
if unknown or len(places) == 1:
    raise SystemExit(f"Review document format and {unknown} unmatched entries before publishing.")
Path("docs/places.json").write_text(json.dumps(places, ensure_ascii=False, indent=2))
print(f"Prepared {len(places)} destinations")
