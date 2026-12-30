#!/usr/bin/env python3
"""Slice the 6 aligned Mix their mood cut-outs into HEAD, TOP, and BOTTOM layers."""

from __future__ import annotations

import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUT_DIR = os.path.join(ROOT, "public/images/mix-mood/sample/cut")
OUT_DIR = os.path.join(ROOT, "public/images/mix-mood/sample/layers")
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 1000, 1250
FEATHER_PX = 6


def make_head_mask() -> Image.Image:
    mask = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(mask)
    draw.rectangle((0, 0, W, round(0.29 * H)), fill=255)
    return mask.filter(ImageFilter.GaussianBlur(FEATHER_PX))


def make_top_mask() -> Image.Image:
    pts = [
        (0, 0.29),
        (1, 0.29),
        (1, 0.665),
        (0.6, 0.665),
        (0.6, 0.61),
        (0.4, 0.61),
        (0.4, 0.665),
        (0, 0.665),
    ]
    mask = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(mask)
    draw.polygon([(round(x * W), round(y * H)) for x, y in pts], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(FEATHER_PX))


def make_bottom_mask() -> Image.Image:
    mask = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(mask)
    draw.rectangle((0, round(0.60 * H), W, H), fill=255)
    return mask.filter(ImageFilter.GaussianBlur(FEATHER_PX))


def apply_mask(src: Image.Image, mask: Image.Image | None) -> Image.Image:
    rgba = src.convert("RGBA")
    if mask is None:
        return rgba
    r, g, b, a = rgba.split()
    new_a = ImageChops.multiply(a, mask)
    return Image.merge("RGBA", (r, g, b, new_a))


def main() -> None:
    head_mask = make_head_mask()
    top_mask = make_top_mask()
    bottom_mask = make_bottom_mask()

    sources = {
        i: Image.open(os.path.join(CUT_DIR, f"look-0{i}.webp")).convert("RGBA")
        for i in range(1, 7)
    }

    jobs = [
        ("head-none.webp", 1, head_mask),
        ("head-bucket-hat.webp", 4, head_mask),
        ("head-beanie.webp", 6, head_mask),
        ("top-white-tee.webp", 1, top_mask),
        ("top-tee-cardigan.webp", 3, top_mask),
        ("top-heart-shirt.webp", 5, top_mask),
        ("top-grey-cardigan.webp", 6, top_mask),
        ("bottom-shorts-sandals.webp", 1, bottom_mask),
        ("bottom-jeans-sandals.webp", 2, bottom_mask),
        ("bottom-jeans-sneakers.webp", 6, bottom_mask),
    ]

    for out_name, src_idx, mask in jobs:
        out_im = apply_mask(sources[src_idx], mask)
        out_path = os.path.join(OUT_DIR, out_name)
        out_im.save(out_path, format="WEBP", quality=85, method=6)
        kb = os.path.getsize(out_path) / 1024
        print(f"Saved layers/{out_name} (from look-0{src_idx}): {kb:.1f} KB")


if __name__ == "__main__":
    main()
