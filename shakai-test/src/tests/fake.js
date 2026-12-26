window.__fast=0.3;window.__qn=0;window.__vis=false;window.__ansd=0;window.__bad={};window.__k=0;window.__starts=0;
setInterval(()=>{const b=document.getElementById('qbox');const v=!!b&&getComputedStyle(b).display!=='none'&&!!window.__q;if(v&&!window.__vis)window.__qn++;window.__vis=v;},20);
window.SpeechRecognition=window.webkitSpeechRecognition=class{
 start(){const me=this;me._on=true;me._res=[];me._t=0;window.__starts++;setTimeout(()=>me._on&&me.onstart&&me.onstart(),80);
  setTimeout(()=>{if(me._on&&!window.__vis){me._res.push(Object.assign([{transcript:'まえの ざつおん '+(window.__prevA||'')}],{isFinal:true}));me.onresult&&me.onresult({results:me._res});}},150);
  me._iv=setInterval(()=>{if(!me._on||!window.__vis||window.__ansd===window.__qn)return;const q=window.__q;
    if(!me._t){me._t=Date.now();return;}if(Date.now()-me._t<(window.__delay||300))return;me._t=0;window.__ansd=window.__qn;
    const redo=document.getElementById('qno').textContent.includes('やりなおし');
    if(!(q.id in window.__bad)){window.__k++;window.__bad[q.id]=!!(window.__wrong&&window.__k%window.__wrong===0);}
    const bad=window.__bad[q.id]&&!redo;const a=q.a.replace(/（.*?）/g,'');window.__prevA=a;
    me._res.push(Object.assign([{transcript:bad?'へんなことば':a}],{isFinal:true}));me.onresult&&me.onresult({results:me._res});},30);}
 _end(){clearInterval(this._iv);if(!this._on)return;this._on=false;setTimeout(()=>this.onend&&this.onend(),30);}
 stop(){this._end();} abort(){this._end();}};
