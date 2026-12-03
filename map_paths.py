import re
from pathlib import Path

# index-site.html: apontar assets para caminhos corretos
p = Path('index-site.html')
html = p.read_text(encoding='utf-8')
html = html.replace('assets/style.css', 'assets/css/style.css')
html = html.replace('assets/app.js', 'assets/js/app.js')
p.write_text(html, encoding='utf-8')
print('index-site.html ajustado')

# lista de assets html
for f in Path('.').glob('*.html'):
    print(f.name, len(f.read_text(encoding='utf-8')))
