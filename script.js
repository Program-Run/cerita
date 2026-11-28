(function(){
  var $=function(i){return document.getElementById(i)},
      intro=$('intro'),env=$('env'),duo=$('duo'),bar=$('bar'),bub=$('bub'),emo=$('emo'),
      reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
      small=innerWidth<600,opened=false;

  /* sparkle particles (compositor-only transforms) */
  function piece(ch,dx,dy,dur,size,x0,y0){
    var s=document.createElement('span');s.className='fx';s.textContent=ch;
    s.style.fontSize=size+'px';s.style.color=Math.random()<.5?'#F0B96B':'#F4C9B8';
    document.body.appendChild(s);
    s.animate([
      {transform:'translate3d('+x0+'px,'+y0+'px,0) scale(.4)',opacity:1},
      {transform:'translate3d('+(x0+dx)+'px,'+(y0+dy)+'px,0) scale(1.1) rotate('+(dx>0?180:-180)+'deg)',opacity:0}
    ],{duration:dur,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=function(){s.remove()};
  }
  function burst(){
    if(reduce)return;
    var c=['♥','✦','✧','★','♡'],n=small?24:40;
    for(var i=0;i<n;i++){
      var a=Math.random()*6.283,d=110+Math.random()*Math.min(innerWidth,460)*.7;
      piece(c[i%5],Math.cos(a)*d,Math.sin(a)*d-80,1300+Math.random()*1200,14+Math.random()*18,0,-30);
    }
  }
  var amb=setInterval(function(){
    if(opened||reduce||document.hidden)return;
    piece(Math.random()<.5?'♥':'✦',(Math.random()-.5)*60,-innerHeight*.8,4200,10+Math.random()*12,(Math.random()-.5)*innerWidth*.9,innerHeight*.5);
  },900);

  /* open sequence */
  function open(){
    if(opened)return;opened=true;
    document.body.classList.add('burst');
    intro.classList.add('opened');burst();
    setTimeout(function(){intro.classList.add('lift');burst()},1900);
    setTimeout(function(){
      intro.classList.add('gone');
      document.querySelectorAll('.reveal-main').forEach(function(n){n.classList.add('show')});
      document.body.classList.remove('locked');scrollTo(0,0);measure();prev=[];frame();
    },3000);
    setTimeout(function(){intro.remove();clearInterval(amb);var r=document.querySelector('.ray');if(r)r.remove()},4400);
  }
  env.addEventListener('click',open);

  /* cool emojis drifting in the background */
  var E=['😎','🔥','⚡','💎','🌠','🧴','🛍️','🫶','🦅','🖤','💫','👑'];
  if(!reduce){
    for(var i=0;i<E.length;i++){
      var z=Math.random(),sp=document.createElement('span');
      sp.textContent=E[i];sp.style.left=(4+Math.random()*88)+'%';sp.style.fontSize=(22+z*40)+'px';
      sp.style.opacity=(.12+z*.2).toFixed(2);sp.style.animationDuration=(44-z*18)+'s';
      sp.style.animationDelay=(-Math.random()*44)+'s';sp.style.setProperty('--sw',((Math.random()-.5)*100)+'px');
      emo.appendChild(sp);
    }
  }

  /* scroll-linked blur/fade: positions are cached, so a scroll frame never touches layout */
  var items=[].slice.call(document.querySelectorAll('header,.scene')),
      ei=items.indexOf(document.querySelector('.end')),
      tops=[],hs=[],prev=[],docH=0,lastM=-1,barP=-1,fired=false,tick=false;
  function measure(){
    var b=document.querySelector('main').offsetTop;
    items.forEach(function(s,i){tops[i]=b+s.offsetTop;hs[i]=s.offsetHeight});
    docH=document.documentElement.scrollHeight;
  }
  function clamp(v){return v<0?0:v>1?1:v}
  function frame(){
    tick=false;
    var vh=innerHeight,y=scrollY,p=clamp(y/Math.max(1,docH-vh));
    if(Math.abs(p-barP)>.002){barP=p;bar.style.transform='scaleX('+p.toFixed(3)+')'}
    var m=p<.5?0:p<.85?1:2;
    if(m!==lastM){
      lastM=m;duo.setAttribute('data-m',m);bub.textContent=['💤','😭','🫶'][m];
      bub.classList.remove('p');void bub.offsetWidth;bub.classList.add('p');
    }
    if(!reduce){
      for(var i=0;i<items.length;i++){
        var top=tops[i]-y,bot=top+hs[i],
            tb=clamp((top-vh*.64)/(vh*.32)),ta=clamp((vh*.3-bot)/(vh*.26)),
            t=Math.round(Math.max(tb,ta)*16)/16;
        if(t===prev[i])continue;
        prev[i]=t;
        var s=items[i].style,sg=tb>ta?1:-1;
        s.opacity=(1-t*.94).toFixed(2);
        s.filter=t?'blur('+Math.round(t*8)+'px)':'none';
        s.transform=t?'translate3d(0,'+(sg*t*26).toFixed(0)+'px,0) scale('+(1-t*.05).toFixed(3)+')':'none';
      }
    }
    var et=tops[ei]-y;
    if(!fired&&et<vh*.55){fired=true;burst()}else if(fired&&et>vh*.9){fired=false}
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
  addEventListener('resize',function(){measure();prev=[];frame()});
  measure();frame();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();prev=[];frame()});
})();
