set -e
python3 patch.py
python3 - <<'PY'
r=lambda f:open(f,encoding='utf-8').read()
core=r('core.js').replace("{antialias:true,alpha:false});","{antialias:true,alpha:false,stencil:true});")
head=r('head.html').replace('</head>','').replace('<meta name="robots" content="noindex">','<meta name="robots" content="noindex">\n<link rel="icon" href="data:,">')
open('game.html','w',encoding='utf-8').write(head+r('ui.html')+core+r('prog.js')+r('geo.js')+r('anim.js')+r('main.js'))
exec(r('pack.py'))
PY
