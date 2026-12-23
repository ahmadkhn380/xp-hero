/* XP Computers hero: the ray-traced 3D scene, turned by mouse, finger and scroll, with live products on the laptop screen */
(function(){
var T={"i":[57,58,59,60,61,62,63,64,65,66,69,72,75,78,81,84,87,90,93,96,99,102,105,108,111,114,117],"k":[[3497,1144,7670,1170,7636,5086,3492,5042],[3509,1151,7679,1182,7643,5098,3499,5046],[3518,1156,7687,1192,7650,5109,3504,5049],[3524,1160,7694,1198,7654,5117,3508,5052],[3529,1162,7698,1204,7658,5122,3511,5053],[3532,1164,7702,1207,7660,5127,3514,5055],[3534,1166,7704,1209,7662,5129,3515,5055],[3536,1166,7705,1210,7663,5130,3516,5056],[3536,1166,7705,1211,7663,5131,3516,5056],[3536,1166,7705,1211,7663,5131,3516,5056],[3592,1146,7766,1225,7700,5162,3551,5028],[3648,1125,7825,1241,7736,5193,3587,5000],[3705,1104,7883,1257,7770,5226,3623,4972],[3763,1084,7940,1275,7802,5260,3661,4945],[3822,1064,7995,1294,7832,5294,3699,4917],[3881,1044,8049,1315,7862,5330,3738,4890],[3941,1024,8101,1336,7889,5367,3778,4863],[4001,1005,8152,1359,7914,5405,3818,4836],[4062,986,8201,1383,7938,5444,3860,4809],[4124,967,8249,1408,7960,5484,3902,4783],[4187,948,8295,1435,7980,5525,3945,4757],[4250,930,8339,1463,7998,5567,3988,4731],[4313,912,8382,1492,8015,5610,4032,4706],[4377,894,8422,1522,8029,5653,4077,4680],[4441,877,8462,1554,8042,5698,4123,4656],[4506,860,8499,1587,8053,5743,4169,4631],[4572,844,8534,1621,8061,5790,4216,4607]]},NA=67,NB=51,N=118;
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,small=Math.min(innerWidth,innerHeight)<600;
var run=$('#run'),hero=$('#hero'),stage=$('#stage'),cv=$('#cv'),scr=$('#scr'),pick=$('#pick'),now=$('#now'),ui=$('#ui'),bar=$('#bar'),sl=$$('.sl',scr);if(!hero||sl.length<2)return;
var hd=$('#top'),setHead=function(){document.documentElement.style.setProperty('--head',hd.offsetHeight+(parseFloat(getComputedStyle(hd).top)||0)+'px')};setHead();addEventListener('resize',setHead);
var x=cv.getContext('2d'),clamp=function(v,a,b){return Math.max(a==null?0:a,Math.min(b==null?1:b,v))},mix=function(a,b,t){return a+(b-a)*t},ease=function(t){t=clamp(t);return t*t*(3-2*t)};
var fw=small?800:1280,fh=small?533:853,G=small?6:4,NS=Math.ceil(N/G),NO=Math.ceil(NA/G),near=small?1:2,sh=function(i){return Math.floor(i/G)};cv.width=fw;cv.height=fh;
pick.innerHTML=sl.map(function(s,i){return i?'<button type="button" id="pk'+i+'" data-i="'+i+'" aria-pressed="false">'+esc(s.dataset.k)+'</button>':''}).join('')+(RM?'':'<button type="button" id="hold" aria-pressed="false">Pause</button>');
var cur=0,held=0,touched=false,still=false,flat=false;
var photo=function(i){var im=sl[i]&&$('img[data-cut]',sl[i]);if(!im||im.dataset.go)return;im.dataset.go=1;window.XPcut(im.dataset.cut).then(function(u){im.src=u||im.dataset.cut;im.classList.add('ok');if(!u){im.style.mixBlendMode='multiply';im.style.filter='none'}})};
var show=function(i){if(i===cur&&sl[i].classList.contains('on'))return;sl.forEach(function(e,j){e.classList.toggle('was',j===cur&&j!==i);e.classList.remove('on')});void scr.offsetWidth;sl[i].classList.add('on');cur=i;held=0;var d=sl[i].dataset;hero.style.background=i?d.g:'';
 $$('[data-i]',pick).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.i===i)});now.innerHTML=i?esc(d.n)+'<br><a href="'+esc(d.u)+'">View product, '+esc(d.pr)+'</a>':'';photo(i);photo(i+1<sl.length?i+1:1)};

