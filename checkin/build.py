# Builds bookmarklet.txt and checkin.html from checkin.js + template.html
import urllib.parse, pathlib, html
d = pathlib.Path(__file__).parent
src = (d / 'checkin.js').read_text()
bm = 'javascript:' + urllib.parse.quote(src, safe="()*!'-_.~")
(d / 'bookmarklet.txt').write_text(bm)
(d.parent / 'checkin.html').write_text((d / 'template.html').read_text().replace('__BOOKMARKLET__', html.escape(bm, quote=True)))
print(len(bm))
