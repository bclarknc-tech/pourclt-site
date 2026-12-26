(function(){
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var s=[].slice.call(document.querySelectorAll('.hero .hs-slide'));if(!s.length)return;
var i=-1;
function load(e){if(!e.getAttribute('src')){e.sizes='100vw';if(e.dataset.srcset)e.srcset=e.dataset.srcset;e.src=e.dataset.src;}}
function step(){if(document.hidden)return;var n=i+1;if(n>=s.length)n=-1;
if(n>=0){load(s[n]);if(!s[n].complete||!s[n].naturalWidth)return;}
i=n;s.forEach(function(e,k){e.classList.toggle('on',k<=i)});if(s[i+1])load(s[i+1]);}
function start(){setTimeout(function(){load(s[0])},2500);setInterval(step,6000);}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