/* frames sit on sheets that stay compressed; only the sheets around the current frame are decoded, so phones keep their memory */
var base=hero.dataset.frames.replace(/\?.*$/,''),blobs=[],bmp=new Map(),busy=new Set(),got=0,bad=false;
var load=async function(i){if(blobs[i])return;for(var t=0;t<3;t++){try{var r=await fetch(base.replace('d00',(small?'m':'d')+String(i).padStart(2,'0')));if(r.status===404){bad=true;return}if(!r.ok)throw 0;blobs[i]=await r.blob();got++;return}catch(e){await new Promise(function(r){setTimeout(r,400*(t+1))})}}bad=true};
var decode=async function(i){if(i<0||i>=NS||bmp.has(i)||busy.has(i)||!blobs[i])return;busy.add(i);try{bmp.set(i,await createImageBitmap(blobs[i]))}catch(e){}busy.delete(i)};
var want=function(p){var c=sh(Math.min(N-1,p));decode(c);decode(c+1);decode(c-1);bmp.forEach(function(b,i){if(Math.abs(i-c)>near){b.close();bmp.delete(i)}})};
var paint=function(i,al){var b=bmp.get(sh(i));if(!b)return false;var j=i%G;x.globalAlpha=al;x.drawImage(b,(j%2)*fw,Math.floor(j/2)*fh,fw,fh,0,0,fw,fh);return true};

/* map the 1200 by 750 screen panel onto the four corners recorded with each frame */
var homog=function(q){var a=q[0],b=q[1],c=q[2],d=q[3],dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],den=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den,W=1200,H=750;
 return'matrix3d('+[(b[0]-a[0]+g*b[0])/W,(b[1]-a[1]+g*b[1])/W,0,g/W,(d[0]-a[0]+h*d[0])/H,(d[1]-a[1]+h*d[1])/H,0,h/H,0,0,1,0,a[0],a[1],0,1].map(function(v){return v.toFixed(8)}).join()+')'};
var SW,SH,ox,oy,VW,VH,HD=0;
var size=function(){VW=hero.clientWidth;VH=hero.clientHeight;HD=parseFloat(getComputedStyle(hero).top)||0;
 if(VW>860){SW=Math.min(VW*.72,VH*1.42);SH=SW/1.5;ox=VW-SW+SW*.045;oy=(VH-SH)*.5}
 else{var H=hero.getBoundingClientRect().top,t=$('.go').getBoundingClientRect().bottom-H,g=$('.ft').getBoundingClientRect().top-H-t;SW=Math.min(VW*1.18,g*1.5/.86);SH=SW/1.5;ox=(VW-SW)/2;oy=t+(g-SH*.86)/2-SH*.05}
 stage.style.width=SW+'px';stage.style.height=SH+'px';if(flat)panel()};
var panel=function(){var k=Math.min(SW*.62/1200,SH*.8/750);stage.style.transform='translate('+ox+'px,'+oy+'px)';scr.style.transform='translate('+(SW-1200*k)/2+'px,'+(SH-750*k)/2+'px) scale('+k+')'};
var goFlat=function(){if(flat)return;flat=true;hero.classList.add('flat');run.classList.add('short');bar.remove();size();show(1)};

