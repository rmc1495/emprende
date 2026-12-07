"""
Prepara las fotos de la galería para la web.

Recorre galeria/2023, galeria/2024 y las demás carpetas de año.
A cada foto nueva o pesada le hace esto
  - la gira según cómo se tomó con el celular
  - la achica a 1600 pixeles por el lado más largo
  - la guarda en formato .webp, que pesa mucho menos
  - le borra los datos ocultos, como la ubicación GPS del celular
Además crea una miniatura en galeria/miniaturas/<año>/ para la cuadrícula
de la página Galería, y borra las miniaturas de fotos que ya no existen.

Lo corre GitHub solo cada vez que se suben fotos (ver .github/workflows/fotos.yml).
También se puede correr a mano con  python .github/scripts/achicar_fotos.py
"""
from pathlib import Path
import re
import sys

from PIL import Image, ImageOps

try:  # fotos de iPhone (.heic)
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

RAIZ = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('.')
GALERIA = RAIZ / 'galeria'
MINIATURAS = GALERIA / 'miniaturas'
ENTRADAS = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'}
LADO_FOTO = 1600
LADO_MINI = 600
PESO_MAXIMO = 500 * 1024   # una .webp que ya pesa menos que esto se deja igual


def carpetas_de_anio():
    return sorted(p for p in GALERIA.iterdir() if p.is_dir() and re.fullmatch(r'\d{4}', p.name))


def abrir(ruta):
    img = Image.open(ruta)
    img = ImageOps.exif_transpose(img)
    if img.mode not in ('RGB', 'RGBA'):
        img = img.convert('RGBA' if 'A' in img.getbands() else 'RGB')
    return img


def necesita_arreglo(ruta):
    if ruta.suffix.lower() != '.webp':
        return True
    if ruta.stat().st_size > PESO_MAXIMO:
        return True
    with Image.open(ruta) as img:
        return max(img.size) > LADO_FOTO or bool(img.getexif())


def destino_libre(carpeta, base, original):
    """Nombre .webp que no choque con otra foto que ya exista."""
    destino = carpeta / f'{base}.webp'
    n = 2
    while destino.exists() and destino != original:
        destino = carpeta / f'{base}-{n}.webp'
        n += 1
    return destino


def main():
    if not GALERIA.is_dir():
        print('No existe la carpeta galeria/')
        return
    arregladas = miniaturas = borradas = 0
    vigentes = set()
    for carpeta in carpetas_de_anio():
        for ruta in sorted(carpeta.iterdir()):
            if not ruta.is_file() or ruta.suffix.lower() not in ENTRADAS:
                continue
            try:
                if necesita_arreglo(ruta):
                    img = abrir(ruta)
                    img.thumbnail((LADO_FOTO, LADO_FOTO), Image.LANCZOS)
                    destino = destino_libre(carpeta, re.sub(r'\s+', '-', ruta.stem.strip()), ruta)
                    img.save(destino, 'WEBP', quality=80, method=6)
                    if destino != ruta:
                        ruta.unlink()
                    print(f'  achicada  {ruta.relative_to(RAIZ)} -> {destino.name} ({destino.stat().st_size // 1024} KB)')
                    ruta = destino
                    arregladas += 1
                mini = MINIATURAS / carpeta.name / f'{ruta.stem}.webp'
                vigentes.add(mini)
                if not mini.exists() or mini.stat().st_mtime < ruta.stat().st_mtime:
                    mini.parent.mkdir(parents=True, exist_ok=True)
                    img = abrir(ruta)
                    img.thumbnail((LADO_MINI, LADO_MINI), Image.LANCZOS)
                    img.save(mini, 'WEBP', quality=70, method=6)
                    miniaturas += 1
            except Exception as error:  # una foto dañada no detiene las demás
                print(f'  ERROR con {ruta.relative_to(RAIZ)}: {error}')
    if MINIATURAS.is_dir():
        for mini in MINIATURAS.rglob('*.webp'):
            if mini not in vigentes:
                mini.unlink()
                borradas += 1
    print(f'Listo. Fotos achicadas {arregladas}, miniaturas nuevas {miniaturas}, miniaturas borradas {borradas}.')


if __name__ == '__main__':
    main()
