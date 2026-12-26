import re
logic=open('logic.js',encoding='utf8').read()
app=open('app.js',encoding='utf8').read()
a="function drawSet(){";assert a in app;app=app.replace(a,a+"mixTmp=null;")
out=open('head.html',encoding='utf8').read()+"<script>\n"+open('mapdata/jp.js').read()+open('geo.js',encoding='utf8').read()+"/*LOGIC-START*/"+logic+"/*LOGIC-END*/\n"+open('mons.js',encoding='utf8').read()+open('gymart.js',encoding='utf8').read()+open('evo.js',encoding='utf8').read()+open('dojoart.js',encoding='utf8').read()+open('dojo.js',encoding='utf8').read()+open('wart.js',encoding='utf8').read()+open('world.js',encoding='utf8').read()+open('wmaps.js',encoding='utf8').read()+open('alias.js',encoding='utf8').read()+open('team.js',encoding='utf8').read()+open('story.js',encoding='utf8').read()+app+"</script>\n</body>\n</html>\n"
open('index.html','w',encoding='utf8').write(out);print(len(out),out.count('\n'))