var P=0,opening=true,ready=false,ptr=0,drag=null,off=0,K=0,O=0,scroll=0,zs=0,last=0,on=true,drawn=-1;
var draw=function(p){var i=Math.min(N-1,Math.floor(p)),f=i<N-1?p-i:0;if(!bmp.has(sh(i)))return;x.clearRect(0,0,fw,fh);paint(i,1);drawn=f>.02&&paint(i+1,f)?p:i};
var place=function(){var z=0;while(z<T.i.length-2&&T.i[z+1]<=drawn)z++;var A=T.k[z],B=T.k[z+1],f=clamp((drawn-T.i[z])/(T.i[z+1]-T.i[z])),q=[0,1,2,3].map(function(j){return[mix(A[j*2],B[j*2],f)/1e4*SW,mix(A[j*2+1],B[j*2+1],f)/1e4*SH]});
 var mx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,my=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;scr.style.transform=homog(q.map(function(c){return[mx+(c[0]-mx)*1.004,my+(c[1]-my)*1.004]}));scr.style.opacity=ease((drawn/(NA-1)-.86)/.12);
 var w=Math.min(q[1][0]-q[0][0],q[2][0]-q[3][0]),h=Math.min(q[3][1]-q[0][1],q[2][1]-q[1][1]),t=Math.max(1.05,Math.min(VW/w*.94,VH/h*.84)),S=Math.exp(Math.log(t)*ease(zs/.92)),e=(S-1)/(t-1);
 stage.style.transform='translate('+(mix(ox+mx,VW/2,e)-mx*S)+'px,'+(mix(oy+my,VH/2,e)-my*S)+'px) scale('+S+')';ui.style.opacity=1-clamp(zs*4);ui.style.visibility=zs>.26?'hidden':'visible'};
var step=function(dt){if(!still)K+=dt;zs+=(scroll-zs)*(1-Math.exp(-dt*10));
 if(!ready){if(bad){goFlat();return}bar.style.width=Math.min(1,got/NO)*100+'%';if(got<NO){want(0);draw(0);if(drawn>=0)place();return}ready=true;bar.style.opacity=0}
 if(opening){if(!still)P=Math.min(NA-1,P+dt*(NA-1)/3.2*(zs>.05?2:1));if(P>=NA-1){opening=false;O=0;setTimeout(function(){if(!cur)show(1)},700)}}
 else{var sway=.40+Math.sin(K*.55)*.14*(1-clamp(Math.abs(ptr)*2)),tg=clamp(mix(sway+ptr*.42+off,0,ease(zs*3)));O+=(tg-O)*(1-Math.exp(-dt*(drag!=null?9:2.6)));P=NA-1+O*NB;
  if(drag==null)off*=Math.exp(-dt*.35);held+=dt;if(!still&&!touched&&zs<.05&&held>4.5&&cur)show(cur%(sl.length-1)+1)}
 want(P);draw(P);if(drawn>=0)place()};
var tick=function(t){if(flat)return;requestAnimationFrame(tick);var dt=Math.min(.05,(t-last)/1000);last=t;if(on&&!document.hidden)step(dt)};
hero.addEventListener('pointermove',function(e){if(drag!=null){off=clamp(off-(e.clientX-drag)/VW*1.6,-.6,.6);drag=e.clientX}else if(e.pointerType!=='touch')ptr=-(e.clientX/VW*2-1)});
hero.addEventListener('pointerdown',function(e){if(!e.target.closest('a,button'))drag=e.clientX});
['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag=null})});hero.addEventListener('pointerleave',function(){ptr=0});
pick.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='hold'){still=!still;b.textContent=still?'Play':'Pause';b.setAttribute('aria-pressed',still);return}touched=true;show(+b.dataset.i)});
var sc=function(){var r=run.getBoundingClientRect();scroll=RM?0:clamp((HD-r.top)/Math.max(1,r.height-VH))};addEventListener('scroll',sc,{passive:true});
new IntersectionObserver(function(e){on=e[0].isIntersecting}).observe(hero);
size();var ro=new ResizeObserver(size);ro.observe(hero);ro.observe($('.say'));sc();show(0);
setInterval(function(){if(flat&&!still&&!touched&&!RM&&!document.hidden){held+=.5;if(held>=4.5)show(cur%(sl.length-1)+1)}},500);
(async function(){var con=navigator.connection;if(con&&con.saveData){goFlat();return}
 await load(0);if(bad){goFlat();return}
 if(RM){run.classList.add('short');var p=NA-1+20;await load(sh(p));await decode(sh(p));draw(p);place();show(1);bar.remove();new ResizeObserver(function(){place()}).observe(hero);return}
 last=performance.now();requestAnimationFrame(tick);
 var all=async function(a,b){var q=[];for(var i=a;i<b;i++)q.push(i);await Promise.all([0,1,2,3,4].map(async function(){while(q.length)await load(q.shift())}))};await all(1,NO);await all(NO,NS)})();
})();
