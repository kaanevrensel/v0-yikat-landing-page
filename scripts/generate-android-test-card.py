#!/usr/bin/env python3
"""Build the A5 Android download card and its standalone QR without network access.

Use the licensed assets and pinned dependencies from scripts/assets/care-card.
Keep the historical public filenames and the /android landing page so existing
downloads and cards printed before the public release still work.
"""
from __future__ import annotations

import hashlib
import importlib.util
import json
import re
import sys
from io import BytesIO
from pathlib import Path

import qrcode
from pypdf import PdfReader
from reportlab.lib.colors import white
from reportlab.lib.pagesizes import A5
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "public/downloads/yikat-android-test-karti.pdf"
SVG_OUTPUT = ROOT / "public/images/android-test-qr.svg"
SHOES = ROOT / "public/images/services/hero-v2/ayakkabi.webp"
EXPECTED_URL = "https://www.yikat.tech/android"
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("care_card", ROOT / "scripts/generate-care-card.py")
care = importlib.util.module_from_spec(spec)
spec.loader.exec_module(care)
WIDTH, HEIGHT = A5
MARGIN = 30
QR_SIZE = 222
MIN_TEXT = 14


def page_url() -> str:
    source = (ROOT / "lib/android.ts").read_text(encoding="utf-8")
    urls = re.findall(r'\bpageUrl:\s*"([^"]+)"', source)
    if urls != [EXPECTED_URL]:
        raise ValueError("Keep the printed destination at www.yikat.tech/android")
    return urls[0]


def qr_svg(url: str) -> str:
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    side = len(matrix)
    # Exact square modules. Retain the same four-module quiet zone as the printed card.
    modules = "".join(f"M{x},{y}h1v1h-1z" for y, row in enumerate(matrix)
                      for x, dark in enumerate(row) if dark)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side} {side}" '
            f'role="img" aria-labelledby="title"><title id="title">Yıkat Android indirme sayfası QR kodu</title>'
            f'<rect width="{side}" height="{side}" fill="white"/>'
            f'<path d="{modules}" fill="#042C53"/></svg>\n')


def line(c, text, baseline, font, size, color, *, left=None, right=WIDTH - MARGIN):
    width = c.stringWidth(text, font, size)
    x = (WIDTH - width) / 2 if left is None else left
    if (size < MIN_TEXT or x < MARGIN or x + width > right
            or baseline - 0.3 * size < MARGIN or baseline + size > HEIGHT - MARGIN):
        raise ValueError(f"Text outside the print area: {text}")
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(x, baseline, text)
    return x, x + width


def draw_card(url: str) -> BytesIO:
    stream = BytesIO()
    c = canvas.Canvas(stream, pagesize=A5, invariant=1, pageCompression=1, lang="tr-TR")
    c.setTitle("Yıkat | Google Play’den indir")
    c.setSubject("Android uygulaması için indirme kartı")
    c.setAuthor("Yıkat")
    c.setCreator("Yıkat")
    c.setFillColor(white)
    c.rect(0, 0, WIDTH, HEIGHT, fill=1, stroke=0)
    # ImageReader keys PDF image resources by pixels, independent of checkout path.
    logo = ImageReader(str(care.LOGO))
    image_width, image_height = logo.getSize()
    logo_height = 76 * image_height / image_width
    c.drawImage(logo, MARGIN, HEIGHT - MARGIN - logo_height,
                width=76, height=logo_height, mask="auto")
    c.setFillColor(care.LIGHT)
    c.circle(WIDTH - MARGIN - 79, 484, 79, fill=1, stroke=0)
    c.drawImage(ImageReader(str(SHOES)), WIDTH - MARGIN - 166, 401, width=166, height=166,
                preserveAspectRatio=True, mask="auto")
    line(c, "Ayakkabını", 462, "BricolageBold", 33, care.NAVY, left=MARGIN, right=223)
    line(c, "yıkat.", 420, "BricolageBold", 44, care.BLUE, left=MARGIN, right=223)

    c.setStrokeColor(care.LINE)
    c.setLineWidth(1)
    c.line(MARGIN, 384, WIDTH - MARGIN, 384)
    line(c, "Uygulamayı Google Play’den indir.", 344, "BricolageBold", 20, care.NAVY)
    line(c, "Telefonunun kamerasıyla QR kodu okut.", 317, "Bricolage", MIN_TEXT, care.MUTED)
    care.draw_qr(c, url, (WIDTH - QR_SIZE) / 2, 78, QR_SIZE)

    # Both the QR and the printed fallback address work in a PDF viewer.
    left, right = line(c, url.removeprefix("https://"), 48, "BricolageMedium", 18, care.BLUE)
    c.setStrokeColor(care.BLUE)
    c.line(left, 43, right, 43)
    c.linkURL(url, (left - 5, 34, right + 5, 72), relative=0, thickness=0)
    c.showPage()
    c.save()
    return stream


def build():
    url = page_url()
    care.fonts()
    svg = qr_svg(url)
    pdf = draw_card(url)
    reader = PdfReader(pdf)
    if len(reader.pages) != 1:
        raise ValueError("Android card must be one A5 page")
    page = reader.pages[0]
    if [round(float(v)) for v in page.mediabox[2:]] != [round(WIDTH), round(HEIGHT)]:
        raise ValueError("Android card must be A5")
    text = page.extract_text()
    for value in ["Ayakkabını", "yıkat.", "Uygulamayı Google Play’den indir.",
                  "Telefonunun kamerasıyla QR kodu okut.", "www.yikat.tech/android"]:
        if value not in text:
            raise ValueError(f"Missing Turkish copy: {value}")
    public_copy = text + str(reader.metadata) + svg
    if re.search(r"test|gitsin|katıl|grubu|14 gün|groups\.google\.com|bir ricamız var|ilk sen|isteğe bağlı", public_copy, re.IGNORECASE):
        raise ValueError("Retired invitation found in a public asset")
    links = [str(item.get_object().get("/A", {}).get("/URI", "")) for item in page.get("/Annots", [])]
    if links != [url, url]:
        raise ValueError(f"Both card links must point to {url}: {links}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(pdf.getvalue())
    SVG_OUTPUT.write_text(svg, encoding="utf-8")
    print(json.dumps({"output": str(OUTPUT), "qr_svg": str(SVG_OUTPUT), "qr_target": url,
                      "pages": 1, "format": "A5", "minimum_text_pt": MIN_TEXT, "links": links,
                      "sha256": hashlib.sha256(OUTPUT.read_bytes()).hexdigest(),
                      "svg_sha256": hashlib.sha256(SVG_OUTPUT.read_bytes()).hexdigest()}, indent=2))


if __name__ == "__main__":
    build()
