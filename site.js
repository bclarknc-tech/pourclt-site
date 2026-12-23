(function(){
var m=document.querySelector('.menu'),n=document.querySelector('.nav');
if(m&&n)m.addEventListener('click',function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});
document.querySelectorAll('form.leadform').forEach(function(f){
 f.addEventListener('submit',function(e){
  e.preventDefault();var s=f.querySelector('.formstatus'),b=f.querySelector('button');
  var d={};new FormData(f).forEach(function(v,k){d[k]=typeof v==='string'?v.trim():v});
  d.consent=!!f.querySelector('[name=consent]').checked;d.formType=f.dataset.kind;d.form_type=d.formType;if(d.founding5!==undefined)d.founding5='yes';d.page=location.pathname;
  var nl=f.dataset.kind==='newsletter';
  if(!nl&&(!d.name||d.name.length<2)){s.className='formstatus err';s.textContent='Please add your name.';return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email||'')){s.className='formstatus err';s.textContent='Please add a valid email.';return}
  if(f.querySelector('[name=venue][required]')&&!d.venue){s.className='formstatus err';s.textContent='Please add the venue or business name.';return}
  if(!d.consent){s.className='formstatus err';s.textContent='Please check the box so we can reply.';return}
  b.disabled=true;s.className='formstatus';s.textContent='Sending...';
  fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().then(function(j){return {ok:r.ok&&j.ok}})}).then(function(r){
   if(r.ok){f.reset();s.className='formstatus ok';s.textContent=nl?'You are on the list! Look for the Weekend Pour List on Thursday afternoon.':(d.formType==='venue_claim'?'Thanks! Your venue update is in. We review it and reach out by email if we have questions.':'Thanks! Your message is in. We reply by email, usually within one business day.')}
   else{s.className='formstatus err';s.textContent='Something went wrong. Please check the fields and try again.'}
  }).catch(function(){s.className='formstatus err';s.textContent='Network hiccup. Please try again.'}).finally(function(){b.disabled=false});
 });
});
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[data-venue][data-action]'):null;if(!a)return;
 try{var payload=JSON.stringify({venue:a.getAttribute('data-venue'),action:a.getAttribute('data-action'),page:location.pathname});
  if(navigator.sendBeacon){navigator.sendBeacon('/api/click',new Blob([payload],{type:'application/json'}));}
  else{fetch('/api/click',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true});}}catch(x){}
},true);
})();
