"""Create the portable site from the same static output exercised by Playwright."""
import argparse
import gzip
from pathlib import Path
import tarfile

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
args = parser.parse_args()
dist = root / "dist"
for required in ["index.html", "en/components/select/index.html", "runtime/index.html", "pagefind/pagefind-entry.json"]:
    if not (dist / required).is_file():
        parser.error(f"missing built file {required}")
files = [(path, "site/" + path.relative_to(dist).as_posix()) for path in sorted(dist.rglob("*")) if path.is_file()]
files.extend((file, file.name) for file in sorted((root / "distribution").iterdir()) if file.is_file())
with args.output.open("wb") as output, gzip.GzipFile(filename="", mode="wb", fileobj=output, mtime=0) as stream:
    with tarfile.open(mode="w|", fileobj=stream) as archive:
        for path, name in files:
            info = tarfile.TarInfo("nacre-ui-site/" + name)
            info.mode = 0o644
            info.size = path.stat().st_size
            with path.open("rb") as content:
                archive.addfile(info, content)
