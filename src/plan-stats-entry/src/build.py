import re,base64,pathlib,sys
root=pathlib.Path(sys.argv[1]); icons=pathlib.Path(sys.argv[2]); fonts=pathlib.Path(sys.argv[3])
t=(root/'src/template.html').read_text()
def rep(m):
    kind,name=m.group(1),m.group(2)
    if kind=='i': return (icons/f'{name}.svg').read_text().strip()
    if kind=='f': return base64.b64encode((fonts/f'{name}.woff2').read_bytes()).decode()
    if kind=='img': return base64.b64encode((root/f'assets/{name}.jpg').read_bytes()).decode()
t=re.sub(r'\{\{(i|f|img):([\w-]+)\}\}',rep,t)
(root/'thm-plan-stats-entry.html').write_text(t); print(len(t))
