from io import BytesIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from PIL import Image
from py7zr import SevenZipFile

import import_artwork


class ImportArtworkTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.archive = Path(folder.name) / "sample.7z"
        self.root = Path(folder.name)
        self.output = self.root / "public" / "pokemon"
        self.manifest = self.root / "src" / "art" / "pokemon.json"
        self.folder = "Sample/Pokémon By Generation/Generation 1 Pokémon/"
        picture = Image.new("RGBA", (26, 34))
        picture.paste("white", (1, 3, 25, 31))
        picture.putpixel((2, 4), (15, 40, 80, 99))
        data = BytesIO()
        picture.save(data, "PNG")
        self.png = data.getvalue()

    @patch.object(import_artwork, "GEN_ENDS", (0, 2))
    def test_only_base_forms_are_loaded_and_alpha_is_preserved(self):
        with SevenZipFile(self.archive, "w") as archive:
            archive.writestr(self.png, self.folder + "0002 Two.png")
            archive.writestr(self.png, self.folder + "0001 One.png")
            archive.writestr(b"not artwork", self.folder + "Megas/0001 One Mega.png")
            archive.writestr(b"not artwork", "Sample/Alternate Versions/0002 Two.png")

        import_artwork.import_artwork(self.archive, self.root)
        roster = json.loads(self.manifest.read_text(encoding="utf-8"))
        self.assertEqual({item["dex"]: item["name"] for item in roster}, {1: "One", 2: "Two"})
        self.assertEqual({path.name for path in self.output.iterdir()}, {"0001.webp", "0002.webp"})
        with Image.open(self.output / "0001.webp") as image:
            self.assertEqual(image.size, (24, 28))
            self.assertEqual(image.getpixel((1, 1))[3], 99)
            self.assertEqual(image.getpixel((2, 2))[3], 255)

    @patch.object(import_artwork, "GEN_ENDS", (0, 2))
    def test_failed_update_leaves_last_playable_pack_untouched(self):
        self.output.mkdir(parents=True)
        self.manifest.parent.mkdir(parents=True)
        self.manifest.write_text("old roster")
        (self.output / "0001.webp").write_bytes(b"old art")
        with SevenZipFile(self.archive, "w") as archive:
            archive.writestr(self.png, self.folder + "0001 One.png")
            archive.writestr(b"invalid", self.folder + "0002 Two.png")

        with self.assertRaises(Image.UnidentifiedImageError):
            import_artwork.import_artwork(self.archive, self.root)
        self.assertEqual((self.output / "0001.webp").read_bytes(), b"old art")
        self.assertEqual(self.manifest.read_text(), "old roster")
