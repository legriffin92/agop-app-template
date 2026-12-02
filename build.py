#!/usr/bin/env python3
"""Build the app.

  dist/myapp.js, dist/myapp.css   the mountable module Ag-Op Center vendors into vendor/myapp/

Usage: python3 build.py
Sources: src/app.js (the app), src/markup.html (its HTML), src/style.css (its styles, all under .mya).
"""
import json, pathlib

VERSION = "v0.1"
ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"

markup = (SRC / "markup.html").read_text().replace("{{VERSION}}", VERSION)
app = (SRC / "app.js").read_text().replace("/*MARKUP*/", json.dumps(markup)).replace("/*VERSION*/", VERSION)
css = (SRC / "style.css").read_text()

# Everything stays private inside the bundle; only window.MyApp is exposed.
bundle = ("/*! MyApp " + VERSION + " | mountable build: MyApp.mount(el, opts) / MyApp.unmount() */\n"
          "(function () {\n'use strict';\n" + app + "\n})();\n")
dist = ROOT / "dist"
dist.mkdir(exist_ok=True)
(dist / "myapp.js").write_text(bundle)
(dist / "myapp.css").write_text("/*! MyApp " + VERSION + " | every rule is scoped under .mya */\n" + css)
print(f"Built MyApp {VERSION}: dist/myapp.js ({len(bundle):,} bytes) + dist/myapp.css ({len(css):,})")
