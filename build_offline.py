"""Rebuild the standalone version of Gag Studio using the Python standard library."""
from base64 import b64encode
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WEB = ROOT / 'web'


def read(name):
    return (WEB / name).read_text(encoding='utf-8')


def build():
    html = read('index.html')
    for name in ('stories.js', 'director.js', 'film.js', 'app.js'):
        source = read(name)
        tag = '<script src="' + name + '"></script>'
        if tag not in html or '</script' in source.lower():
            raise ValueError('Check inline script compatibility for ' + name)
        html = html.replace(tag, '<script>\n' + source + '\n</script>')
    for name, mime in (('dm.ttf', 'font/ttf'), ('mm.ttf', 'font/ttf'), ('score.mp3', 'audio/mpeg')):
        reference = '"' + name + '"'
        if reference not in html:
            raise ValueError('Missing reference to ' + name)
        data = b64encode((WEB / name).read_bytes()).decode('ascii')
        html = html.replace(reference, '"data:' + mime + ';base64,' + data + '"')
    licenses = '\n'.join(read(f).replace('--', '- -') for f in ('OFL.txt', 'OFL-DM.txt'))
    html = html.replace('</body>', '<!-- Font licences\n' + licenses + '\n-->\n</body>')
    target = ROOT / 'Offline.html'
    target.write_bytes(html.encode('utf-8'))
    print('Built', target.name)


if __name__ == '__main__':
    build()
