"""Rebuild the Gen I–VI Pokémon illustrations and roster from an organized archive."""

import argparse
from io import BytesIO
import json
from pathlib import Path
import random
import re
from tempfile import TemporaryDirectory

from PIL import Image
from py7zr import Py7zIO, SevenZipFile, WriterFactory


ROOT = Path(__file__).resolve().parents[1]
BASE_FORM = re.compile(
    r"(?:[^/]+/)?Pokémon By Generation/Generation ([1-6]) Pokémon/([0-9]{4}) ([\w' .-]+)\.png"
)
GEN_ENDS = (0, 151, 251, 386, 493, 649, 721)
MAX_PNG = 8 * 1024 * 1024
SPECIES_NAMES = {
    29: "Nidoran♀", 32: "Nidoran♂", 421: "Cherrim", 439: "Mime Jr.",
    585: "Deerling", 586: "Sawsbuck",
}


def select_base_forms(files):
    selected = {}
    for item in files:
        match = BASE_FORM.fullmatch(item.filename)
        if not match:
            continue
        gen, dex = int(match[1]), int(match[2])
        if not item.is_file or item.is_symlink or not 0 < item.uncompressed <= MAX_PNG:
            raise ValueError(f"Invalid artwork entry: {item.filename}")
        if gen >= len(GEN_ENDS) or not GEN_ENDS[gen - 1] < dex <= GEN_ENDS[gen]:
            raise ValueError(f"Unexpected generation for #{dex}")
        if dex in selected:
            raise ValueError(f"Duplicate base form for #{dex}")
        name = SPECIES_NAMES.get(dex, match[3].strip())
        if not name:
            raise ValueError(f"Missing name for #{dex}")
        selected[dex] = (item.filename, name)

    missing = sorted(set(range(1, GEN_ENDS[-1] + 1)) - selected.keys())
    if missing:
        raise ValueError(
            f"Expected the organized Gen I–VI archive; missing {len(missing)} species starting at #{missing[0]}"
        )
    if len({name for _, name in selected.values()}) != len(selected):
        raise ValueError("Multiple species have the same answer")
    return selected


class ArtworkBuffer(Py7zIO):
    """Encode each completed member immediately instead of holding the whole set in RAM."""

    def __init__(self, destination):
        self.destination = destination
        self.data = BytesIO()

    def write(self, data):
        if self.data.tell() + len(data) > MAX_PNG:
            raise ValueError(f"Oversized image for {self.destination.name}")
        return self.data.write(data)

    def read(self, size=None):
        return self.data.read(size)

    def seek(self, offset, whence=0):
        return self.data.seek(offset, whence)

    def size(self):
        return self.data.getbuffer().nbytes

    def flush(self):
        self.data.flush()

    def close(self):
        with self.data, Image.open(self.data, formats=["PNG"]) as image:
            if max(image.size) > 4096 or image.mode != "RGBA":
                raise ValueError(f"Expected a transparent illustration for {self.destination.name}")
            alpha = image.getchannel("A")
            if alpha.getextrema() != (0, 255):
                raise ValueError(f"Missing cutout or opaque subject for {self.destination.name}")
            artwork = image.crop(alpha.getbbox())
            artwork.save(self.destination, "WEBP", quality=94, method=4)


class ArtworkWriter(WriterFactory):
    def __init__(self, folder):
        self.folder = folder

    def create(self, filename):
        # Derive output paths solely from the validated number, never the archive path.
        dex = int(Path(filename).name[:4])
        return ArtworkBuffer(self.folder / f"{dex:04d}.webp")


def import_artwork(source, root=ROOT):
    output = root / "public" / "pokemon"
    manifest = root / "src" / "art" / "pokemon.json"
    with SevenZipFile(source, max_extract_size=1024**3) as archive:
        selected = select_base_forms(archive.list())
        with TemporaryDirectory(dir=root) as temp:
            stage = Path(temp)
            targets = [path for path, _ in selected.values()]
            archive.extract(targets=targets, factory=ArtworkWriter(stage))
            roster = []
            for dex, (_, name) in sorted(selected.items()):
                filename = f"{dex:04d}.webp"
                if not (stage / filename).is_file():
                    raise ValueError(f"Missing processed artwork for #{dex}")
                roster.append({"dex": dex, "name": name})
            # Preserve the order used by existing daily scores.
            random.Random(len(roster)).shuffle(roster)
            index = stage / "pokemon.json"
            rows = (json.dumps(entry, ensure_ascii=False) for entry in roster)
            index.write_text("[\n  " + ",\n  ".join(rows) + "\n]\n", encoding="utf-8")
            output.mkdir(parents=True, exist_ok=True)
            manifest.parent.mkdir(parents=True, exist_ok=True)
            for image in stage.glob("*.webp"):
                image.replace(output / image.name)
            index.replace(manifest)
    return len(roster)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    count = import_artwork(parser.parse_args().archive)
    print(f"Prepared {count} illustrations in {ROOT / 'public' / 'pokemon'}")
