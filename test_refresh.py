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
