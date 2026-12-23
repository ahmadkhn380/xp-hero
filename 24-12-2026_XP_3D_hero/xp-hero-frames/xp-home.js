/* XP Computers homepage: hero, search, add to cart, match cut loader */
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var rs=function(n){return'Rs.'+Math.round(n).toLocaleString('en-US')};

/* ---- products on this page, for the cart drawer and the match cut ---- */
var P=[],seen={};
$$('.card').forEach(function(c){var d=c.dataset;if(seen[d.h])return;seen[d.h]=1;P.push([d.n,+d.p,+d.w||0,d.cat,d.b,/wireless|bluetooth/i.test(d.n)?1:0,/gaming/i.test(d.n)?1:0,d.i,d.h,+d.id,1])});
if(typeof window.XPinit==='function')window.XPinit(P);

/* ---- add to cart without leaving the page (the drawer opens by itself) ---- */
var say=function(t){var e=document.createElement('div');e.className='err';e.setAttribute('role','alert');e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},4000)};
document.addEventListener('submit',function(e){var f=e.target;if(!f.classList.contains('af'))return;e.preventDefault();var b=$('button',f);b.disabled=true;b.textContent='Adding';
 var back=function(){b.disabled=false;b.textContent='Add to cart'};
 window.fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},credentials:'same-origin',body:JSON.stringify({items:[{id:+f.elements.id.value,quantity:1}]})})
 .then(function(r){if(!r.ok)return r.json().then(function(j){throw new Error(j.description||'Could not add this to the cart')});back()}).catch(function(x){back();say(x.message)})});

/* ---- live search over the whole catalogue ---- */
var q=$('#q'),sug=$('#sug'),tm=0,no=0;
var shut=function(){sug.hidden=true;q.setAttribute('aria-expanded','false')};
var look=function(){var t=q.value.trim(),id=++no;if(t.length<2){shut();return}
 window.fetch('/search/suggest.json?q='+encodeURIComponent(t)+'&resources[type]=product&resources[limit]=8&resources[options][unavailable_products]=last',{headers:{Accept:'application/json'}}).then(function(r){return r.json()}).then(function(j){if(id!==no)return;
  var l=(j.resources&&j.resources.results&&j.resources.results.products)||[];
  sug.innerHTML=l.length?l.map(function(p){var im=p.image||(p.featured_image&&p.featured_image.url)||'';return'<a href="'+esc(p.url)+'">'+(im?'<img src="'+esc(im+(im.indexOf('?')>-1?'&':'?')+'width=120')+'" alt="">':'<i></i>')+'<span>'+esc(p.title)+'</span><b>'+rs(+p.price)+'</b></a>'}).join('')+'<a class="all" href="/search?type=product&q='+encodeURIComponent(t)+'">See all results for "'+esc(t)+'"</a>':'<p>No products found for "'+esc(t)+'". Try a brand or a shorter word.</p>';
  sug.hidden=false;q.setAttribute('aria-expanded','true')}).catch(function(){})};
q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(look,180)});
q.addEventListener('focus',function(){if(sug.children.length&&q.value.trim().length>1){sug.hidden=false}});
document.addEventListener('click',function(e){if(!e.target.closest('#find'))shut()});
$('#find').addEventListener('keydown',function(e){if(e.key==='Escape'){shut();q.focus()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){var a=$$('a',sug);if(!a.length||sug.hidden)return;e.preventDefault();var i=a.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);if(i<0)q.focus();else a[Math.min(i,a.length-1)].focus()}});

/* ---- product photo without its plain background ---- */
var cut=function(src){return new Promise(function(res){var im=new Image();im.crossOrigin='anonymous';im.onerror=function(){res(null)};
 im.onload=function(){try{var w=im.naturalWidth,h=im.naturalHeight,N=w*h,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(im,0,0);var I=x.getImageData(0,0,w,h),d=I.data;
  var k=[2,2],o=(k[1]*w+k[0])*4,b=[d[o],d[o+1],d[o+2]];if(d[o+3]<20){res(src);return}if(Math.min(b[0],b[1],b[2])<200){res(null);return}
  var D=function(p){p*=4;return Math.max(Math.abs(d[p]-b[0]),Math.abs(d[p+1]-b[1]),Math.abs(d[p+2]-b[2]))};
  var m=new Uint8Array(N),st=[],i,n=0;for(i=0;i<w;i++)st.push(i,(h-1)*w+i);for(i=0;i<h;i++)st.push(i*w,i*w+w-1);
  while(st.length){var p=st.pop();if(m[p]||D(p)>14)continue;m[p]=1;n++;var px=p%w;if(px<w-1)st.push(p+1);if(px>0)st.push(p-1);if(p+w<N)st.push(p+w);if(p>=w)st.push(p-w)}
  if(n<N*.06||n>N*.95){res(null);return}
  for(i=0;i<N;i++){if(m[i]){d[i*4+3]=0;continue}var u=i%w,e=0;for(var y=-2;y<=2&&!e;y++)for(var z=-2;z<=2;z++){var t=i+y*w+z;if(u+z>=0&&u+z<w&&t>=0&&t<N&&m[t]){e=1;break}}
   if(e){var a=Math.min(1,D(i)/110),q4=i*4;for(var g=0;g<3;g++)d[q4+g]=Math.max(0,Math.min(255,(d[q4+g]-b[g]*(1-a))/Math.max(a,.12)));d[q4+3]=a*255}}
  x.putImageData(I,0,0);c.toBlob(function(B){res(B?URL.createObjectURL(B):null)},'image/webp',.9)}catch(e){res(null)}};im.src=src})};

window.XPcut=cut;
/* ---- match cut: loads only when the visitor gets near the end of the page ---- */
(function(){var mc=$('#mc');if(!mc||!('IntersectionObserver'in window))return;var d=mc.dataset;
var css=function(h){return new Promise(function(r){var l=document.createElement('link');l.rel='stylesheet';l.href=h;l.onload=l.onerror=r;document.head.appendChild(l)})},js=function(h){return new Promise(function(r){var s=document.createElement('script');s.src=h;s.onload=s.onerror=r;document.body.appendChild(s)})};
var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();window.XPcounts={mouse:d.mouse,keys:d.keys,audio:d.audio,net:d.net};
 css(d.css).then(function(){return css(d.lite)}).then(function(){return js(d.logo)}).then(function(){return js(d.js)}).then(function(){if(window.XPinit)window.XPinit(P)})},{rootMargin:'5000px 0px'});io.observe(mc)})();
})();
