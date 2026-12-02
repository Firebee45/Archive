"""Batch-convert archive Litematic files into approximate voxel-style GLBs.

Install dependencies with:
    python -m pip install -r backend/src/py/requirements_archive_litematic_to_glb.txt

The export preserves block positions and gives block types deterministic colors,
but uses full cubes rather than Minecraft block models, textures, or entities.
"""

from __future__ import annotations

import argparse
import array
import colorsys
import json
import os
import re
import struct
import sys
import tempfile
import zlib
from collections import defaultdict
from pathlib import Path
from typing import Iterable

from litemapy import Schematic


ROOT = Path(__file__).resolve().parents[3]
DEFAULT_INPUT_DIR = ROOT / "Archive" / "data" / "downloads"
DEFAULT_OUTPUT_DIR = ROOT / "Archive" / "data" / "models"
AIR_BLOCKS = {"minecraft:air", "minecraft:cave_air", "minecraft:void_air"}

FACE_DATA = (
    ((1, 0, 0), 0.80, ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1))),
    ((-1, 0, 0), 0.80, ((0, 0, 1), (0, 1, 1), (0, 1, 0), (0, 0, 0))),
    ((0, 1, 0), 1.00, ((0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0))),
    ((0, -1, 0), 0.62, ((0, 0, 1), (0, 0, 0), (1, 0, 0), (1, 0, 1))),
    ((0, 0, 1), 0.90, ((1, 0, 1), (1, 1, 1), (0, 1, 1), (0, 0, 1))),
    ((0, 0, -1), 0.90, ((0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0))),
)

MINECRAFT_COLORS = {
    "white": (225, 225, 225),
    "orange": (230, 120, 45),
    "magenta": (185, 75, 170),
    "light_blue": (100, 160, 205),
    "yellow": (230, 195, 55),
    "lime": (125, 185, 55),
    "pink": (220, 145, 165),
    "gray": (90, 95, 100),
    "light_gray": (165, 165, 155),
    "cyan": (55, 145, 150),
    "purple": (125, 65, 165),
    "blue": (65, 80, 175),
    "brown": (120, 80, 50),
    "green": (75, 125, 55),
    "red": (175, 55, 45),
    "black": (40, 40, 45),
}


def block_color(block_id: str) -> tuple[int, int, int]:
    name = block_id.partition(":")[2]

    for color, rgb in MINECRAFT_COLORS.items():
        if name.startswith(color + "_"):
            return rgb

    if any(part in name for part in ("leaves", "grass", "bamboo", "kelp", "moss", "fern", "sapling", "vine", "cactus")):
        return (83, 145, 64)
    if any(part in name for part in ("water", "ice", "prismarine")):
        return (75, 143, 180)
    if any(part in name for part in ("wood", "plank", "log", "stem", "hyphae", "chest", "barrel", "sign", "fence", "door", "trapdoor")):
        if "birch" in name:
            return (190, 160, 100)
        if "spruce" in name or "dark_oak" in name:
            return (105, 73, 47)
        return (145, 103, 63)
    if any(part in name for part in ("sand", "quartz", "calcite", "bone")):
        return (205, 190, 145)
    if any(part in name for part in ("dirt", "mud", "podzol", "mycelium", "clay")):
        return (125, 94, 67)
    if any(part in name for part in ("redstone", "nether_brick", "netherrack", "magma")):
        return (165, 65, 55)
    if "copper" in name:
        return (180, 105, 65)
    if "gold" in name:
        return (210, 175, 55)
    if any(part in name for part in ("iron", "stone", "deepslate", "cobble", "andesite", "granite", "ore", "piston", "observer", "dispenser", "dropper", "furnace", "rail")):
        return (125, 128, 132)

    hue = zlib.crc32(block_id.encode("utf-8")) / 0xFFFFFFFF
    red, green, blue = colorsys.hsv_to_rgb(hue, 0.42, 0.78)
    return round(red * 255), round(green * 255), round(blue * 255)


