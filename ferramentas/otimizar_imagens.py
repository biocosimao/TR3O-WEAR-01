"""
Otimiza as fotos da pasta img/ para o site carregar depressa, sem perder qualidade visível.

Como usar (na pasta do projeto, a que tem o index.html):
    pip install pillow
    python ferramentas/otimizar_imagens.py

Cria versões AVIF e WebP em vários tamanhos dentro de img/opt/ e escreve js/imagens-manifest.js.
Os JPG originais ficam como estão. Podes correr outra vez sempre que juntares fotos novas.
"""
import glob, json, os, sys
from PIL import Image

LARGURAS = (480, 900, 1400)
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
img_dir = os.path.join(raiz, "img")
opt_dir = os.path.join(img_dir, "opt")
os.makedirs(opt_dir, exist_ok=True)

manifesto = {}
avif_ok = True

for caminho in sorted(glob.glob(os.path.join(img_dir, "*.jpg")) + glob.glob(os.path.join(img_dir, "*.jpeg")) + glob.glob(os.path.join(img_dir, "*.png"))):
    nome = os.path.splitext(os.path.basename(caminho))[0]
    im = Image.open(caminho).convert("RGB")
    W, H = im.size
    larguras = sorted({w for w in LARGURAS if w < W} | {W})
    for w in larguras:
        r = im if w == W else im.resize((w, round(H * w / W)), Image.LANCZOS)
        r.save(os.path.join(opt_dir, f"{nome}-{w}.webp"), "WEBP", quality=90, method=6)
        if avif_ok:
            try:
                r.save(os.path.join(opt_dir, f"{nome}-{w}.avif"), "AVIF", quality=68, speed=4)
            except Exception:
                avif_ok = False
                print("Aviso: este Pillow não grava AVIF. Atualiza com: pip install -U pillow")
    manifesto[nome] = larguras
    print("ok:", nome, larguras)

if not avif_ok:
    print("Sem AVIF não podemos usar o manifesto (o site espera AVIF e WebP). Atualiza o Pillow e corre outra vez.")
    sys.exit(1)

with open(os.path.join(raiz, "js", "imagens-manifest.js"), "w", encoding="utf-8") as f:
    f.write("/* Gerado por ferramentas/otimizar_imagens.py — lista das fotos otimizadas. */\n")
    f.write("window.IMG_OPT = " + json.dumps(manifesto, ensure_ascii=False) + ";\n")
print("Feito. Publica também a pasta img/opt e o ficheiro js/imagens-manifest.js.")
