from pathlib import Path
import io
import json
import os
import runpy
import unittest
from unittest.mock import patch


class RefreshTest(unittest.TestCase):
    def test_document_only_reads_saved_hours(self):
        catalog = json.loads(Path("catalog.json").read_text())
        names = list(catalog)
        doc = 'General “Must See” NOLA'+''.join('\n* '+name for name in names)
        with patch.dict(os.environ, DOC_ID="fixture"), patch(
            "urllib.request.urlopen", return_value=io.BytesIO(doc.encode())
        ) as request, patch("pathlib.Path.write_text") as write:
            runpy.run_path("refresh.py")
        request.assert_called_once_with(
            "https://docs.google.com/document/d/fixture/export?format=txt", timeout=30
        )
        output = json.loads(write.call_args.args[0])
        self.assertEqual(len(output), len(names))
        for place in output:
            saved = next(r[6] for r in catalog.values() if r[0] == place[0])
            if "shared" in saved:
                saved = catalog[saved["shared"]][6]
            self.assertEqual(place[6], saved)

    def test_unknown_item_does_not_block_known_updates(self):
        doc = 'General “Must See” NOLA\n* Unreviewed place\n* Roosevelt Hotel - Visit the lobby'
        with patch.dict(os.environ, DOC_ID="fixture"), patch(
            "urllib.request.urlopen", return_value=io.BytesIO(doc.encode())
        ), patch("pathlib.Path.write_text") as write, patch("sys.stdout", new_callable=io.StringIO) as log:
            runpy.run_path("refresh.py")
        places = json.loads(write.call_args.args[0])
        self.assertEqual(len(places), 2)
        self.assertEqual(places[1][-1], "Visit the lobby")
        self.assertIn("::warning::", log.getvalue())
        self.assertNotIn("Unreviewed place", log.getvalue())

    def test_bad_document_keeps_last_publish(self):
        with patch.dict(os.environ, DOC_ID="fixture"), patch(
            "urllib.request.urlopen", return_value=io.BytesIO(b"missing heading")
        ), patch("pathlib.Path.write_text") as write, self.assertRaises(SystemExit):
            runpy.run_path("refresh.py")
        write.assert_not_called()

    def test_link_and_private_note_do_not_block_publish(self):
        link = json.loads(Path("catalog.json").read_text())["Roosevelt Hotel"][5]
        doc = f"""General “Must See” NOLA
* Roosevelt Hotel ({link})
* N7 - confirmation 123456789
* City Park - https://example.com/private
New Orleans Live Music
* 9:00 PM – Band @ Snug Harbor ($35)
* 10:00 PM – Band @ Snug Harbor"""
        with patch.dict(os.environ, DOC_ID="fixture"), patch(
            "urllib.request.urlopen", return_value=io.BytesIO(doc.encode())
        ), patch("pathlib.Path.write_text") as write, patch("sys.stdout", new_callable=io.StringIO) as log:
            runpy.run_path("refresh.py")
        published = write.call_args.args[0]
        rows = json.loads(published)
        self.assertEqual(len(rows), 5)
        self.assertEqual(rows[1][5], link)
        self.assertEqual(rows[-1][0], "Snug Harbor")
        self.assertTrue(all(not r[7] for r in rows))
        for private in ("123456789", "example.com", "$35"):
            self.assertNotIn(private, published + log.getvalue())

    def test_oak_and_willow_are_separate_bars(self):
        for name in ("Snake and Jakes Christmas Tree Lounge", "Snake and Jakes Christmas Club Lounge",
                     "Snake & Jake’s Christmas Club Lounge"):
            doc = f"General “Must See” NOLA\n* {name} - lights\n* Carrollton Station"
            with patch.dict(os.environ, DOC_ID="fixture"), patch(
                "urllib.request.urlopen", return_value=io.BytesIO(doc.encode())
            ), patch("pathlib.Path.write_text") as write:
                runpy.run_path("refresh.py")
            _, oak, willow = json.loads(write.call_args.args[0])
            self.assertEqual(oak[2], [29.9441812, -90.1260102])
            self.assertEqual(oak[7], "lights")
            self.assertEqual(willow[2], [29.9493209, -90.1291473])
