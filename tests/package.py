"""Build an installable archive from the checked-out extension."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
files = [root / name for name in (
    "index.html", "manifest.json", "PRIVACY.md", "SECURITY.md",
    "vendor/LICENSE", "vendor/NOTICE",
)]
for pattern in ("*.js", "*.css", "icons/*.png", "vendor/**/*.js"):
    files.extend(root.glob(pattern))
target = Path.cwd() / ("Asciium-" + manifest["version_name"] + ".zip")
with ZipFile(target, "w", compression=ZIP_DEFLATED) as archive:
    for path in sorted(files):
        archive.write(path, path.relative_to(root))
print(target)
