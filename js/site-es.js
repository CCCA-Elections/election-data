/* CCCA site-wide Spanish option for clerkandrecorder.org.
   Loaded once from Squarespace Code Injection (footer). It translates the site's own pages
   (header, menus, page text, footer) from data/es-site.json. The election data hub pages
   translate their own content with nav.js; this script skips that content and shares the
   same language choice (localStorage 'ccca-lang'), so a visitor's pick carries across the site.
   Nothing changes for a visitor until they press the Español button.
   ?ccca-i18n=debug adds a list of every text block on the page and whether it has Spanish.
   ?ccca-i18n=preview shows the button before the Spanish is switched on for everyone. */
(function(){
  if(window.__cccaSiteEs)return;window.__cccaSiteEs=1;
  var me=document.currentScript,src=(me&&me.src)||'',base=src.replace(/js\/site-es\.js.*$/,'');
  var LK='ccca-lang',PK='ccca-i18n-preview',q=location.search,dbg=/ccca-i18n=debug/.test(q),prev=/ccca-i18n=preview/.test(q);
  try{if(prev)localStorage.setItem(PK,'1');if(/ccca-i18n=off/.test(q))localStorage.removeItem(PK);}catch(e){}
  var D=null,on=false,mo=null,tm=0,busy=false,saved=new Map(),savedAttr=[],savedTitle=null,btn=null;
  var SKIPA='script,style,noscript,textarea,code,pre,[data-ccca-page],[data-noi18n],#ccca-es-debug,.ccca-es-btn',SKIP=SKIPA+',svg',rev=new Map();
  var ATTR=['aria-label','title','placeholder','alt'];
  function norm(s){return String(s).replace(/\u27e8\/?\d+\u27e9/g,'').replace(/[\s\u00a0\u200b-\u200d\u2060\ufeff\u00ad]+/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').toLowerCase()}
  function isInline(el){var d='';try{d=getComputedStyle(el).display}catch(e){}return d===''||d==='inline'||d==='contents'}
  function skipped(el){return !el||!el.closest||!!el.closest(SKIP)}
  function skippedA(el){return !el||!el.closest||!!el.closest(SKIPA)}
  /* The block for a text node: its nearest ancestor that isn't shown inline. */
  function blockOf(t){var e=t.parentElement;while(e&&e!==document.body&&isInline(e))e=e.parentElement;return e}
  /* Template of a block: its text, with inline children as numbered markers and line breaks as newlines.
     Returns null when the block holds other blocks (its loose text is then handled one piece at a time). */
  function tmpl(b){var out='',k=0,kids=[],brs=[];
    for(var n=b.firstChild;n;n=n.nextSibling){
      if(n.nodeType===3){out+=n.nodeValue}
      else if(n.nodeType===1){
        if(n.tagName==='BR'){out+='\n';brs.push(n)}
        else if(n.matches&&n.matches('script,style'))continue;
        else if(isInline(n)&&!n.querySelector('br')){k++;kids.push(n);out+='\u27e8'+k+'\u27e9'+n.textContent+'\u27e8/'+k+'\u27e9'}
        else return null}}
    return {s:out,kids:kids,brs:brs}}
  function setText(el,txt){var e=el;while(e.children.length===1&&e.childNodes.length===1)e=e.children[0];
    if(e.children.length===0){e.textContent=txt;return}
    var t=null;for(var n=e.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim()){t=n;break}
    if(t)t.nodeValue=txt;else e.appendChild(document.createTextNode(txt))}
  function build(b,tp,val){var want=(val.match(/\u27e8(\d+)\u27e9/g)||[]).length;if(want!==tp.kids.length)return false;
    var frag=document.createDocumentFragment(),re=/\u27e8(\d+)\u27e9([\s\S]*?)\u27e8\/\1\u27e9|\n/g,i=0,m,bi=0,used={};
    while((m=re.exec(val))){if(m.index>i)frag.appendChild(document.createTextNode(val.slice(i,m.index)));
      if(m[0]==='\n'){frag.appendChild(tp.brs[bi]?tp.brs[bi++].cloneNode(false):document.createTextNode(' '))}
      else{var c=tp.kids[+m[1]-1];if(!c||used[m[1]])return false;used[m[1]]=1;var cl=c.cloneNode(true);setText(cl,m[2]);frag.appendChild(cl)}
      i=re.lastIndex}
    if(i<val.length)frag.appendChild(document.createTextNode(val.slice(i)));
    saved.set(b,Array.prototype.slice.call(b.childNodes));
    while(b.firstChild)b.removeChild(b.firstChild);b.appendChild(frag);b.setAttribute('data-ccca-es','1');b.__cccaOut=b.textContent;if(!tp.kids.length&&!tp.brs.length)rev.set(b.textContent.trim(),tp.s.trim());return true}
  function caps(s,v){var l=String(s).replace(/\u27e8\/?\d+\u27e9/g,'').replace(/[^A-Za-z]/g,'');return l.length>3&&l===l.toUpperCase()?v.toUpperCase():v}
  function plain(v){return v.replace(/\u27e8\/?\d+\u27e9/g,'')}
  function look(s){if(!D)return null;var k=norm(s);if(!k)return null;if(D.t.hasOwnProperty(k))return caps(s,D.t[k]);
    if(D.p.length&&String(s).indexOf('\u27e8')<0){var x=String(s).replace(/[\s\u00a0]+/g,' ').trim();for(var i=0;i<D.p.length;i++)if(D.p[i][0].test(x))return x.replace(D.p[i][0],D.p[i][1])}
    return null}
  function blocks(){var set=new Set(),loose=[],w=document.createTreeWalker(document.body,4,null),t;
    while((t=w.nextNode())){if(!/[A-Za-z]/.test(t.nodeValue))continue;var p=t.parentElement;if(skipped(p))continue;
      var b=blockOf(t);if(!b||skipped(b))continue;if(b.getAttribute('data-ccca-es')){if(b.textContent===b.__cccaOut)continue;saved.delete(b);b.removeAttribute('data-ccca-es')}set.add(b)}
    return set}
  /* Translate a block whole; failing that, its inline children one by one, then its loose text pieces. */
  function tryBlock(b){if(b.getAttribute('data-ccca-es'))return;if(b.tagName==='OPTION'&&!b.hasAttribute('value'))return;var tp=tmpl(b);
    if(tp&&tp.kids.length===1&&norm(tp.kids[0].textContent)===norm(tp.s))return tryBlock(tp.kids[0]); /* one inline wrapper around everything */
    if(tp){var v=look(tp.s);if(v!=null&&!tp.kids.length)v=plain(v);if(v!=null&&build(b,tp,v))return}
    for(var n=b.firstChild;n;n=n.nextSibling){
      if(n.nodeType===3){if(/[A-Za-z]/.test(n.nodeValue)&&!(n.__ccca&&n.nodeValue===n.__cccaOut)){var v2=look(n.nodeValue);if(v2!=null)v2=plain(v2);if(v2!=null){savedAttr.push([n,null,n.nodeValue]);var lead=n.nodeValue.match(/^\s*/)[0],tail=n.nodeValue.match(/\s*$/)[0];n.nodeValue=lead+v2.replace(/\n/g,' ')+tail;n.__ccca=1;n.__cccaOut=n.nodeValue}}}
      else if(n.nodeType===1&&isInline(n)&&!skipped(n)&&n.tagName!=='BR')tryBlock(n)}}
  function run(){if(!on||!D||busy)return;busy=true;if(mo)mo.disconnect();
    try{blocks().forEach(tryBlock);
      document.querySelectorAll('['+ATTR.join('],[')+']').forEach(function(el){if(skippedA(el))return;ATTR.forEach(function(a){var v=el.getAttribute(a);if(!v||(el['__ccca_'+a]&&v===el['__cccaOut_'+a]))return;var tr=look(v);if(tr!=null)tr=plain(tr).replace(/\n/g,' ');if(tr!=null){savedAttr.push([el,a,v]);el.setAttribute(a,tr);el['__ccca_'+a]=1;el['__cccaOut_'+a]=tr}})});
      if(savedTitle==null){var tt=look(document.title);if(tt!=null){tt=plain(tt).replace(/\n/g,' ');savedTitle=document.title;document.title=tt}}
    }catch(e){if(window.console)console.warn('CCCA Spanish:',e)}
    busy=false;if(mo)mo.observe(document.body,{childList:true,subtree:true,characterData:true})}
  function restore(){if(mo)mo.disconnect();
    saved.forEach(function(kids,b){if(b.textContent!==b.__cccaOut){b.removeAttribute('data-ccca-es');return}while(b.firstChild)b.removeChild(b.firstChild);kids.forEach(function(k){b.appendChild(k)});b.removeAttribute('data-ccca-es')});saved=new Map();
    savedAttr.slice().reverse().forEach(function(r){if(r[1]==null){if(r[0].nodeValue===r[0].__cccaOut)r[0].nodeValue=r[2];r[0].__ccca=0}else{if(r[0].getAttribute(r[1])===r[0]['__cccaOut_'+r[1]])r[0].setAttribute(r[1],r[2]);r[0]['__ccca_'+r[1]]=0}});savedAttr=[];
    if(savedTitle!=null){document.title=savedTitle;savedTitle=null}
    if(rev.size){var w=document.createTreeWalker(document.body,4,null),t;while((t=w.nextNode())){var x=t.nodeValue.trim();if(x&&rev.has(x)&&!skipped(t.parentElement))t.nodeValue=t.nodeValue.replace(x,rev.get(x))}}}
  function load(cb){if(D)return cb();fetch(base+'data/es-site.json?v='+Math.floor(Date.now()/60000)).then(function(r){return r.json()}).then(function(j){
      var t={};Object.keys(j.t||{}).forEach(function(k){t[norm(k)]=j.t[k]});var p=[];(j.p||[]).forEach(function(r){try{p.push([new RegExp(r[0]),r[1]])}catch(e){}});D={t:t,p:p,live:!!j.live,label:j.label||'Español'};cb()}).catch(function(){})}
  function paint(){if(!btn)return;btn.textContent=on?'English':'Español';btn.setAttribute('lang',on?'en':'es');btn.setAttribute('aria-pressed',on?'true':'false')}
  function set(v,quiet){on=v;document.documentElement.lang=v?'es':'en-US';paint();
    if(!quiet){try{localStorage.setItem(LK,v?'es':'en')}catch(e){}}
    if(v){if(!mo&&window.MutationObserver)mo=new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(run,60)});run()}else restore()}
  function addButton(){if(document.querySelector('.ccca-lang'))return; /* a data hub page has its own button */
    /* a data hub page builds its own button after it loads: wait for it rather than add a second one */
    if(document.querySelector('[data-ccca-page]')&&!addButton.w){addButton.w=1;var wn=0,wi=setInterval(function(){if(document.querySelector('.ccca-lang')){clearInterval(wi);return}if(++wn>=40){clearInterval(wi);addButton()}},250);return}
    var st=document.createElement('style');st.textContent='.ccca-es-btn{position:fixed;right:18px;bottom:18px;z-index:9999;font:600 15px/1 Inter,-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;color:#fff;background:#293b60;border:2px solid #fff;border-radius:999px;padding:12px 18px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}.ccca-es-btn:hover{background:#a63a2b}.ccca-es-btn:focus-visible{outline:3px solid #a63a2b;outline-offset:3px}@media print{.ccca-es-btn{display:none}}';
    document.head.appendChild(st);btn=document.createElement('button');btn.type='button';btn.className='ccca-es-btn';btn.setAttribute('data-noi18n','');
    btn.addEventListener('click',function(){var h=document.querySelector('.ccca-lang');if(h){btn.remove();h.click();return} /* the page's own button switches the whole page */
      var v=!on;load(function(){set(v)})});document.body.appendChild(btn);paint()}
  function debug(){var rows=[];blocks().forEach(function dv(b){var tp=tmpl(b);if(tp&&tp.kids.length===1&&norm(tp.kids[0].textContent)===norm(tp.s))return dv(tp.kids[0]);if(tp){var s=tp.s.replace(/[ \t\u00a0]+/g,' ').trim();if(!s)return;var ok=look(tp.s)!=null;rows.push((ok?'OK  ':'--  ')+s.replace(/\n/g,' | '));if(ok||!tp.kids.length)return}
      for(var n=b.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&/[A-Za-z]/.test(n.nodeValue)){var x=n.nodeValue.replace(/\s+/g,' ').trim();rows.push((look(x)!=null?'OK  ':'--  ')+'[piece] '+x)}else if(n.nodeType===1&&isInline(n)&&n.tagName!=='BR'&&/[A-Za-z]/.test(n.textContent))dv(n)}});
    document.querySelectorAll('['+ATTR.join('],[')+']').forEach(function(el){if(skippedA(el))return;ATTR.forEach(function(a){var v=el.getAttribute(a);if(v&&/[A-Za-z]{2}/.test(v))rows.push((look(v)!=null?'OK  ':'--  ')+'['+a+'] '+v)})});
    rows.push((look(document.title)!=null?'OK  ':'--  ')+'[title] '+document.title);
    var seen={},out=rows.filter(function(r){if(seen[r])return false;seen[r]=1;return true});
    var pre=document.createElement('pre');pre.id='ccca-es-debug';pre.style.cssText='white-space:pre-wrap;font:12px/1.4 monospace;background:#fff;color:#000;padding:16px;border-top:4px solid #a63a2b;margin:0';
    pre.textContent='CCCA Spanish check: '+out.filter(function(r){return r.slice(0,2)==='--'}).length+' missing of '+out.length+'\n'+out.join('\n');document.body.appendChild(pre)}
  function start(){
    window.addEventListener('ccca-lang',function(e){var v=e.detail==='es';if(v===on)return;load(function(){set(v,true)})});
    /* a data hub page's own button: follow its choice for the header, menus and footer */
    document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('.ccca-lang'))return;setTimeout(function(){var p='';try{p=localStorage.getItem(LK)||''}catch(x){}var v=p==='es';if(v!==on)load(function(){set(v,true)})},400)},true);
    load(function(){var pv=false;try{pv=!!localStorage.getItem(PK)}catch(e){}
      if(D.live||pv||dbg)addButton();
      var pref='';try{pref=localStorage.getItem(LK)||''}catch(e){}
      if(pref==='es'&&(D.live||pv||document.querySelector('[data-ccca-page]')))setTimeout(function(){set(true,true)},80);
      if(dbg)setTimeout(debug,1500)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
