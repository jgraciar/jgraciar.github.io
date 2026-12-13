#!/usr/bin/env python3
"""Descarga originales de la galería de Componentes. Python 3, sin dependencias.

Desde la raíz del repositorio:
  python3 componentes/sync_photos.py
  python3 componentes/sync_photos.py --check

Revisar el manifiesto y las licencias antes de añadir los originales a Git.
No realiza commits ni altera el HTML.
"""
import argparse
import hashlib
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
DEST = ROOT / "photos"
MAX_SIZE = 30 * 1024 * 1024

def catalog():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    marker = '})([["Resistencias axiales de bandas"'
    start = html.rfind(marker)
    if start < 0:
        raise ValueError("No se encuentra el catálogo.")
    rows, _ = json.JSONDecoder().raw_decode(html[start + 3:])
    for row in rows:
        title, family, name, hashpath, author, license_code, note, target = row
        if Path(name).name != name or "/" in name or "\\" in name:
            raise ValueError("Nombre de archivo no válido.")
        digest = hashlib.md5(name.encode("utf-8")).hexdigest()
        if hashpath != digest[0] + "/" + digest[:2]:
            raise ValueError(f"Ruta de Wikimedia inconsistente: {name}")
        yield row

def license_url(code):
    if code == "PD":
        return "https://creativecommons.org/publicdomain/mark/1.0/"
    if code == "CC0":
        return "https://creativecommons.org/publicdomain/zero/1.0/"
    if code.startswith("BY "):
        return "https://creativecommons.org/licenses/by/" + code[3:] + "/"
    return "https://creativecommons.org/licenses/by-sa/" + code + "/"

def check_bytes(name, data):
    if not data or len(data) > MAX_SIZE:
        raise ValueError("Tamaño no válido.")
    if name.lower().endswith((".jpg", ".jpeg")):
        if not (data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9")):
            raise ValueError("JPEG inválido.")
    elif name.lower().endswith(".png"):
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("PNG inválido.")
    else:
        raise ValueError("Formato no previsto.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verifica archivos existentes; no descarga ni modifica.")
    parser.add_argument("--refresh", action="store_true", help="Vuelve a descargar los originales.")
    args = parser.parse_args()
    rows = list(catalog())
    old = {}
    manifest_path = DEST / "manifest.json"
    if manifest_path.exists():
        old = {f["file"]: f for f in json.loads(manifest_path.read_text(encoding="utf-8"))["files"]}
    if not args.check:
        DEST.mkdir(exist_ok=True)
    records, failures = [], []
    for title, family, name, hashpath, author, code, note, target in rows:
        url = f"https://upload.wikimedia.org/wikipedia/commons/{hashpath}/{quote(name)}"
        file = DEST / name
        try:
            if file.exists() and not args.refresh:
                data = file.read_bytes()
                check_bytes(name, data)
                if name in old and old[name]["sha256"] != hashlib.sha256(data).hexdigest():
                    raise ValueError("El SHA-256 no coincide con el manifiesto anterior. Revisar o usar --refresh.")
            elif args.check:
                raise FileNotFoundError("No existe copia local.")
            else:
                req = Request(url, headers={"User-Agent": "Componentes-Educacion/0.23 (https://github.com/jgraciar/jgraciar.github.io)"})
                with urlopen(req, timeout=30) as resp:
                    if resp.headers.get_content_type() not in ("image/jpeg", "image/png"):
                        raise ValueError("El servidor no devolvió una imagen.")
                    data = resp.read(MAX_SIZE + 1)
                check_bytes(name, data)
                tmp = file.with_name(file.name + ".part")
                tmp.write_bytes(data)
                tmp.replace(file)
                time.sleep(1)
            records.append({
                "file": name, "sha256": hashlib.sha256(data).hexdigest(),
                "bytes": len(data), "title": title, "author": author,
                "license": code, "license_url": license_url(code),
                "source": "https://commons.wikimedia.org/wiki/File:" + quote(name),
                "original": url, "modifications": "none"
            })
            print("OK", name)
        except Exception as exc:
            failures.append(name)
            print("ERROR", name, str(exc), file=sys.stderr)
    if not args.check:
        temp = manifest_path.with_suffix(".json.part")
        temp.write_text(json.dumps({"files": records}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp.replace(manifest_path)
    print(f"{len(records)}/{len(rows)} originales disponibles; {len(failures)} pendientes.")
    return int(bool(failures))

if __name__ == "__main__":
    sys.exit(main())
