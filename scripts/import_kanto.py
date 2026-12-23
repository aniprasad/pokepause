"""Prepare the local Kanto playtest from a supplied Generation I sprite archive."""

import argparse
import base64
from io import BytesIO
import json
from pathlib import Path
import random
import tarfile

from PIL import Image, ImageDraw, ImageOps


NAMES = (
    "Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon",
    "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie",
    "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill",
    "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate",
    "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu",
    "Raichu", "Sandshrew", "Sandslash", "Nidoran♀", "Nidorina",
    "Nidoqueen", "Nidoran♂", "Nidorino", "Nidoking", "Clefairy",
    "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff",
    "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume",
    "Paras", "Parasect", "Venonat", "Venomoth", "Diglett",
    "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck",
    "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag",
    "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam",
    "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell",
    "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler",
    "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro",
    "Magnemite", "Magneton", "Farfetch'd", "Doduo", "Dodrio",
    "Seel", "Dewgong", "Grimer", "Muk", "Shellder",
    "Cloyster", "Gastly", "Haunter", "Gengar", "Onix",
    "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb",
    "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak",
    "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing",
    "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan",
    "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu",
    "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz",
    "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados",
    "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon",
    "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto",
    "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos",
    "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew",
)


def sprite(archive, member):
    if not member.isfile() or member.size > 64 * 1024:
        raise ValueError(f"Invalid sprite entry: {member.name}")
    with archive.extractfile(member) as file, Image.open(file, formats=["PNG"]) as image:
        if image.size not in {(40, 40), (48, 48), (56, 56)}:
            raise ValueError(f"Unexpected sprite dimensions: {member.name}")
        # A white border joins the background even when a sprite touches a corner.
        padded = ImageOps.expand(image.convert("RGBA"), border=1, fill="white")
        ImageDraw.floodfill(padded, (0, 0), (0, 0, 0, 0))
        cutout = ImageOps.crop(padded, 1)
        if cutout.getchannel("A").getextrema() != (0, 255):
            raise ValueError(f"No distinct foreground and background: {member.name}")
        png = BytesIO()
        cutout.crop(cutout.getbbox()).save(png, format="PNG")
        return "data:image/png;base64," + base64.b64encode(png.getvalue()).decode("ascii")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    expected = {f"pokemon/main-sprites/yellow/gbc/{n}.png": n for n in range(1, len(NAMES) + 1)}
    entries = {}
    with tarfile.open(args.archive, "r:gz") as archive:
        for member in archive:
            number = expected.get(member.name)
            if number is None:
                continue
            if number in entries:
                raise ValueError(f"Duplicate sprite: {member.name}")
            entries[number] = sprite(archive, member)

    missing = sorted(set(expected.values()) - entries.keys())
    if missing:
        parser.error(f"Missing Yellow GBC front sprites: {missing}")
    roster = [
        {"dex": n, "name": name, "art": entries[n]}
        for n, name in enumerate(NAMES, 1)
    ]
    # Keep the daily order reproducible without running through evolution lines.
    random.Random(151).shuffle(roster)
    output = Path(__file__).resolve().parents[1] / "src" / "art" / "kanto.local" / "roster.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(roster, separators=(",", ":")), encoding="utf-8")
    print(f"Prepared {len(roster)} local sprites in {output}")


if __name__ == "__main__":
    main()
