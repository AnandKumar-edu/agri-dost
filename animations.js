// Decorations only — never mutate answer content or request state.
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icons=['🍃','🌾','🌿','🍂'];
  for(let i=0;i<14;i++){
    const s=document.createElement('span');
    s.className='leaf';s.textContent=icons[i%4];
    s.setAttribute('aria-hidden','true');
    s.style.left=(Math.random()*96)+'vw';
    s.style.animationDuration=(9+Math.random()*9)+'s';
    s.style.animationDelay=(-Math.random()*14)+'s';
    s.style.fontSize=(14+Math.random()*14)+'px';
    document.body.appendChild(s);
  }
})();
