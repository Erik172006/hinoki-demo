#!/usr/bin/env python3
"""Makes /menu/, /events/, /gallery/ ... real pages (a copy of index.html that scrolls to the right section).
The address stays clean (no redirect). Run again after editing index.html:  python3 build-pages.py"""
import os
PAGES = "menu events gallery reserve reservations book visit contact story about about-us our-story reviews".split()
src = open("index.html", encoding="utf-8").read()
for d in PAGES:
    h = src
    h = h.replace('href="assets/', 'href="../assets/').replace('src="assets/', 'src="../assets/')
    h = h.replace('<head>', f'<head>\n<link rel="canonical" href="https://erik172006.github.io/hinoki-demo/{d}/">', 1)
    os.makedirs(d, exist_ok=True)
    open(f"{d}/index.html", "w", encoding="utf-8").write(h)
print("built", len(PAGES), "pages")
