"""Construit la page autonome à publier (CSS et scripts intégrés dans un seul index.html).
  python3 outils/construire.py [sortie.html]   (par défaut : /tmp/terre-a-bois/index.html)"""
import re,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
out=sys.argv[1] if len(sys.argv)>1 else '/tmp/terre-a-bois/index.html'
os.makedirs(os.path.dirname(out),exist_ok=True)
t=open('index.html').read()
t=re.sub(r'<link rel="stylesheet" href="css/style.css">',lambda m:'<style>'+open('css/style.css').read()+'</style>',t)
t=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>'+open(m.group(1)).read().replace('</script','<\\/script')+'</script>',t)
open(out,'w').write(t);print(out,len(t)//1024,'Ko')
