import http.server, socketserver, threading, webbrowser, time, sys
from pathlib import Path

# Verificar se todos os arquivos existem
arquivos = ['index.html', 'pre-pagina.html', 'assets/css/style.css', 'assets/js/app.js']
for a in arquivos:
    p = Path(a)
    print(f"{a}: {'EXISTE' if p.exists() else 'FALTA!'} ({p.stat().st_size} bytes)" if p.exists() else f"{a}: FALTA!")