def read_blocks(path: Path) -> dict[tuple[int, int, int], str]:
    schematic = Schematic.load(str(path))
    blocks: dict[tuple[int, int, int], str] = {}

    for region in schematic.regions.values():
        for x, y, z in region.block_positions():
            block_id = region[x, y, z].id
            if block_id not in AIR_BLOCKS:
                blocks[(region.x + x, region.y + y, region.z + z)] = block_id

    if not blocks:
        raise ValueError("the schematic contains no non-air blocks")
    return blocks


def aligned_bytes(data: bytes | bytearray) -> bytes:
    return bytes(data) + b"\0" * ((-len(data)) % 4)


def make_glb(blocks: dict[tuple[int, int, int], str]) -> bytes:
    min_x = min(x for x, _, _ in blocks)
    min_y = min(y for _, y, _ in blocks)
    min_z = min(z for _, _, z in blocks)
    max_x = max(x for x, _, _ in blocks)
    max_y = max(y for _, y, _ in blocks)
    max_z = max(z for _, _, z in blocks)
    center_x = (min_x + max_x + 1) / 2
    center_y = (min_y + max_y + 1) / 2
    center_z = (min_z + max_z + 1) / 2

    positions = array.array("f")
    normals = array.array("f")
    colors = bytearray()
    indices = array.array("I")

    occupied = set(blocks)
    for (x, y, z), block_id in blocks.items():
        base_color = block_color(block_id)
        for normal, shade, corners in FACE_DATA:
            neighbor = (x + normal[0], y + normal[1], z + normal[2])
            if neighbor in occupied:
                continue

            shaded_color = tuple(max(0, min(255, round(channel * shade))) for channel in base_color)
            first_vertex = len(positions) // 3
            for corner in corners:
                positions.extend((x + corner[0] - center_x, y + corner[1] - center_y, z + corner[2] - center_z))
                normals.extend(normal)
                colors.extend((*shaded_color, 255))
            indices.extend((first_vertex, first_vertex + 1, first_vertex + 2, first_vertex, first_vertex + 2, first_vertex + 3))

    if positions.itemsize != 4 or indices.itemsize != 4:
        raise RuntimeError("GLB export requires 32-bit float and unsigned integer arrays")
    if sys.byteorder != "little":
        positions.byteswap()
        normals.byteswap()
        indices.byteswap()

    binary = bytearray()
    views: list[dict[str, int]] = []

    def add_view(data: bytes | bytearray, target: int) -> int:
        while len(binary) % 4:
            binary.append(0)
        offset = len(binary)
        binary.extend(data)
        views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data), "target": target})
        return len(views) - 1

    position_view = add_view(positions.tobytes(), 34962)
    normal_view = add_view(normals.tobytes(), 34962)
    color_view = add_view(colors, 34962)
    index_view = add_view(indices.tobytes(), 34963)
    vertex_count = len(positions) // 3

    document = {
        "asset": {"version": "2.0", "generator": "Litematic Voxel Converter"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{
            "primitives": [{
                "attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2},
                "indices": 3,
                "material": 0,
                "mode": 4,
            }]
        }],
        "materials": [{
            "name": "Voxel block colors",
            "pbrMetallicRoughness": {
                "baseColorFactor": [1, 1, 1, 1],
                "metallicFactor": 0,
                "roughnessFactor": 1,
            },
        }],
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": views,
        "accessors": [
            {
                "bufferView": position_view,
                "componentType": 5126,
                "count": vertex_count,
                "type": "VEC3",
                "min": [min_x - center_x, min_y - center_y, min_z - center_z],
                "max": [max_x + 1 - center_x, max_y + 1 - center_y, max_z + 1 - center_z],
            },
            {"bufferView": normal_view, "componentType": 5126, "count": vertex_count, "type": "VEC3"},
            {"bufferView": color_view, "componentType": 5121, "normalized": True, "count": vertex_count, "type": "VEC4"},
            {"bufferView": index_view, "componentType": 5125, "count": len(indices), "type": "SCALAR"},
        ],
    }

    json_chunk = json.dumps(document, separators=(",", ":"), ensure_ascii=True).encode("utf-8")
    json_chunk += b" " * ((-len(json_chunk)) % 4)
    binary_chunk = aligned_bytes(binary)
    total_length = 12 + 8 + len(json_chunk) + 8 + len(binary_chunk)
    return b"".join((
        struct.pack("<4sII", b"glTF", 2, total_length),
        struct.pack("<II", len(json_chunk), 0x4E4F534A),
        json_chunk,
        struct.pack("<II", len(binary_chunk), 0x004E4942),
        binary_chunk,
    ))


