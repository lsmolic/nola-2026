# New Orleans 2026

Select GitHub Actions in Settings → Pages. Push to main or run Publish New Orleans map from Actions. The published folder is docs. Preview locally with `python3 -m http.server --directory docs`.

For daily refreshes, set the Actions repository secret DOC_ID to the document ID. The document must allow anonymous text export. Without this secret, the workflow publishes the checked-in snapshot.

The script reads destination bullets under General “Must See” NOLA and matches approved names in catalog.json. Add or update public records there after checking addresses, links and coordinates. Unknown names stop publication for review. Private notes and free-form descriptions are never copied from the Doc. The refresh changes the deployed artifact only.

Each record contains the public name, category number (0 sights and stay, 1 arts, 2 drinks, 3 music, 4 events, 5 food), latitude/longitude pair or empty string, address, description and optional source URL. Pins are approximate. Check event details before visiting.

Uses Leaflet (license in docs/LICENSE) and OpenStreetMap contributors. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
