#!/usr/bin/env python3
"""Restore and verify the exact original skill handoff ZIP; no network or engine changes."""
import hashlib, json, pathlib, zipfile
root = pathlib.Path(__file__).resolve().parent
manifest = json.loads((root / "PACKAGE_PARTS.json").read_text(encoding="utf-8"))
out = root / manifest["file"]
def digest(p):
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda:f.read(1024*1024), b""):
            h.update(b)
    return h.hexdigest()
for item in manifest["parts"]:
    p = root / item["name"]
    if p.stat().st_size != item["bytes"] or digest(p) != item["sha256"]:
        raise SystemExit("Invalid part: " + item["name"])
if out.exists():
    if out.stat().st_size != manifest["size"] or digest(out) != manifest["sha256"]:
        raise SystemExit("Output exists but does not match; not overwritten.")
else:
    tmp = out.with_suffix(out.suffix + ".partial")
    with tmp.open("xb") as w:
        for item in manifest["parts"]:
            with (root / item["name"]).open("rb") as f:
                for block in iter(lambda:f.read(1024*1024), b""):
                    w.write(block)
    if tmp.stat().st_size != manifest["size"] or digest(tmp) != manifest["sha256"]:
        raise SystemExit("Joined bytes do not match.")
    with zipfile.ZipFile(tmp) as z:
        if z.testzip() is not None:
            raise SystemExit("ZIP CRC check failed.")
    tmp.rename(out)
print("Verified", out.name, manifest["sha256"])
