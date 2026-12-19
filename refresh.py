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
# Resolve only local data. A document refresh never queries any hours provider.
for record in catalog.values():
    schedule = record[6]
    if "shared" in schedule:
        record[6] = catalog[schedule["shared"]][6]
    if "days" in record[6] and len(record[6]["days"]) != 7:
        raise SystemExit("Check the saved weekly schedule for " + record[0])
# Lodging is outside the destination section. Keep its reviewed record on every build.
hotel = catalog["Comfort Inn & Suites At Copeland Tower"]
places = [hotel + [""]]
unknown = []
music = False
aliases = {
    "The Spotted Cat": "The Spotted Cat Music Club",
    "Fritzel’s Jazz Pub": "Fritzel's European Jazz Pub",
    "Howlin’ Wolf": "Comedy Beast at The Howlin’ Wolf",
    "Tipitina’s": "Rebirth Brass Band at Tipitina’s",
    "Blue Nile": "New Breed Brass Band at Blue Nile",
}
for number, line in enumerate(section.splitlines(), 1):
    if line.strip() == "New Orleans Live Music":
        music = True
        continue
    if not line.startswith("* "):
        continue
    item = line[2:].replace("\u2060","").strip()
    if item in ("", "Christmas / NYE Stuff", "MUSIC NOLA"):
        continue
    if music and " @ " in item:
        venue = item.rsplit(" @ ", 1)[1].split(" (")[0].strip()
        item = aliases.get(venue, venue)
    item = re.sub(r"^Snake (?:and|&) Jake['’]?s Christmas (?:Tree|Club) Lounge\b",
                  "Snake and Jakes Christmas Club Lounge", item, flags=re.I)
    title = next((key for key in sorted(catalog, key=len, reverse=True)
                  if item == key.strip("\u2060") or item.startswith(key.strip("\u2060") + " ")), None)
    if not title:
        unknown.append(number)
        continue
    record = catalog[title]
    tail = item[len(title.strip("\u2060")):].strip()
    # Descriptive event listings and hours already appear in the reviewed fields.
    pieces = re.split(r"\s+[-–—ー|]\s+", tail.lstrip("-–—ー| "), maxsplit=1)
    note = tail.lstrip("-–—ー| ")
    if re.match(r"^(Dec\.|Jan\.|Throughout the week|Outdoor illuminated market|\d+\s*[ap]m|(?:Tues|Thurs)-)", note, re.I):
        note = pieces[1] if len(pieces)>1 else ""
    if note.startswith("(") and note.endswith(")"):
        note = note[1:-1].strip()
    # Only reviewed URLs from the catalog can become public source links.
    if record[5] and note == record[5]:
        note = ""
    if re.search(r"confirmation|reservation (?:id|number)|itinerary|https?://|@|\d{7,}", note, re.I):
        print(f"::warning::Withheld unreviewed note on line {number} from the Must See heading.")
        note = ""
    if not any(place[0] == record[0] for place in places):
        places.append(record + [note])
if len(places) == 1:
    raise SystemExit("No recognized destinations. Check the document format.")
if unknown:
    # Public workflow logs must not expose unreviewed document text.
    lines = ", ".join(map(str, unknown))
    print(f"::warning::Skipped {len(unknown)} unmatched entries. Review lines {lines} counting from the Must See heading.")
Path("docs/places.json").write_text(json.dumps(places, ensure_ascii=False, indent=2))
print(f"Prepared {len(places)} destinations")
