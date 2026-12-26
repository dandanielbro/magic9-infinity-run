// 滑入動畫：元素進入視窗就加 .in，效果交給 CSS。
// 用 rAF 節流的捲動偵測（比 IntersectionObserver 在各環境都穩），只動 opacity/transform。
(function(){
  var h=document.documentElement;
  if(!h.classList.contains('js'))return;                 // 無 JS：內容照常顯示
  var els=[].slice.call(document.querySelectorAll('.reveal,.stagger'));
  function showAll(){els.forEach(function(e){e.classList.add('in');});}
  // 使用者要求減少動態 → 直接全部顯示，不做動畫
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){showAll();return;}
  var ticking=false;
  function check(){
    ticking=false;
    var vh=window.innerHeight||h.clientHeight;
    for(var i=els.length-1;i>=0;i--){
      var r=els[i].getBoundingClientRect();
      if(r.top<vh*0.9&&r.bottom>0){els[i].classList.add('in');els.splice(i,1);}  // 進入視窗就顯示
    }
    if(!els.length){window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(check);}}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  check();                                                // 先處理載入時已在畫面內的元素
})();

// 封面輪播：淡入切換，滑鼠移上／聚焦時暫停，分頁隱藏時停住；尊重 reduce-motion。
(function(){
  var hero=document.querySelector('[data-hero]'); if(!hero)return;
  var slides=[].slice.call(hero.querySelectorAll('.slide'));
  var dots=hero.querySelector('.dots');
  if(slides.length<2){ if(dots)dots.remove(); return; }   // 只有一張就不輪播
  var idx=0, timer=null;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var btns=slides.map(function(s,n){
    var b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label','第 '+(n+1)+' 張封面');
    if(n===0)b.setAttribute('aria-current','true');
    b.addEventListener('click',function(){go(n);restart();});
    dots.appendChild(b);
    return b;
  });
  function go(n){
    slides[idx].removeAttribute('data-active'); btns[idx].removeAttribute('aria-current');
    idx=(n+slides.length)%slides.length;
    slides[idx].setAttribute('data-active',''); btns[idx].setAttribute('aria-current','true');
  }
  function start(){ if(reduce||timer)return; timer=setInterval(function(){go(idx+1);},5000); }
  function stop(){ clearInterval(timer); timer=null; }
  function restart(){ stop(); start(); }
  hero.addEventListener('mouseenter',stop); hero.addEventListener('mouseleave',start);
  hero.addEventListener('focusin',stop);    hero.addEventListener('focusout',start);
  document.addEventListener('visibilitychange',function(){document.hidden?stop():start();});
  start();
})();

// 回到最上面：往下滑超過一段距離才顯示，點了平滑捲回頂端。
(function(){
  var btn=document.querySelector('[data-top]'); if(!btn)return;
  function upd(){ if(window.scrollY>500)btn.classList.add('show'); else btn.classList.remove('show'); }
  btn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
  window.addEventListener('scroll',upd,{passive:true});
  upd();
})();
