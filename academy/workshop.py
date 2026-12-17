"""Read only the bundled workshop files and package a ZIP download."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent.parent / 'workshops' / 'art_profit'
FILES = ('README.md', 'profit.py', 'main.py', 'test_profit.py')

def workshop_zip():
    buffer = BytesIO()
    with ZipFile(buffer, 'w', ZIP_DEFLATED) as archive:
        for filename in FILES:
            archive.writestr(filename, (ROOT / filename).read_bytes())
    return buffer.getvalue()
