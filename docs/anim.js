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
