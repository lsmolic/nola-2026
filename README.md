# New Orleans 2026

Select GitHub Actions in Settings → Pages. Push to main or run Publish New Orleans map from Actions. The published folder is docs. Preview locally with `python3 -m http.server --directory docs`.

For daily refreshes, set the Actions repository secret DOC_ID to the document ID. The document must allow anonymous text export. Without this secret, the workflow publishes the checked-in snapshot.

The script reads destination bullets under General “Must See” NOLA and matches approved names in catalog.json. Add or update public records there after checking addresses, links and coordinates. Unrecognized bullets are skipped. GitHub Actions flags their line numbers from the Must See heading for review. A document with no recognized destinations still stops publication. Inline notes beside a destination become public quotes. Use “Place - note” or “Place (note)”. After an existing schedule or event description, append “ | note”. Keep sensitive information outside these lines. The refresh changes the deployed artifact only.

Each record contains the public name, category number (0 sights and stay, 1 arts, 2 drinks, 3 music, 4 events, 5 food), latitude/longitude pair or empty string, address, description optional source URL and schedule object. The days array runs Sunday through Saturday in New Orleans time. The refresh appends the public note. Pins are approximate. Check event details before visiting.

Uses Leaflet (license in docs/LICENSE) and OpenStreetMap contributors. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

## Hours and refresh costs

The tracked catalog.json is the source of truth for weekly hours. Keep existing hours until the owner explicitly asks for an hours refresh. When adding venues, check for a saved schedule first. For duplicate venues use a shared reference to a primary catalog key. Record only independently reusable hours and their source. Keep unknown hours blank. Do not store Google Places hours here or overlay them on the OpenStreetMap view.

The document refresh only requests the Doc. It does not use a Places key or query venue websites. A scheduled run compares the generated JSON with the live file and skips deployment if unchanged. Manual runs and pushes always deploy. Test with python3 -m unittest test_refresh.

Selected coordinates and community schedules are from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [Geofabrik Louisiana](https://download.geofabrik.de/north-america/us/louisiana.html), under ODbL. Community hours may be outdated.

Reviewed links in the catalog appear as Source links. The importer withholds unreviewed links or potentially sensitive notes and warns by line number without logging their text. Under New Orleans Live Music, a timed listing containing “ @ ” selects its reviewed venue once, without publishing the dated itinerary.
