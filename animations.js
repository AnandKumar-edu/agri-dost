// Agri Dost animations: floating leaves + typing dots on ask
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var icons=['🍃','🌾','🌿','🍂'];
  for(var i=0;i<14;i++){
    var s=document.createElement('span');s.className='leaf';s.textContent=icons[i%4];
    s.style.left=(Math.random()*96)+'vw';
    s.style.animationDuration=(9+Math.random()*9)+'s';
    s.style.animationDelay=(-Math.random()*14)+'s';
    s.style.fontSize=(14+Math.random()*14)+'px';
    document.body.appendChild(s);
  }
  var ask=document.getElementById('askBtn');
  if(ask){ask.addEventListener('click',function(){
    var box=document.getElementById('answerBox'),txt=document.getElementById('answerText');
    if(box&&txt){box.hidden=false;txt.innerHTML='Soch raha hun<span class="dots"><span>.</span><span>.</span><span>.</span></span>';}
  });}
})();
