import argparse
import hashlib
import json
import os
from pathlib import Path
from shutil import copyfile
from urllib.request import urlopen

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
FONTS = Path(os.environ["WINDIR"]) / "Fonts"
FILES = ["segoeuil", "segoeuisl", "segoeui", "seguisb", "segoeuib", "seguibl"]


def static_face(source, base, weight):
    face = source
    if "fvar" in source:
        axes = {a.axisTag: a.defaultValue for a in source["fvar"].axes}
        axes["wght"] = weight
        face = instantiateVariableFont(source, axes)
    scale = base["head"].unitsPerEm / face["head"].unitsPerEm
    glyphs = face.getGlyphSet()
    targets = base.getBestCmap()
    for code, name in face.getBestCmap().items():
        # Keep Windows symbols and non-Latin scripts in the original face.
        if code not in targets or not (32 <= code <= 0x24F or 0x1E00 <= code <= 0x1EFF):
            continue
        recording = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(recording)
        pen = TTGlyphPen(None)
        recording.replay(TransformPen(pen, (scale, 0, 0, scale, 0, 0)))
        target = targets[code]
        base["glyf"][target] = pen.glyph()
        base["hmtx"][target] = tuple(round(v * scale) for v in face["hmtx"][name])
    # Composite glyphs can refer to replaced outlines by point index.
    for name in base.getGlyphOrder():
        base["glyf"][name].removeHinting()
    for tag in ("cvt ", "prep", "fpgm", "hdmx", "LTSH", "VDMX", "DSIG"):
        if tag in base:
            del base[tag]
    base["head"].flags &= ~0x1C
    return base


def variable_face(source):
    original = TTFont(FONTS / "SegUIVar.ttf")
    names = source["name"]
    for key in (1, 2, 4, 6, 16, 17, 21, 22, 25):
        names.removeNames(nameID=key)
        for record in original["name"].names:
            if record.nameID == key:
                names.names.append(record)
    if "DSIG" in source:
        del source["DSIG"]
    return source


def preview(out, variable):
    sample = "The quick brown fox jumps over the lazy dog."
    html = ['<!doctype html><meta charset="utf-8"><title>Windows Font Proof</title>',
            '<style>body{margin:4%;background:#f7f6f1;font:16px system-ui}'
            'main{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}'
            'section{background:white;padding:12px}p{line-height:1.5}</style>',
            '<h1>Windows Font Proof</h1><main>']
    for i, (label, file) in enumerate([("Windows", "original"), ("Source", "source"),
                                       ("Generated", "segoeui"),
                                       ("Variable" if variable else "Windows Variable (Unchanged)", "SegUIVar")]):
        html.append(f'<style>@font-face{{font-family:proof{i};src:url("{file}.ttf");'
                    'font-weight:100 900}</style>')
        if i == 3:
            html.append('</main>')
        html.append(f'<section><b>{label}</b>')
        for size in (11, 12, 13, 15, 18, 24):
            html.append(f'<p style="font:{size}px proof{i}">{sample}</p>')
        if i == 3:
            for weight in (300, 350, 400, 600, 700):
                html.append(f'<p style="font:{weight} 20px proof3">{weight} · {sample}</p>')
        html.append('</section>')
    (out / "preview.html").write_text("\n".join(html), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    profiles = {p.stem: p for p in (ROOT / "families").glob("*.json")}
    parser.add_argument("family", choices=profiles)
    parser.add_argument("--source", type=Path)
    args = parser.parse_args()
    profile = json.loads(profiles[args.family].read_text())
    out = Path(os.environ["LOCALAPPDATA"]) / "TypeLab" / args.family
    out.mkdir(parents=True, exist_ok=True)
    manifest = out / "checksums.json"
    manifest.unlink(missing_ok=True)
    variable = "styles" not in profile
    styles = {None: profile["sha256"]} if variable else profile["styles"]
    sources = {}
    for style, digest in styles.items():
        url = profile["url"].format(style=style)
        if args.source:
            path = args.source if variable else args.source / url.split("/")[-1]
            data = path.read_bytes()
        else:
            with urlopen(url, timeout=30) as response:
                data = response.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Source hash differs from profile: {url}")
        path = out / ("source.ttf" if variable or style == profile["weights"][2] else f"source-{style}.ttf")
        path.write_bytes(data)
        sources[style] = TTFont(path)
    copyfile(FONTS / "segoeui.ttf", out / "original.ttf")
    for stem, weight in zip(FILES, profile["weights"], strict=True):
        file = stem + ".ttf"
        source = sources[None if variable else weight]
        static_face(source, TTFont(FONTS / file), weight).save(out / file)
    outputs = FILES.copy()
    if variable:
        variable_face(sources[None]).save(out / "SegUIVar.ttf")
        outputs.append("SegUIVar")
    else:
        copyfile(FONTS / "SegUIVar.ttf", out / "SegUIVar.ttf")
    preview(out, variable)
    checksums = {}
    for stem in outputs:
        path = out / (stem + ".ttf")
        with TTFont(path) as font:
            if stem == "SegUIVar":
                if "wght" not in {a.axisTag for a in font["fvar"].axes}:
                    raise ValueError("Missing weight axis")
            elif font.getBestCmap() != TTFont(FONTS / path.name).getBestCmap():
                raise ValueError(f"Character mapping changed: {stem}")
        checksums[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest.write_text(json.dumps(checksums, indent=2))
    print(out / "preview.html")


if __name__ == "__main__":
    main()
