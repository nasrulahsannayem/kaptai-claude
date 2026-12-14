# -*- coding: utf-8 -*-
"""Export every content structure from tools/data.py to scripts/seed_data.json.

Run with:  py scripts/export_data.py
The seed script (scripts/seed.ts) imports the resulting JSON so all
bilingual content is transcribed faithfully, not by hand.
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'tools'))
import data  # noqa: E402


def t2(o):
    """Normalize a (bn, en) pair to a [bn, en] list; None stays None."""
    if o is None:
        return None
    return [o[0], o[1]]


def stay_rows(rows):
    """Each row: ([bn_label, en_label], price, [bn_unit, en_unit]|None, highlight)."""
    out = []
    for r in rows:
        label, price, unit, highlight = r
        out.append([list(label), price, t2(unit) if unit else None, highlight])
    return out


stays = []
for slug, td in data.TYPES.items():
    stays.append({
        'slug': slug,
        'cat': td['cat'],
        'badge': t2(td['badge']),
        'icon': td['icon'],
        'tagline': t2(td['tagline']),
        'desc': [list(td['desc'][0]), list(td['desc'][1])],
        'cap': t2(td.get('cap')),
        'attached': td.get('attached', False),
        'wash': t2(td.get('wash')),
        'power': t2(td.get('power')),
        'wifi': t2(td.get('wifi')),
        'charge': t2(td.get('charge')),
        'price': {
            'amt': td['price']['amt'],
            'unit': t2(td['price']['unit']),
            'prefix': td['price'].get('prefix', False),
        },
        'rows': stay_rows(td.get('rows', [])),
        'extra_know': [[ik[0], list(ik[1])] for ik in td.get('extra_know', [])],
        'extra_inc': [[ei[0], list(ei[1])] for ei in td.get('extra_inc', [])],
    })

units = []
for u in data.UNITS:
    units.append({
        'slug': u['slug'],
        'type': u['type'],
        'name': t2(u['name']),
        'photos': u.get('photos', []),
        'cap': t2(u.get('cap')),
        'rows': stay_rows(u['rows']) if u.get('rows') else None,
    })

posters = [list(p) for p in data.POSTERS]

meals = [list(m) for m in data.MEALS]

experiences = [list(e) for e in data.EXPERIENCE]

gallery = []
for key, cat in data.GALLERY:
    cap = data.CAPTIONS.get(key)
    gallery.append({
        'key': key,
        'cat': cat,
        'caption': t2(cap) if cap else None,
    })

gallery_cats = [{'key': k, 'label': t2(l)} for k, l in data.GAL_CATS]

faqs = []
for f in data.FAQ:
    faqs.append({
        'cat': f['cat'],
        'faq_id': f['id'],
        'q': t2(f['q']),
        'a': t2(f['a']),
    })

faq_cats = [{'key': k, 'label': t2(l)} for k, l in data.FAQ_CATS]

site = dict(data.SITE)

out = {
    'site': site,
    'stays': stays,
    'units': units,
    'posters': posters,
    'meals': meals,
    'experiences': experiences,
    'gallery': gallery,
    'gallery_cats': gallery_cats,
    'faqs': faqs,
    'faq_cats': faq_cats,
}

target = os.path.join(os.path.dirname(__file__), 'seed_data.json')
with open(target, 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False, indent=2)

print(f'Wrote {target}')
print(f'  stays={len(stays)} units={len(units)} posters={len(posters)} '
      f'meals={len(meals)} experiences={len(experiences)} '
      f'gallery={len(gallery)} faqs={len(faqs)}')