def write_glb(path: Path, data: bytes, overwrite: bool) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    handle, temporary_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    temporary_path = Path(temporary_name)
    try:
        with os.fdopen(handle, "wb") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())

        if overwrite:
            os.replace(temporary_path, path)
        else:
            os.link(temporary_path, path)
            temporary_path.unlink()
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def safe_component(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "-", value).strip("-._") or "folder"


def plan_outputs(files: Iterable[Path], input_dir: Path, output_dir: Path) -> dict[Path, Path]:
    groups: dict[str, list[Path]] = defaultdict(list)
    for source in files:
        groups[source.stem.casefold()].append(source)

    result: dict[Path, Path] = {}
    used_names: set[str] = set()
    secondary: list[Path] = []

    for group in groups.values():
        group.sort(key=lambda path: path.as_posix().casefold())
        primary = next(
            (path for path in group if path.parent.name.casefold() == "litematic"),
            group[0],
        )
        result[primary] = output_dir / f"{primary.stem}.glb"
        used_names.add(primary.stem.casefold())
        secondary.extend(path for path in group if path != primary)

    for source in secondary:
        relative_parent = source.parent.relative_to(input_dir)
        label = "__".join(safe_component(part) for part in relative_parent.parts) or "root"
        name = f"{source.stem}__{label}"
        suffix = 2
        while name.casefold() in used_names:
            name = f"{source.stem}__{label}-{suffix}"
            suffix += 1
        used_names.add(name.casefold())
        result[source] = output_dir / f"{name}.glb"

    return result


def convert_file(source: Path, destination: Path, overwrite: bool) -> int:
    blocks = read_blocks(source)
    glb = make_glb(blocks)
    write_glb(destination, glb, overwrite)
    return len(blocks)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Convert all archive .litematic files into voxel-style GLB models.",
        epilog="Geometry uses full colored cubes; Minecraft textures, special block shapes, and entities are not exported.",
    )
    parser.add_argument("--input-dir", type=Path, default=DEFAULT_INPUT_DIR, help="directory to scan recursively")
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR, help="directory for generated GLB files")
    parser.add_argument("--overwrite", action="store_true", help="replace existing GLBs (default: skip them)")
    args = parser.parse_args()

    input_dir = args.input_dir.resolve()
    output_dir = args.output_dir.resolve()
    if not input_dir.is_dir():
        parser.error(f"input directory does not exist: {input_dir}")

    files = sorted(
        (path for path in input_dir.rglob("*") if path.is_file() and path.suffix.casefold() == ".litematic"),
        key=lambda path: path.as_posix().casefold(),
    )
    if not files:
        print(f"No .litematic files found under {input_dir}")
        return 2

    outputs = plan_outputs(files, input_dir, output_dir)
    converted = skipped = failed = 0
    for source in files:
        destination = outputs[source]
        if destination.exists() and not args.overwrite:
            print(f"SKIP {source.name} -> {destination.name} (already exists)")
            skipped += 1
            continue
        try:
            block_count = convert_file(source, destination, args.overwrite)
        except Exception as error:
            print(f"ERROR {source}: {type(error).__name__}: {error}")
            failed += 1
            continue

        print(f"OK   {source.name} -> {destination.name} ({block_count:,} blocks)")
        converted += 1

    print(f"Finished: {converted} converted, {skipped} skipped, {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
