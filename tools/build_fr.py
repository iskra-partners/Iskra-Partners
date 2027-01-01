"""Fabrique les pages francaises (fr/) a partir des pages anglaises et de tools/fr.json.

Usage : python3 tools/build_fr.py     (Python 3, sans dependance)
Modifier un texte : l'anglais dans la page .html, le francais dans tools/fr.json, puis relancer.
"""
import html, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://iskra-partners.com/'
FR = json.loads((ROOT / 'tools/fr.json').read_text('utf8'))
ALT = {
 'The Ukrainian delegation at the Adopt AI Summit, Grand Palais, Paris': 'La délégation ukrainienne au sommet Adopt AI, Grand Palais, Paris',
 'Guests at the side event hosted by Gide, Paris': 'Participants à l’événement accueilli par Gide, Paris',
 'Panel at the side event hosted by Gide, Paris': 'Intervention lors de l’événement accueilli par Gide, Paris',
 'Panel at European Defence Week 2026, Paris': 'Table ronde à l’European Defence Week 2026, Paris',
 'Women in Defence panel, European Defence Week 2026': 'Table ronde Women in Defence, European Defence Week 2026',
 'ISKRA Partners on screen at the Lab2Market AgroTech final, Kyiv': 'ISKRA Partners à l’écran lors de la finale de Lab2Market AgroTech, Kyiv',
 'ReBuild Ukraine 2026, Warsaw': 'ReBuild Ukraine 2026, Varsovie',
 'Conference at the French National Assembly, Paris': 'Conférence à l’Assemblée nationale, Paris',
 'Speakers and slide of the March 2026 webinar on reconstruction needs in Ukraine': 'Intervenants et support du webinaire de mars 2026 sur les besoins de reconstruction en Ukraine',
}
def build(page):
    src, t, path = (ROOT / f'{page}.html').read_text('utf8'), FR[page], '' if page == 'index' else f'{page}.html'
    esc = lambda s: html.escape(s, quote=True)
    used = set()
    def text(m):
        key = m[3]
        if key not in t: sys.exit(f'{page}: traduction manquante : {key}')
        used.add(key); return m[1] + t[key] + f'</{m[2]}>'
    h = re.sub(r'(<(\w+)\b[^>]*\bdata-i18n="(\w+)"[^>]*>).*?</\2>', text, src, flags=re.S)
    h = h.replace('<html lang="en">', '<html lang="fr">')
    h = re.sub(r'<script>if\(/\[\?&\]lang.*?</script>\n', '', h)
    h = re.sub(r'<title>.*?</title>', lambda m: f"<title>{esc(t['_title'])}</title>", h)
    for name, val in (('name="description"', t['_desc']), ('property="og:title"', t['_title']), ('property="og:description"', t['_desc']), ('property="og:url"', f'{SITE}fr/{path}'),
                      ('property="og:locale"', 'fr_FR'), ('property="og:locale:alternate"', 'en_GB')):
        h = re.sub(rf'(<meta {re.escape(name)} content=")[^"]*', lambda m: m[1] + esc(val), h)
    h = h.replace(f'rel="canonical" href="{SITE}{path}"', f'rel="canonical" href="{SITE}fr/{path}"')
    h = h.replace('"description": ' + json.dumps(html.unescape(re.search(r'name="description" content="([^"]*)', src)[1]), ensure_ascii=False), '"description": ' + json.dumps(t['_desc'], ensure_ascii=False))
    h = h.replace('First%20meeting', 'Demande%20de%20rendez-vous').replace('aria-label="Legal notice"', 'aria-label="Mentions légales"')
    for a, b in ALT.items(): h = h.replace(f'alt="{a}"', f'alt="{b}"')
    # images, styles et scripts sont un dossier plus haut ; les liens entre pages restent dans fr/
    h = re.sub(r'((?:src|href)=")(?!https?:|mailto:|#|\.|fr/|[\w-]+\.html|data:)([^"]+")', r'\1../\2', h)
    h = re.sub(r'url\("(?!data:|\.\./)([^"]+)"\)', r'url("../\1")', h)
    here = path or './'
    h = re.sub(r'<a class="lang-btn active".*?</a>', f'<a class="lang-btn" href="../{path}" hreflang="en" lang="en" aria-label="EN, English version">EN</a>', h)
    h = re.sub(r'<a class="lang-btn" href="fr/.*?</a>', f'<a class="lang-btn active" href="{here}" hreflang="fr" lang="fr" aria-current="true">FR</a>', h)
    left = set(t) - used - {'_title', '_desc'}
    if left: print(f'{page}: textes francais non utilises : {sorted(left)}')
    (ROOT / 'fr').mkdir(exist_ok=True)
    (ROOT / f'fr/{page}.html').write_text(h, 'utf8')
for p in FR: build(p)
rows = []
for p in FR:
    path = '' if p == 'index' else f'{p}.html'
    alts = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{d}{path}"/>' for l, d in (('en', ''), ('fr', 'fr/'), ('x-default', '')))
    rows += [f'  <url>\n    <loc>{SITE}{d}{path}</loc>{alts}\n  </url>' for d in ('', 'fr/')]
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(rows) + '\n</urlset>\n', 'utf8')
print('ok')
