#!/usr/bin/env python3
"""Rename the starter app.

  python3 tools/rename.py "Yield Calc" yieldcalc ycl

  1. display name  (shown in the app)            "Yield Calc"
  2. app id        (lowercase letters/digits)     yieldcalc   → dist/yieldcalc.js, window.YieldCalc
  3. prefix        (2–4 lowercase letters)        ycl         → .ycl root class, ycl- ids, --ycl- variables

Replaces MyApp / myapp / mya in src/, dev/, docs/, build.py, README.md and AGENTS.md, then rebuilds.
Check Ag-Op Center's src/style.css first so the prefix isn't already used (fp-, fz- and fpa- are taken).
"""
import pathlib, re, subprocess, sys

if len(sys.argv) != 4:
    sys.exit(__doc__)
name, app_id, prefix = sys.argv[1].strip(), sys.argv[2].strip(), sys.argv[3].strip()
if not re.fullmatch(r"[a-z][a-z0-9]{1,30}", app_id): sys.exit("app id: lowercase letters and digits, starting with a letter")
if not re.fullmatch(r"[a-z]{2,4}", prefix): sys.exit("prefix: 2–4 lowercase letters")
if prefix in {"fp", "fz", "fpa", "hc", "hp", "rx", "mk", "wx"}: sys.exit(f"prefix '{prefix}' is already used in Ag-Op Center")
glob_name = "".join(w[:1].upper() + w[1:] for w in re.split(r"[^A-Za-z0-9]+", name) if w) or app_id.capitalize()
if not re.fullmatch(r"[A-Za-z][A-Za-z0-9]*", glob_name): sys.exit("the display name needs letters")

root = pathlib.Path(__file__).resolve().parent.parent
files = [p for d in ("src", "dev", "docs") for p in (root / d).rglob("*") if p.is_file()] + [root / f for f in ("build.py", "README.md", "AGENTS.md")]
for p in files:
    s = p.read_text()
    t = (s.replace("<b>MyApp</b>", f"<b>{name}</b>")
          .replace("MyApp", glob_name)
          .replace("myapp", app_id)
          .replace("--mya-", f"--{prefix}-")
          .replace("mya-", f"{prefix}-")
          .replace(".mya", f".{prefix}")
          .replace('"mya"', f'"{prefix}"')
          .replace("class=\"mya\"", f'class="{prefix}"')
          .replace("`mya`", f"`{prefix}`"))
    t = re.sub(r"(?<![A-Za-z0-9_-])mya(?![A-Za-z0-9_])", prefix, t)
    if t != s: p.write_text(t)
for old in (root / "dist").glob("myapp.*"): old.unlink()
print(f"Renamed to {name}: window.{glob_name}, dist/{app_id}.js/.css, prefix .{prefix} / {prefix}-")
subprocess.run([sys.executable, str(root / "build.py")], check=True)
