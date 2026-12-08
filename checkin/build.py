# Builds checkin.js (with the question bank), bookmarklet.txt and ../checkin.html
import urllib.parse, pathlib, html, json
d = pathlib.Path(__file__).parent
bank = []
for f in sorted((d / 'bank').glob('*.json')):
    for x in json.loads(f.read_text()):
        assert x['lo'] and x['q'] and x['ans'] and x['why'], (f, x)
        if 'c' in x: assert x['ans'] in 'ABCD'[:len(x['c'])], (f, x['lo'])
        bank.append(x)
src = (d / 'checkin.src.js').read_text().replace('/*BANK*/[]', json.dumps(bank, ensure_ascii=False))
(d / 'checkin.js').write_text(src)
bm = 'javascript:' + urllib.parse.quote(src, safe="()*!'-_.~")
(d / 'bookmarklet.txt').write_text(bm)
(d.parent / 'checkin.html').write_text((d / 'template.html').read_text().replace('__BOOKMARKLET__', html.escape(bm, quote=True)))
print(len(bank), 'questions;', len(bm), 'chars')
