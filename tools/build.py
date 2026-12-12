#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Kaptai Eco Valley — static site generator.

    python3 tools/build.py

Reads tools/data.py (all text, prices, FAQ) and the photo folders under assets/img/,
and writes index.html, 404.html, stays/*.html, sitemap.xml and robots.txt.
Needs only Python 3. If Pillow (PIL) is installed it also makes web-sized copies of
your photos in assets/img/_opt/ so big originals never slow the site down.
"""
import html as _html
import json
import os
import re
import shutil
import sys
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import data as D                                   # noqa: E402
from data import T, bnum, money, ico, SITE         # noqa: E402

ROOT = HERE.parent
IMG = ROOT / 'assets' / 'img'
OPT = IMG / '_opt'
SEED = Path(os.environ.get('KEV_SEED', HERE / 'seed-photos'))
EXTS = {'.jpg', '.jpeg', '.png', '.webp'}
DOMAIN = SITE['domain']

try:
    from PIL import Image, ImageOps
    PIL = True
except Exception:                                   # Pillow is optional
    PIL = False


# ------------------------------------------------------------------ helpers
def esc(s):
    return _html.escape(str(s), quote=True)


def natkey(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]


def rel(p):
    return p.relative_to(ROOT).as_posix()


def list_imgs(folder):
    if not folder.is_dir():
        return []
    return sorted([p for p in folder.iterdir()
                   if p.is_file() and p.suffix.lower() in EXTS and not p.name.startswith(('.', '_'))],
                  key=lambda p: natkey(p.name))


def dims(path):
    if not PIL:
        return 0, 0
    try:
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im)
            return im.size
    except Exception:
        return 0, 0


_used = set()


def opt(src, kind):
    """Return (path relative to site root, width, height).
    kind 's' = grid size (max 900px wide); 'l' = full view (max 2200px on the long side)."""
    if not PIL:
        w, h = 0, 0
        return rel(src), w, h
    name = src.relative_to(IMG).with_suffix('').as_posix().replace('/', '__')
    out = OPT / f'{name}-{kind}.jpg'
    try:
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            w, h = im.size
            scale = min(1, 900 / w) if kind == 's' else min(1, 2200 / max(w, h))
            nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
            if scale == 1 and src.suffix.lower() in ('.jpg', '.jpeg'):
                return rel(src), nw, nh                 # already web-sized: use it as it is
            if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
                _used.add(out)
                return rel(out), nw, nh
            OPT.mkdir(parents=True, exist_ok=True)
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA')
                bg = Image.new('RGB', im.size, 'white')
                bg.paste(im, mask=im.split()[3])
                im = bg
            else:
                im = im.convert('RGB')
            if scale < 1:
                im = im.resize((nw, nh), Image.LANCZOS)
            im.save(out, 'JPEG', quality=82, optimize=True, progressive=True)
            _used.add(out)
            return rel(out), nw, nh
    except Exception as e:                           # unreadable image: fall back to the original
        print('  ! could not optimise', rel(src), e)
        return rel(src), 0, 0


def wh(w, h):
    return f' width="{w}" height="{h}"' if w and h else ''


# ------------------------------------------------------------------ first-run seeding of placeholder photos
def seed():
    if not SEED.is_dir():
        return

    def cp(key, dest):
        src = SEED / f'{key}.jpg'
        if src.exists() and not dest.exists():
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dest)

    for u in D.UNITS:
        folder = IMG / 'stays' / u['slug']
        if not list_imgs(folder):
            for i, k in enumerate(u['photos'], 1):
                cp(k, folder / f'{i:02d}-{k}.jpg')
    empty = {c: not list_imgs(IMG / 'gallery' / c) for c, _ in D.GAL_CATS}
    for i, (k, c) in enumerate(D.GALLERY, 1):
        if empty.get(c):
            cp(k, IMG / 'gallery' / c / f'{i:02d}-{k}.jpg')
    if not list_imgs(IMG / 'hero'):
        for i, k in enumerate(['camp-milkyway', 'act-lake-boats', 'jum-main', 'tree-couple'], 1):
            cp(k, IMG / 'hero' / f'{i:02d}-{k}.jpg')
    for e in D.EXPERIENCE:
        cp(e[0], IMG / 'experience' / f'{e[0]}.jpg')


# ------------------------------------------------------------------ svg sprite
ICONS = {
    'x': '<path d="M18 6 6 18M6 6l12 12"/>',
    'chev-l': '<path d="m15 18-6-6 6-6"/>',
    'chev-r': '<path d="m9 18 6-6-6-6"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'zoom': '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
    'ext': '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'play': '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'doc': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8M8 9h2"/>',
    'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    'whatsapp': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="M9.5 8.7c-.3.7-.2 1.7.6 2.9s1.9 2.2 3.1 2.6c.8.3 1.6.1 2-.5l.3-.5-1.7-1-.6.6c-.8-.3-1.7-1.2-2.1-2.1l.6-.6-.9-1.7z"/>',
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'pin': '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    'facebook': '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    'youtube': '<path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    'home': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    'tent': '<path d="M3.5 21 14 3M20.5 21 10 3M15.5 21 12 15l-3.5 6M2 21h20"/>',
    'utensils': '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
    'boat': '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.19-3.18a2 2 0 0 0-1.62 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6M12 10v4M12 2v3"/>',
    'waves': '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'id': '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4M5.5 16.5c.6-1 1.4-1.5 2.5-1.5s1.9.5 2.5 1.5"/>',
    'leaf': '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    'ball': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'arrow-r': '<path d="M5 12h14M12 5l7 7-7 7"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    'map': '<path d="M3 6v15l6-3 6 3 6-3V3l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'bed': '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    'wifi': '<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>',
    'plug': '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z"/>',
    'fan': '<path d="M10.83 16.38a6.08 6.08 0 0 1-8.62-7l5.41 1.45a6.08 6.08 0 0 1 7-8.62l-1.45 5.41a6.08 6.08 0 0 1 8.62 7l-5.41-1.45a6.08 6.08 0 0 1-7 8.62z"/><path d="M12 12v.01"/>',
    'bath': '<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.68 3 4 3.68 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M10 5 8 7M2 12h20M7 19l-1 2M18 19l1 2"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    'bus': '<path d="M8 6v6M16 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
    'camera': '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
    'wallet': '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    'mountain': '<path d="m8 3 4 8 5-5 5 15H2z"/>',
}


def sprite():
    syms = ''.join(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in ICONS.items())
    return f'<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>{syms}</defs></svg>'


# ------------------------------------------------------------------ shared page parts
def href(anchor, b):
    return f'#{anchor}' if b == '' else f'{b}index.html#{anchor}'


NAV = [('stays', 'থাকা', 'Stays'), ('packages', 'প্যাকেজ', 'Packages'), ('gallery', 'গ্যালারি', 'Gallery'),
       ('videos', 'ভিডিও', 'Videos'), ('reach', 'যাতায়াত', 'Getting here'), ('faq', 'প্রশ্নোত্তর', 'FAQ')]
DRAWER = [('stays', 'থাকার জায়গা', 'Stays'), ('packages', 'প্যাকেজ', 'Packages'), ('experience', 'অ্যাক্টিভিটি ও খাবার', 'Activities & food'),
          ('gallery', 'গ্যালারি', 'Gallery'), ('reels', 'রিলস', 'Reels'), ('videos', 'ভিডিও', 'Videos'),
          ('reach', 'যাতায়াত', 'Getting here'), ('book', 'বুকিং', 'Booking'), ('faq', 'প্রশ্নোত্তর', 'FAQ'),
          ('team', 'আমাদের টিম', 'Our team'), ('docs', 'ডকুমেন্ট', 'Documents')]

WA_GENERAL = ('আসসালামু আলাইকুম, কাপ্তাই ইকো ভ্যালিতে বুকিং ও তথ্য জানতে চাই।', "Hello! I'd like to know about booking at Kaptai Eco Valley.")


def wa_attrs(bn, en):
    return f'data-wa data-wa-bn="{esc(bn)}" data-wa-en="{esc(en)}"'


def head(b, title, desc, path, jsonld=None):
    og = f'{DOMAIN}/assets/img/og-cover.jpg'
    ld = ''
    for obj in (jsonld or []):
        ld += '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace('</', '<\\/') + '</script>\n'
    return f'''<!doctype html>
<html lang="bn" data-base="{b}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{DOMAIN}/{path}">
<meta name="theme-color" content="#0f2a2c">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kaptai Eco Valley">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{DOMAIN}/{path}">
<meta property="og:image" content="{og}">
<meta property="og:locale" content="bn_BD">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="{b}assets/img/favicon.png">
<link rel="apple-touch-icon" href="{b}assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tiro+Bangla:ital@0;1&display=swap">
<script>document.documentElement.classList.add('js');try{{var l=localStorage.getItem('kev-lang');if(l==='en'||l==='bn')document.documentElement.lang=l}}catch(e){{}}</script>
<link rel="stylesheet" href="{b}assets/css/style.css">
{ld}</head>
'''


def header(b):
    links = ''.join(f'<a href="{href(a, b)}">{T(bn, en)}</a>' for a, bn, en in NAV)
    dl = ''.join(f'<a class="dl" href="{href(a, b)}">{T(bn, en)}</a>' for a, bn, en in DRAWER)
    return f'''<a class="skip" href="#main">{T('মূল অংশে যান', 'Skip to content')}</a>
<header class="site-header">
  <div class="nav">
    <a class="brand" href="{href('top', b) if b else '#top'}" aria-label="Kaptai Eco Valley">
      <img src="{b}assets/img/logo.png" alt="" width="46" height="46">
      <span><b>{T(SITE['name_bn'], SITE['name_en'])}</b><small>{T('লংগদু · রাঙ্গামাটি', 'Langadu · Rangamati')}</small></span>
    </a>
    <nav class="nav-links" aria-label="Main">{links}</nav>
    <div class="lang" role="group" aria-label="Language"><button type="button" data-l="bn" aria-pressed="true">বাংলা</button><button type="button" data-l="en" aria-pressed="false">EN</button></div>
    <a class="btn btn-primary btn-sm" href="{href('book', b)}">{ico('phone')}{T('বুকিং করুন', 'Book a stay')}</a>
    <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false">{ico('menu')}</button>
  </div>
</header>
<div class="drawer" role="dialog" aria-label="Menu">
  <button class="x" type="button" aria-label="Close">{ico('x')}</button>
  {dl}
  <a class="btn btn-primary" data-tel href="#">{ico('phone')}{T('কল করুন', 'Call us')}</a>
  <a class="btn btn-wa" {wa_attrs(*WA_GENERAL)} href="#">{ico('whatsapp')}WhatsApp</a>
</div>
'''


def cta_band(b):
    return f'''<section class="cta-band">
  <div class="container row">
    <h2>{T('কোনো প্রশ্ন আছে? আমরা সাহায্য করতে প্রস্তুত।', 'Any questions? We are happy to help.')}</h2>
    <div class="btns">
      <a class="btn btn-dark" data-tel href="#">{ico('phone')}{T('কল করুন', 'Call us')}</a>
      <a class="btn btn-line" {wa_attrs(*WA_GENERAL)} href="#">{ico('whatsapp')}WhatsApp</a>
    </div>
  </div>
</section>
'''


def footer(b):
    stays = ''.join(f'<li><a href="{b}stays/{u["slug"]}.html">{T(*u["name"])}</a></li>' for u in D.UNITS)
    explore = ''.join(f'<li><a href="{href(a, b)}">{T(bn, en)}</a></li>' for a, bn, en in DRAWER)
    return f'''<footer class="site-footer">
  <div class="container">
    <div class="foot-grid">
      <div>
        <div class="foot-brand"><img src="{b}assets/img/logo.png" alt="" width="60" height="60"><b>{T(SITE['name_bn'], SITE['name_en'])}</b></div>
        <p>{T('কাপ্তাই লেকের তীরে, লংগদু, রাঙ্গামাটিতে ১০০% সোলারে চলা ইকো রিসোর্ট।', 'A 100% solar-powered eco resort on the shore of Kaptai Lake, Langadu, Rangamati.')}</p>
        <div class="socials">
          <a data-fb href="#" hidden target="_blank" rel="noopener" aria-label="Facebook">{ico('facebook')}</a>
          <a data-yt href="#" hidden target="_blank" rel="noopener" aria-label="YouTube">{ico('youtube')}</a>
          <a data-wa {wa_attrs(*WA_GENERAL)} href="#" target="_blank" rel="noopener" aria-label="WhatsApp">{ico('whatsapp')}</a>
        </div>
      </div>
      <div><h4>{T('এক্সপ্লোর', 'Explore')}</h4><ul>{explore}</ul></div>
      <div><h4>{T('থাকার জায়গা', 'Stays')}</h4><ul>{stays}</ul></div>
      <div>
        <h4>{T('যোগাযোগ', 'Contact')}</h4>
        <ul>
          <li>{ico('phone')}<a data-tel href="#"><span data-phone></span></a></li>
          <li>{ico('whatsapp')}<a {wa_attrs(*WA_GENERAL)} href="#" target="_blank" rel="noopener">WhatsApp</a></li>
          <li>{ico('mail')}<a data-mail href="#"><span data-email></span></a></li>
          <li>{ico('pin')}<span>{T(SITE['address_bn'], SITE['address_en'])}</span></li>
          <li>{ico('clock')}<span>{T('ফোন লাইন: সকাল ১০টা – রাত ১০টা', 'Phone line: 10 AM – 10 PM')}</span></li>
          <li>{ico('map')}<a data-map href="#" hidden target="_blank" rel="noopener">{T('গুগল ম্যাপে দেখুন', 'View on Google Maps')}</a></li>
        </ul>
      </div>
    </div>
    <div class="legal">
      <span>© <span data-year></span> {T(SITE['name_bn'], SITE['name_en'])}. {T('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}</span>
      <span>{T('অনলাইন বুকিং নেই — ফোন বা হোয়াটসঅ্যাপে নিশ্চিত করা হয়।', 'No online booking — confirmed by phone or WhatsApp.')}</span>
    </div>
  </div>
</footer>
<div class="fab">
  <a class="wa" {wa_attrs(*WA_GENERAL)} href="#" target="_blank" rel="noopener" aria-label="WhatsApp">{ico('whatsapp')}</a>
  <a class="tel" data-tel href="#" aria-label="Call">{ico('phone')}</a>
</div>
'''


def scripts(b):
    return f'<script src="{b}assets/js/config.js" defer></script>\n<script src="{b}assets/js/main.js" defer></script>\n</body>\n</html>\n'


def section_head(eyebrow, title, lead=None, center=False):
    ld = f'<p class="lead">{lead}</p>' if lead else ''
    return f'<div class="section-head{" center" if center else ""}"><span class="eyebrow">{eyebrow}</span><h2 class="title">{title}</h2>{ld}</div>'


# ------------------------------------------------------------------ stays
def stay_photos(u):
    out = []
    for p in list_imgs(IMG / 'stays' / u['slug']):
        s = opt(p, 's')
        l = opt(p, 'l')
        out.append(dict(s=s, l=l, orig=rel(p)))
    return out


def stay_type(u):
    return D.TYPES[u['type']]


def wash_short(t):
    return T('অ্যাটাস্ট ওয়াশরুম', 'Attached washroom') if t['attached'] else T('কমন ওয়াশরুম', 'Shared washroom')


def price_tag(u):
    t = stay_type(u)
    p = t['price']
    pre = T('থেকে ', 'from ') if p.get('prefix') else ''
    return f'<span class="price-tag">{pre}{money(p["amt"])}<small>{T(*p["unit"])}</small></span>'


def stay_card(u, photos, b, fitem=True):
    t = stay_type(u)
    cap = u.get('cap') or t['cap']
    cover = photos[0]['s'] if photos else None
    img = f'<img src="{b}{cover[0]}"{wh(cover[1], cover[2])} alt="{esc(u["name"][1])}" loading="lazy" decoding="async">' if cover else ''
    fi = f' data-fitem="stays" data-cat="{t["cat"]}"' if fitem else ''
    return f'''<a class="stay-card reveal"{fi} href="{b}stays/{u['slug']}.html">
  <div class="ph">{img}<span class="badge">{ico(t['icon'])}{T(*t['badge'])}</span>{price_tag(u)}</div>
  <div class="body">
    <h3>{T(*u['name'])}</h3>
    <p class="tag">{T(*t['tagline'])}</p>
    <div class="meta"><span>{ico('users')}{T(*cap)}</span><span>{ico('bath')}{wash_short(t)}</span></div>
    <span class="go">{T('ছবি ও বিস্তারিত দেখুন', 'Photos & details')}{ico('arrow-r')}</span>
  </div>
</a>'''


def poster_for(u):
    return {'tree': 'tree-house', 'premium': 'premium-cottage', 'cottage': 'exclusive-cottage', 'twin': 'exclusive-cottage',
            'jumghor': 'jumghor', 'tent': 'camping'}[u['type']]


def poster_info(slug):
    for p in D.POSTERS:
        if p[0] == slug:
            return p
    return None


def stay_page(u, all_photos):
    t = stay_type(u)
    b = '../'
    name_bn, name_en = u['name']
    photos = all_photos[u['slug']]
    cap = u.get('cap') or t['cap']
    rows = u.get('rows') or t['rows']
    price = t['price']

    # hero
    hero_img = ''
    if photos:
        h = photos[0]['l']
        hero_img = f'<img src="{b}{h[0]}"{wh(h[1], h[2])} alt="" fetchpriority="high">'
    pills = (f'<span class="pill">{ico("users")}{T(*cap)}</span>'
             f'<span class="pill">{ico("wallet")}{money(price["amt"])} {T(*price["unit"])}</span>'
             f'<span class="pill">{ico("utensils")}{T("খাবার অন্তর্ভুক্ত", "Meals included")}</span>'
             f'<span class="pill">{ico("boat")}{T("বোট পিক-আপ/ড্রপ অন্তর্ভুক্ত", "Boat pick-up/drop included")}</span>')
    hero = f'''<section class="stay-hero" id="top">
  {hero_img}
  <div class="hero-inner">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="{b}index.html">{T('হোম', 'Home')}</a><span>/</span><a href="{b}index.html#stays">{T('থাকার জায়গা', 'Stays')}</a><span>/</span><span>{T(name_bn, name_en)}</span></nav>
    <h1>{T(name_bn, name_en)}</h1>
    <p class="tagline">{T(*t['tagline'])}</p>
    <div class="pill-row">{pills}</div>
  </div>
</section>'''

    # photo grid
    n = len(photos)
    vis = n if n <= 4 else 1 + 4 * ((n - 1) // 4)
    tiles = ''
    for i, ph in enumerate(photos):
        extra = ' extra' if i >= vis else ''
        more = ''
        if i == vis - 1 and n > vis:
            more = f'<span class="more"><span>+{n - vis + 1}<br>{T("ছবি", "photos")}</span></span>'
        ph_s = ph['s']
        tiles += (f'<button class="g{extra}" type="button" data-lb-group="stay" data-src="{b}{ph["l"][0]}" data-full="{b}{ph["orig"]}" '
                  f'data-cap-bn="{esc(name_bn)}" data-cap-en="{esc(name_en)}" aria-label="{esc(name_en)} photo {i + 1}">'
                  f'<img src="{b}{ph_s[0]}"{wh(ph_s[1], ph_s[2])} alt="{esc(name_en)} — photo {i + 1}" loading="{"eager" if i < 3 else "lazy"}" decoding="async">{more}</button>')
    if not tiles:
        tiles = f'<div class="soon" style="grid-column:1/-1">{ico("camera")}<span>{T("ছবি শীঘ্রই আসছে", "Photos coming soon")}</span></div>'
    gallery = f'<div class="g-grid">{tiles}</div><p class="hint" style="margin-top:.8rem">{ico("zoom")}{T("ছবিতে ক্লিক করে বড় করে দেখুন", "Tap a photo to view it full size")}</p>'

    # about
    about = f'''<div class="block"><h2>{T('এই থাকার জায়গা সম্পর্কে', 'About this stay')}</h2>
{''.join(f'<p>{T(bn, en)}</p>' for bn, en in zip(*t['desc']))}
</div>'''

    # quick facts
    def fact(icon, lb, val):
        return f'<div class="factbox"><span class="ic">{ico(icon)}</span><div><small>{T(*lb)}</small><b>{T(*val)}</b></div></div>'
    facts = [fact('users', ('ধারণক্ষমতা', 'Capacity'), cap),
             fact('bath', ('ওয়াশরুম', 'Washroom'), t['wash'])]
    if t.get('power'):
        facts.append(fact('fan', ('ফ্যান', 'Fans'), t['power']))
    facts += [fact('wifi', ('ওয়াইফাই', 'Wi-Fi'), t['wifi']),
              fact('plug', ('মোবাইল চার্জ', 'Charging'), t['charge']),
              fact('clock', ('চেক-ইন / চেক-আউট', 'Check-in / out'), ('সকাল ১১:০০ / সকাল ১০:০০', '11:00 AM / 10:00 AM'))]
    facts_html = f'<div class="block"><h2>{T("এক নজরে", "At a glance")}</h2><div class="facts">{"".join(facts)}</div></div>'

    # prices
    trs = ''
    for guests, total, per, hl in rows:
        small = f'<small>{T(*per)}</small>' if per else ''
        trs += f'<tr{" class=hl" if hl else ""}><th scope="row">{T(*guests)}</th><td>{money(total)}{small}</td></tr>'
    price_html = f'''<div class="block"><h2>{T('মূল্য', 'Pricing')}</h2>
<table class="ptable"><tbody>{trs}</tbody></table>
<p class="hint" style="margin-top:.8rem">{ico('info')}{T('এক রাতের প্যাকেজ মূল্য — খাবার ও কাট্টলী বাজার থেকে বোট পিক-আপ/ড্রপসহ। অন্য সদস্যসংখ্যার জন্য আমাদের জানান।', 'Package price for one night — meals and boat pick-up/drop from Kattoli Bazar included. For other group sizes, just ask us.')}</p></div>'''

    # included / good to know
    inc = D.COMMON_INCLUDES + t.get('extra_inc', [])
    know = D.COMMON_KNOW + t.get('extra_know', []) + u.get('extra_know', [])
    ticks = lambda lst: ''.join(f'<li>{ico(i)}<span>{T(*tx)}</span></li>' for i, tx in lst)  # noqa: E731
    incl_html = f'''<div class="block"><div class="two-col">
<div class="panel"><h3>{T('প্যাকেজে যা আছে', 'Included')}</h3><ul class="ticks">{ticks(inc)}</ul></div>
<div class="panel"><h3>{T('জেনে রাখুন', 'Good to know')}</h3><ul class="ticks">{ticks(know)}</ul></div>
</div></div>'''

    # package card poster
    pslug = poster_for(u)
    pinfo = poster_info(pslug)
    pth = IMG / 'packages' / f'{pslug}-thumb.jpg'
    pfull = IMG / 'packages' / f'{pslug}.jpg'
    pw, ph_ = dims(pth)
    poster_html = ''
    if pinfo and pth.exists():
        poster_html = f'''<div class="block"><h2>{T('প্যাকেজ কার্ড', 'Package card')}</h2>
<div style="max-width:300px"><button class="poster" type="button" data-lb-group="card" data-src="{b}{rel(pfull)}" data-cap-bn="{esc(pinfo[1])}" data-cap-en="{esc(pinfo[2])}">
<img src="{b}{rel(pth)}"{wh(pw, ph_)} alt="{esc(pinfo[2])} package card" loading="lazy" decoding="async">
<span class="cap"><span>{T(pinfo[1], pinfo[2])}</span>{ico('zoom')}</span></button></div>
<p class="hint" style="margin-top:.8rem">{ico('zoom')}{T('কার্ডে ক্লিক করে বড় করে পড়ুন', 'Tap the card to read it full size')}</p></div>'''

    # aside
    wa_bn = f'আসসালামু আলাইকুম, আমি "{name_bn}" বুক করতে চাই।\nতারিখ: \nকতজন: '
    wa_en = f'Hello! I\'d like to book "{name_en}".\nDates: \nGuests: '
    aside = f'''<aside class="stay-aside"><div class="book-card">
  <div class="from">{T('প্যাকেজ মূল্য', 'Package price')}</div>
  <div class="amt">{money(price['amt'])}<small>{T(*price['unit'])}</small></div>
  <span class="status" data-status></span>
  <div class="btns">
    <a class="btn btn-primary btn-block" data-tel href="#">{ico('phone')}{T('কল করে বুক করুন', 'Call to book')}</a>
    <a class="btn btn-wa btn-block" {wa_attrs(wa_bn, wa_en)} href="#" target="_blank" rel="noopener">{ico('whatsapp')}{T('হোয়াটসঅ্যাপে মেসেজ', 'Message on WhatsApp')}</a>
    <a class="btn btn-ghost btn-block" href="{b}index.html#book">{T('বুকিং কীভাবে হয়?', 'How booking works')}</a>
  </div>
  <ul>
    <li>{ico('check')}<span>{T('৫০% অ্যাডভান্সে বুকিং নিশ্চিত (ফেরতযোগ্য নয়)', '50% advance confirms the booking (non-refundable)')}</span></li>
    <li>{ico('check')}<span>{T('৩ বেলা খাবার + নাস্তা অন্তর্ভুক্ত', '3 meals + snack included')}</span></li>
    <li>{ico('check')}<span>{T('অনলাইন বুকিং নেই — আমরা নিজে কনফার্ম করি', 'No online booking — we confirm personally')}</span></li>
  </ul>
</div></aside>'''

    main = f'''<main id="main">
{hero}
<div class="container stay-layout">
  <div>
    {gallery}
    {about}
    {facts_html}
    {price_html}
    {incl_html}
    {poster_html}
  </div>
  {aside}
</div>
'''
    # related
    others = [x for x in D.UNITS if x['slug'] != u['slug']]
    others.sort(key=lambda x: (stay_type(x)['cat'] != t['cat'], D.UNITS.index(x)))
    cards = ''.join(stay_card(x, all_photos[x['slug']], b, fitem=False) for x in others[:3])
    related = f'''<section class="related"><div class="container">
{section_head(T('আরও দেখুন', 'More to explore'), T('অন্যান্য থাকার জায়গা', 'Other stays'))}
<div class="stay-grid">{cards}</div>
<p style="margin-top:1.6rem"><a class="link-arrow" href="{b}index.html#stays">{T('সব থাকার জায়গা দেখুন', 'See all stays')}{ico('arrow-r')}</a></p>
</div></section>
</main>
'''
    title = f'{name_en} | {name_bn} — Kaptai Eco Valley'
    desc = (f'{name_en} at Kaptai Eco Valley, Langadu, Rangamati: photos, facilities and prices (from ৳{price["amt"]:,}). '
            f'{name_bn} — কাপ্তাই ইকো ভ্যালি, লংগদু, রাঙ্গামাটি। ছবি, সুবিধা ও মূল্য।')
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Kaptai Eco Valley", "item": DOMAIN + '/'},
        {"@type": "ListItem", "position": 2, "name": "Stays", "item": DOMAIN + '/#stays'},
        {"@type": "ListItem", "position": 3, "name": name_en, "item": f'{DOMAIN}/stays/{u["slug"]}.html'}]}
    return (head(b, title, desc, f'stays/{u["slug"]}.html', [crumbs]) + '<body>\n' + sprite() + header(b) + main + related
            + cta_band(b) + footer(b) + scripts(b))


# ------------------------------------------------------------------ home page sections
def hero_section(b=''):
    slides = list_imgs(IMG / 'hero')
    if not slides:
        slides = list_imgs(IMG / 'gallery' / 'lake')[:4]
    n = max(1, len(slides))
    imgs = ''
    for i, p in enumerate(slides):
        l = opt(p, 'l')
        style = f' style="animation-duration:{n * 7}s;animation-delay:{i * 7}s"'
        attrs = ' fetchpriority="high"' if i == 0 else ' loading="lazy"'
        imgs += f'<img class="hero-slide" src="{b}{l[0]}"{wh(l[1], l[2])} alt=""{style}{attrs} decoding="async">'
    facts = [('sun', ('১০০% সোলার', '100% solar'), ('গ্রিড বিদ্যুৎ ছাড়া, প্রকৃতিবান্ধব', 'Off-grid and eco-friendly')),
             ('boat', ('বোট পিক-আপ', 'Boat pick-up'), ('কাট্টলী বাজার থেকে, প্যাকেজেই', 'From Kattoli Bazar, included')),
             ('utensils', ('৩ বেলা খাবার', '3 meals a day'), ('সাথে সন্ধ্যার নাস্তা', 'plus an evening snack')),
             ('waves', ('লেক, হ্যামক, ক্যাম্পফায়ার', 'Lake, hammocks, campfire'), ('অ্যাক্টিভিটি ও ফান', 'activities and fun'))]
    fx = ''.join(f'<div class="fact-glass">{ico(i)}<div><b>{T(*a)}</b>{T(*c)}</div></div>' for i, a, c in facts)
    return f'''<section class="hero" id="top">
  <div class="hero-media">{imgs}</div>
  <div class="hero-inner">
    <span class="status" data-status></span>
    <h1 style="margin-top:1.1rem">{T('লেকের নীল জল, পাহাড়ের নীরবতা — <em>কাপ্তাই ইকো ভ্যালি</em>', 'Blue lake, quiet hills — <em>Kaptai Eco Valley</em>')}</h1>
    <p class="sub">{T('রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট। ট্রি হাউজ, কটেজ, জুমঘর বা টেন্ট — থাকুন প্রকৃতির ঠিক মাঝখানে।', 'A 100% solar-powered eco resort on the shore of Kaptai Lake in Langadu, Rangamati. Tree houses, cottages, jumghors or tents — stay right inside nature.')}</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#stays">{T('থাকার জায়গা দেখুন', 'Explore stays')}{ico('arrow-r')}</a>
      <a class="btn btn-wa" {wa_attrs(*WA_GENERAL)} href="#" target="_blank" rel="noopener">{ico('whatsapp')}{T('হোয়াটসঅ্যাপ', 'WhatsApp')}</a>
      <button class="btn btn-ghost" type="button" data-hero-watch hidden>{ico('play')}{T('ভিডিও দেখুন', 'Watch the film')}</button>
    </div>
    <div class="hero-facts">{fx}</div>
  </div>
  <div class="wave"><svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0,64 C240,120 480,0 720,48 C960,96 1200,110 1440,40 L1440,120 L0,120 Z"/></svg></div>
</section>'''


def stays_section(all_photos, b=''):
    chips = ''.join(f'<button class="chip" type="button" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{T(*lb)}</button>' for k, lb in D.FILTERS)
    cards = ''.join(stay_card(u, all_photos[u['slug']], b) for u in D.UNITS)
    notes = [('utensils', ('৩ বেলা খাবার + সন্ধ্যার নাস্তা অন্তর্ভুক্ত', '3 meals + evening snack included')),
             ('boat', ('কাট্টলী বাজার থেকে বোট পিক-আপ/ড্রপ অন্তর্ভুক্ত', 'Boat pick-up/drop from Kattoli Bazar included')),
             ('sun', ('১০০% সোলার পাওয়ার', '100% solar power'))]
    nb = ''.join(f'<span>{ico(i)}{T(*tx)}</span>' for i, tx in notes)
    return f'''<section class="section" id="stays">
  <div class="container">
    {section_head(T('থাকার জায়গা', 'Where you will stay'), T('প্রকৃতির মাঝে আপনার ঠিকানা বেছে নিন', 'Choose your spot in nature'),
                  T('ট্রি হাউজ, কটেজ, জুমঘর অথবা টেন্ট — যেকোনো কার্ডে ক্লিক করলে ছবি, সুবিধা ও মূল্যসহ আলাদা পেজ খুলবে।', 'Tree houses, cottages, jumghors or tents — open any card for its own page with photos, facilities and prices.'))}
    <div data-fgroup="stays"><div class="chips" role="group" aria-label="Filter">{chips}</div></div>
    <div class="stay-grid">{cards}</div>
    <div class="note-bar">{nb}</div>
  </div>
</section>'''


def packages_section(b=''):
    items = ''
    for slug, bn, en, hbn, hen in D.POSTERS:
        full = IMG / 'packages' / f'{slug}.jpg'
        th = IMG / 'packages' / f'{slug}-thumb.jpg'
        if not full.exists():
            continue
        w, h = dims(th)
        items += (f'<div><button class="poster" type="button" data-lb-group="posters" data-src="{b}{rel(full)}" '
                  f'data-cap-bn="{esc(hbn)}" data-cap-en="{esc(hen)}" aria-label="{esc(en)}">'
                  f'<img src="{b}{rel(th)}"{wh(w, h)} alt="{esc(hen)}" loading="lazy" decoding="async">'
                  f'<span class="cap"><span>{T(bn, en)}</span>{ico("zoom")}</span></button></div>')
    return f'''<section class="section section--mist" id="packages">
  <div class="container">
    {section_head(T('প্যাকেজ', 'Packages'), T('আমাদের প্যাকেজ কার্ড', 'Our package cards'),
                  T('প্যাকেজ কার্ডগুলো যেমন আছে তেমনই দেখুন। যেকোনো কার্ডে ক্লিক করলে বড় করে খুলবে — জুম করে সব লেখা পরিষ্কার পড়তে পারবেন।', 'See the cards exactly as we publish them. Tap a card to open it full-screen, then zoom in to read every detail.'))}
    <div class="rail-wrap" data-rail>
      <div class="rail" tabindex="0" aria-label="{esc('Package cards')}">{items}</div>
      <div class="rail-ctrl"><span class="hint" style="margin-right:auto">{ico('zoom')}{T('কার্ডে ক্লিক করে বড় করুন', 'Tap a card to enlarge')}</span>
        <button class="round" type="button" data-prev aria-label="Previous">{ico('chev-l')}</button>
        <button class="round" type="button" data-next aria-label="Next">{ico('chev-r')}</button></div>
    </div>
  </div>
</section>'''


def experience_section(b=''):
    cards = ''
    for key, icon, tbn, ten, xbn, xen in D.EXPERIENCE:
        p = IMG / 'experience' / f'{key}.jpg'
        im = ''
        if p.exists():
            s = opt(p, 's')
            im = f'<div class="ph"><img src="{b}{s[0]}"{wh(s[1], s[2])} alt="{esc(ten)}" loading="lazy" decoding="async"></div>'
        cards += f'<div class="exp reveal">{im}<div class="tx"><h3>{ico(icon)}{T(tbn, ten)}</h3><p>{T(xbn, xen)}</p></div></div>'
    strip = [('sun', ('১০০% সোলার পাওয়ার', '100% solar power')), ('wifi', ('স্টারলিংক ওয়াইফাই', 'Starlink Wi-Fi')),
             ('shield', ('লাইফ জ্যাকেট ও লাইফ বয়া', 'Life jackets & buoys')), ('boat', ('বোট পিক-আপ/ড্রপ', 'Boat pick-up/drop')),
             ('bath', ('পর্যাপ্ত কমন ওয়াশরুম', 'Plenty of shared washrooms'))]
    st = ''.join(f'<span>{ico(i)}{T(*tx)}</span>' for i, tx in strip)
    meals = ''.join(f'<div class="meal reveal"><span class="time">{ico("clock")}{T(tb, te)}</span><h3>{T(mb, me)}</h3><p>{T(xb, xe)}</p></div>'
                    for _, mb, me, tb, te, xb, xe in D.MEALS)
    food = IMG / 'packages' / 'food-chart.jpg'
    food_btn = ''
    if food.exists():
        food_btn = (f'<p style="margin-top:1.4rem"><button class="btn btn-primary" type="button" data-lb-group="food" data-src="{b}{rel(food)}" '
                    f'data-cap-bn="ফুড চার্ট" data-cap-en="Food chart">{ico("utensils")}{T("ফুড চার্ট বড় করে দেখুন", "View the full food chart")}</button></p>')
    return f'''<section class="section section--dark" id="experience">
  <div class="container">
    {section_head(T('রিসোর্টে', 'On the property'), T('প্যাকেজেই আনলিমিটেড অ্যাক্টিভিটি ও ফান', 'Unlimited activities and fun, included'),
                  T('লেক, পাহাড় আর খোলা আকাশের নিচে সময় কাটানোর জন্য যা যা দরকার — সব এক জায়গায়।', 'Everything you need to spend your time under open skies, between lake and hills.'))}
    <div class="exp-grid">{cards}</div>
    <div class="eco-strip">{st}</div>
    <h2 class="sub-h">{T('খাবার — প্রতিটি প্যাকেজে অন্তর্ভুক্ত', 'Food — included in every package')}</h2>
    <p class="lead" style="margin-top:.4rem">{T('সব প্যাকেজে একই মিল প্ল্যান। আসার দিন দুপুরের খাবার দিয়ে শুরু।', 'The same meal plan in every package, starting with lunch on the day you arrive.')}</p>
    <div class="meals">{meals}</div>
    {food_btn}
  </div>
</section>'''


def gallery_section(b=''):
    items = []
    for c, _ in D.GAL_CATS:
        for p in list_imgs(IMG / 'gallery' / c):
            items.append((c, p))
    for p in list_imgs(IMG / 'gallery'):
        items.append(('more', p))
    items.sort(key=lambda t: natkey(t[1].name))
    figs = ''
    for c, p in items:
        key = re.sub(r'^\d+[-_ ]*', '', p.stem)
        cap = D.CAPTIONS.get(key)
        s, l = opt(p, 's'), opt(p, 'l')
        cbn, cen = (cap if cap else ('', ''))
        figcap = f'<figcaption>{T(*cap)}</figcaption>' if cap else ''
        alt = cap[1] if cap else 'Kaptai Eco Valley'
        figs += (f'<figure data-fitem="gallery" data-cat="{c}"><button type="button" data-lb-group="gallery" data-src="{b}{l[0]}" data-full="{b}{rel(p)}" '
                 f'data-cap-bn="{esc(cbn)}" data-cap-en="{esc(cen)}" aria-label="{esc(alt)}">'
                 f'<img src="{b}{s[0]}"{wh(s[1], s[2])} alt="{esc(alt)}" loading="lazy" decoding="async"></button>{figcap}</figure>')
    chips = f'<button class="chip" type="button" data-f="all" aria-pressed="true">{T("সব", "All")}</button>' + ''.join(
        f'<button class="chip" type="button" data-f="{k}" aria-pressed="false">{T(*lb)}</button>' for k, lb in D.GAL_CATS)
    return f'''<section class="section" id="gallery">
  <div class="container">
    {section_head(T('গ্যালারি', 'Gallery'), T('ছবিতে কাপ্তাই ইকো ভ্যালি', 'Kaptai Eco Valley in pictures'),
                  T('লেক, পাহাড়, থাকার জায়গা আর আড্ডার মুহূর্ত — যেকোনো ছবিতে ক্লিক করে বড় করে দেখুন।', 'Lake, hills, stays and moments of adda — tap any photo to see it larger.'))}
    <div data-fgroup="gallery"><div class="chips" role="group" aria-label="Filter">{chips}</div></div>
    <div class="masonry">{figs}</div>
  </div>
</section>'''


def reels_section():
    return f'''<section class="section section--dark" id="reels">
  <div class="container">
    {section_head(T('রিলস', 'Reels'), T('ছোট ছোট মুহূর্ত, রিলে', 'Little moments, in reels'),
                  T('রিলে ক্লিক করলে এখানেই চলবে।', 'Tap a reel to watch it right here.'))}
    <div class="rail-wrap" data-rail>
      <div class="rail reel-rail" id="reels-rail" tabindex="0" aria-label="Reels"></div>
      <div class="rail-ctrl">
        <button class="round" type="button" data-prev aria-label="Previous">{ico('chev-l')}</button>
        <button class="round" type="button" data-next aria-label="Next">{ico('chev-r')}</button>
      </div>
    </div>
  </div>
</section>'''


def videos_section():
    return f'''<section class="section" id="videos">
  <div class="container">
    {section_head(T('ভিডিও', 'Videos'), T('ভিডিওতে রিসোর্ট ঘুরে দেখুন', 'Take a video tour'),
                  T('কাপ্তাই ইকো ভ্যালির ভিডিও — ক্লিক করলে এখানেই চলবে।', 'Videos of Kaptai Eco Valley — tap to play right here.'))}
    <div class="vid-grid" id="video-grid"></div>
    <div class="yt-follow"><a class="btn btn-line" data-yt href="#" hidden target="_blank" rel="noopener">{ico('youtube')}{T('YouTube-এ আরও দেখুন', 'More on YouTube')}</a></div>
  </div>
</section>'''


def reach_section(b=''):
    route = IMG / 'packages' / 'route.jpg'
    poster = ''
    if route.exists():
        poster = (f'<button class="route-poster" type="button" data-lb-group="route" data-src="{b}{rel(route)}" data-cap-bn="যাতায়াত রুট" data-cap-en="Route map">'
                  f'<img src="{b}{rel(route)}" alt="Route map: Dhaka, Chattogram, Rangamati and Kattoli Bazar to Kaptai Eco Valley" loading="lazy" decoding="async">'
                  f'<span class="zoomtag">{ico("zoom")}{T("বড় করুন", "Enlarge")}</span></button>')
    launches = ''.join(f'<span{" class=rec" if rec else ""}>{T(bn, en)}</span>' for bn, en, rec in
                       [('সকাল ৭টা', '7 AM', True), ('সকাল ১০টা', '10 AM', True), ('দুপুর ১২টা', '12 noon', False), ('দুপুর ২টা', '2 PM', False)])
    return f'''<section class="section section--mist" id="reach">
  <div class="container">
    {section_head(T('যাতায়াত', 'Getting here'), T('কীভাবে আসবেন?', 'How to get here'),
                  T('ঢাকা বা চট্টগ্রাম থেকে রাঙ্গামাটি হয়ে লঞ্চে কাট্টলী বাজার, সেখান থেকে আমাদের বোটে রিসোর্ট। ম্যাপে ক্লিক করে বড় করে দেখুন।', 'From Dhaka or Chattogram go to Rangamati, take the launch to Kattoli Bazar, then our boat to the resort. Tap the map to enlarge it.'))}
    <div class="reach">
      <div>{poster}</div>
      <div>
        <div class="route-card">
          <h3>{ico('boat')}{T('রুট ১ — রাঙ্গামাটি হয়ে', 'Route 1 — via Rangamati')}<span class="tagp">{T('সবচেয়ে পরিচিত', 'Most common')}</span></h3>
          <ol class="steps">
            <li><b>{T('রাঙ্গামাটি পৌঁছান', 'Reach Rangamati')}</b><span class="d">{T('ঢাকা অথবা চট্টগ্রাম থেকে প্রথমে রাঙ্গামাটি আসতে হবে।', 'From Dhaka or Chattogram, first travel to Rangamati.')}</span></li>
            <li><b>{T('রিজার্ভ বাজার থেকে লঞ্চে কাট্টলী বাজার', 'Launch from Reserve Bazar to Kattoli Bazar')}</b><span class="d">{T('জনপ্রতি ১৫০–২৫০ টাকা। শুভলং চেকপোস্ট থেকে আরও প্রায় ১.৫ ঘণ্টা; পুরো যাত্রা ২.৩০–৩ ঘণ্টা — দুই ধারে পাহাড় আর ঝরনা দেখতে দেখতে।', '৳150–250 per person. About 1.5 more hours after the Shuvalong checkpost; the whole ride takes 2.5–3 hours, with hills and waterfalls on both sides.')}</span>
              <div class="launches">{launches}</div>
              <span class="d">{T('আমরা সকাল ৭টা বা ১০টার লঞ্চ ধরার পরামর্শ দিই। লোকাল স্পিডবোট সার্ভিসও আছে: ৭৫০ টাকা (প্রায় ৪৫ মিনিট)।', 'We suggest the 7 AM or 10 AM launch. A local speedboat service is also available: ৳750 (about 45 minutes).')}</span></li>
            <li><b>{T('লঞ্চে উঠে আমাদের জানান', 'Tell us once you board')}</b><span class="d">{T('ফোন বা হোয়াটসঅ্যাপে জানালে কাট্টলী বাজারে আপনাদের জন্য আগে থেকেই বোট রাখব।', 'Call or message us and we will have the boat ready for you at Kattoli Bazar.')}</span></li>
            <li><b>{T('কাট্টলী বাজার থেকে রিসোর্ট', 'Kattoli Bazar to the resort')}</b><span class="d">{T('আমাদের বোটে ২০–২৫ মিনিট। পিক-আপ ও ড্রপ প্যাকেজের মধ্যেই।', 'About 20–25 minutes on our boat. Pick-up and drop are part of the package.')}</span></li>
          </ol>
        </div>
        <div class="route-card">
          <h3>{ico('bus')}{T('রুট ২ — ঢাকা থেকে সরাসরি', 'Route 2 — straight from Dhaka')}</h3>
          <ol class="steps">
            <li><b>{T('ঢাকা থেকে লংগদু (বাটিপাড়া)', 'Dhaka to Langadu (Batipara)')}</b><span class="d">{T('শান্তি পরিবহনে সরাসরি।', 'Direct by Shanti Paribahan.')}</span></li>
            <li><b>{T('নদীপথে রিজার্ভ বোটে রিসোর্ট', 'Reserved boat to the resort')}</b><span class="d">{T('প্রায় ৪৫ মিনিটের পথ। বোট ভাড়া ২,০০০–২,৫০০ টাকা।', 'About 45 minutes. Boat fare is roughly ৳2,000–2,500.')}</span></li>
          </ol>
        </div>
        <div class="callout">{ico('info')}<span>{T('রাঙ্গামাটি থেকে আসার সময় রিসোর্টের নির্দেশনার বাইরে বিকল্প রুট ব্যবহার করবেন না। যাত্রার আগে বা যাত্রাপথে কিছু জানার থাকলে কল করুন: ', 'When coming from Rangamati, please do not use any route other than the one we direct you to. If you need anything before or during the journey, call: ')}<b data-phone></b></span></div>
      </div>
    </div>
  </div>
</section>'''


def book_section():
    steps = [('phone', ('কল বা হোয়াটসঅ্যাপ করুন', 'Call or WhatsApp us'), ('তারিখ, কতজন এবং কোন থাকার জায়গা চান — জানান।', 'Tell us your dates, number of guests and the stay you prefer.')),
             ('calendar', ('আমরা তারিখ ও মোট খরচ নিশ্চিত করব', 'We confirm availability and the total'), ('আপনার দলের সাইজ অনুযায়ী ঠিকঠাক জায়গা ও মূল্য জানাব।', 'We match the right stay and price to your group.')),
             ('wallet', ('৫০% অ্যাডভান্স পাঠান', 'Send the 50% advance'), ('বিকাশ বা ব্যাংক ট্রান্সফার — বিস্তারিত নিচের প্রশ্নোত্তরে। স্ক্রিনশট আমাদের হোয়াটসঅ্যাপে দিন।', 'bKash or bank transfer — details in the FAQ below. Send us the screenshot on WhatsApp.')),
             ('doc', ('বুকিং ফর্ম পূরণ করুন', 'Fill in the booking form'), ('নাম, মোবাইল ও সদস্যসংখ্যা — তারপর আমরা লিখিত কনফার্মেশন পাঠাব।', 'Name, mobile and head-count — then we send a written confirmation.'))]
    sl = ''.join(f'<li><b>{T(*t)}</b><span class="d">{T(*d)}</span></li>' for _, t, d in steps)
    rules = [('check', ('৫০% অ্যাডভান্সে বুকিং নিশ্চিত; অ্যাডভান্স ফেরতযোগ্য নয়; বাকি টাকা রিসোর্টে পৌঁছে।', '50% advance confirms the booking; it is non-refundable; the balance is paid on arrival.')),
             ('clock', ('চেক-ইন সকাল ১১:০০, চেক-আউট পরদিন সকাল ১০:০০।', 'Check-in 11:00 AM, check-out 10:00 AM the next day.')),
             ('id', ('জাতীয় পরিচয়পত্রের কপি সাথে রাখুন।', 'Please carry a copy of your National ID.')),
             ('sun', ('রিসোর্ট ১০০% সোলারে চলে — বিদ্যুৎ অপচয় করবেন না।', 'The resort runs on 100% solar — please use power mindfully.'))]
    rl = ''.join(f'<li>{ico(i)}<span>{T(*tx)}</span></li>' for i, tx in rules)
    return f'''<section class="section book" id="book">
  <div class="container">
    <div class="book-grid">
      <div>
        {section_head(T('বুকিং', 'Booking'), T('ফোন বা হোয়াটসঅ্যাপে বুকিং — সহজ ও ব্যক্তিগত', 'Book by phone or WhatsApp — simple and personal'),
                      T('আমরা প্রতিটি বুকিং নিজে কনফার্ম করি। ফোন লাইন সকাল ১০টা থেকে রাত ১০টা খোলা — বাকি সময়ে এখানে সব তথ্য পড়ুন, আর হোয়াটসঅ্যাপে মেসেজ রাখুন।', 'We confirm every booking personally. The phone line is open 10 AM – 10 PM; at other times, read everything here and leave us a WhatsApp message.'))}
        <ol class="steps">{sl}</ol>
        <ul class="rules">{rl}</ul>
        <p style="margin-top:1.4rem"><a class="mini-link" href="#faq-payment">{ico('wallet')}{T('পেমেন্টের নম্বর ও ব্যাংক তথ্য', 'Payment numbers and bank details')}</a></p>
      </div>
      <div class="contact-card">
        <span class="status status--light" data-status></span>
        <h3>{T('কল বা হোয়াটসঅ্যাপ', 'Call or WhatsApp')}</h3>
        <a class="big" data-tel href="#"><span data-phone></span></a>
        <div class="btns">
          <a class="btn btn-primary" data-tel href="#">{ico('phone')}{T('কল করুন', 'Call now')}</a>
          <a class="btn btn-wa" {wa_attrs(*WA_GENERAL)} href="#" target="_blank" rel="noopener">{ico('whatsapp')}{T('হোয়াটসঅ্যাপে মেসেজ', 'Message on WhatsApp')}</a>
          <a class="btn btn-line" data-form href="#" hidden target="_blank" rel="noopener">{ico('doc')}{T('বুকিং ফর্ম', 'Booking form')}</a>
        </div>
        <dl class="hours">
          <div><dt>{T('ফোন লাইন', 'Phone line')}</dt><dd>{T('সকাল ১০টা – রাত ১০টা', '10 AM – 10 PM')}</dd></div>
          <div><dt>{T('হোয়াটসঅ্যাপ', 'WhatsApp')}</dt><dd>{T('যেকোনো সময় মেসেজ রাখুন', 'Leave a message any time')}</dd></div>
          <div><dt>{T('চেক-ইন / আউট', 'Check-in / out')}</dt><dd>{T('সকাল ১১টা / ১০টা', '11 AM / 10 AM')}</dd></div>
        </dl>
      </div>
    </div>
  </div>
</section>'''


def faq_section():
    items = ''
    for f in D.FAQ:
        items += (f'<details class="faq-item" id="faq-{f["id"]}" data-cat="{f["cat"]}"><summary><span>{T(*f["q"])}</span>{ico("plus")}</summary>'
                  f'<div class="ans"><div class="bn" lang="bn">{f["a"][0]}</div><div class="en" lang="en">{f["a"][1]}</div></div></details>')
    chips = f'<button class="chip" type="button" data-f="all" aria-pressed="true">{T("সব", "All")}</button>' + ''.join(
        f'<button class="chip" type="button" data-f="{k}" aria-pressed="false">{T(*lb)}</button>' for k, lb in D.FAQ_CATS)
    return f'''<section class="section" id="faq">
  <div class="container faq-layout">
    <div class="faq-side">
      {section_head(T('প্রশ্নোত্তর', 'FAQ'), T('সচরাচর জিজ্ঞাসা', 'Frequently asked questions'),
                    T('ফোন লাইন বন্ধ থাকলেও এখানেই উত্তর খুঁজে নিন।', 'Find your answer here, even when the phone line is closed.'))}
      <label class="search"><span class="sr">Search</span>{ico('search')}<input id="faq-q" type="search" placeholder="খুঁজুন… / Search…" autocomplete="off"></label>
      <div class="chips" id="faq-cats" role="group" aria-label="Categories">{chips}</div>
    </div>
    <div>
      <div id="faq-list">{items}</div>
      <div class="faq-empty" id="faq-empty">{T('কোনো উত্তর মেলেনি — কল বা হোয়াটসঅ্যাপে সরাসরি জিজ্ঞেস করুন।', 'No match — ask us directly by phone or WhatsApp.')}</div>
    </div>
  </div>
</section>'''


def team_section():
    return f'''<section class="section section--mist" id="team">
  <div class="container">
    {section_head(T('আমাদের টিম', 'Our team'), T('ম্যানেজমেন্ট টিম ও স্টেকহোল্ডার', 'Management team & stakeholders'),
                  T('যাঁদের হাত ধরে কাপ্তাই ইকো ভ্যালি।', 'The people behind Kaptai Eco Valley.'), center=True)}
    <div class="people" id="team-grid"></div>
  </div>
</section>'''


def docs_section():
    return f'''<section class="section" id="docs">
  <div class="container">
    {section_head(T('ডকুমেন্ট', 'Documents'), T('ট্রেড লাইসেন্স ও অন্যান্য ডকুমেন্ট', 'Trade license & other documents'),
                  T('আমাদের অফিসিয়াল ডকুমেন্ট — ক্লিক করে দেখুন।', 'Our official documents — tap to view.'))}
    <div class="docs" id="docs-grid"></div>
  </div>
</section>'''


def home_page(all_photos):
    b = ''
    prices = [t['price']['amt'] for t in D.TYPES.values()]
    ld = {"@context": "https://schema.org", "@type": "LodgingBusiness", "name": "Kaptai Eco Valley", "alternateName": "কাপ্তাই ইকো ভ্যালি",
          "url": DOMAIN + '/', "image": f'{DOMAIN}/assets/img/og-cover.jpg', "telephone": SITE['phone_intl'], "email": SITE['email'],
          "description": "100% solar-powered eco resort on the shore of Kaptai Lake, Langadu, Rangamati: tree houses, cottages, jumghors and tents.",
          "address": {"@type": "PostalAddress", "addressLocality": "Langadu", "addressRegion": "Rangamati", "addressCountry": "BD"},
          "priceRange": f"৳{min(prices):,}–৳{max(prices):,} per person"}
    title = 'Kaptai Eco Valley | কাপ্তাই ইকো ভ্যালি — Lake resort, Langadu, Rangamati'
    desc = ('Kaptai Eco Valley: a 100% solar eco resort on Kaptai Lake, Langadu, Rangamati — tree houses, cottages, jumghors and tents with meals and boat pick-up included. '
            'কাপ্তাই ইকো ভ্যালি — লেকের তীরে ইকো রিসোর্ট; ছবি, মূল্য, যাতায়াত ও প্রশ্নোত্তর।')
    main = '\n'.join([hero_section(b), stays_section(all_photos, b), packages_section(b), experience_section(b), gallery_section(b), reels_section(),
                      videos_section(), reach_section(b), book_section(), faq_section(), team_section(), docs_section()])
    return (head(b, title, desc, '', [ld]) + '<body>\n' + sprite() + header(b) + f'<main id="main">\n{main}\n</main>\n' + cta_band(b) + footer(b) + scripts(b))


def not_found():
    b = '/'
    body = f'''<main id="main"><section class="section" style="min-height:70svh;display:grid;align-items:center;padding-top:9rem">
  <div class="container" style="text-align:center">
    <span class="eyebrow">404</span>
    <h1 style="font-size:clamp(2rem,5vw,3.6rem)">{T('এই পেজটি খুঁজে পাওয়া যায়নি', 'We could not find that page')}</h1>
    <p class="lead">{T('লিংকটি পুরোনো হতে পারে। হোম পেজ থেকে খুঁজে নিন।', 'The link may be old. Head back to the home page.')}</p>
    <p style="margin-top:1.6rem"><a class="btn btn-primary" href="/">{T('হোম পেজে যান', 'Go to the home page')}</a></p>
  </div></section></main>'''
    return (head(b, 'Page not found — Kaptai Eco Valley', 'Page not found', '404.html') + '<body>\n' + sprite() + header(b) + body + footer(b) + scripts(b))


def ensure_poster_thumbs():
    """Package cards: make the 640px preview (<name>-thumb.jpg) whenever a card image is new or changed."""
    if not PIL:
        return
    for f in sorted((IMG / 'packages').glob('*.jpg')):
        if f.stem.endswith('-thumb'):
            continue
        th = f.with_name(f.stem + '-thumb.jpg')
        if th.exists() and th.stat().st_mtime >= f.stat().st_mtime:
            continue
        try:
            with Image.open(f) as im:
                im = ImageOps.exif_transpose(im).convert('RGB')
                w = min(640, im.width)
                im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
                im.save(th, 'JPEG', quality=84, optimize=True, progressive=True)
            print('  made', rel(th))
        except Exception as e:
            print('  ! thumbnail failed for', rel(f), e)


# ------------------------------------------------------------------ run
def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')
    print('  wrote', rel(path))


def main():
    print('Kaptai Eco Valley — building' + ('' if PIL else '   (Pillow not found: photos are used as they are, not resized)'))
    seed()
    ensure_poster_thumbs()
    all_photos = {u['slug']: stay_photos(u) for u in D.UNITS}
    write(ROOT / 'index.html', home_page(all_photos))
    for u in D.UNITS:
        write(ROOT / 'stays' / f'{u["slug"]}.html', stay_page(u, all_photos))
    write(ROOT / '404.html', not_found())
    today = date.today().isoformat()
    urls = [DOMAIN + '/'] + [f'{DOMAIN}/stays/{u["slug"]}.html' for u in D.UNITS]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n'
    write(ROOT / 'sitemap.xml', sm)
    write(ROOT / 'robots.txt', f'User-agent: *\nAllow: /\nDisallow: /tools/\nSitemap: {DOMAIN}/sitemap.xml\n')
    if PIL and OPT.is_dir():                           # drop web-size copies of photos that no longer exist
        for f in OPT.iterdir():
            if f not in _used:
                f.unlink()
    print('Done.')


if __name__ == '__main__':
    main()
