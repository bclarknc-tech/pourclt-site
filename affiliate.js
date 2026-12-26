(function(){
var c=window.POUR_AFFILIATE||{},ok=function(v){return v&&v.indexOf('YOUR_')!==0};
var add=function(u,q){return u+(u.indexOf('?')>-1?'&':'?')+q};
document.querySelectorAll('a[data-aff]').forEach(function(a){
 var t=a.getAttribute('data-aff'),h=a.getAttribute('href');
 if(t==='viator'&&ok(c.viator_pid))a.href=add(h,'pid='+encodeURIComponent(c.viator_pid)+(ok(c.viator_mcid)?'&mcid='+encodeURIComponent(c.viator_mcid):'')+'&medium=link');
 if(t==='getyourguide'&&ok(c.getyourguide_partner_id))a.href=add(h,'partner_id='+encodeURIComponent(c.getyourguide_partner_id));
 if(t==='fareharbor'){var l=(c.fareharbor_links||{})[a.getAttribute('data-slug')];if(ok(l)&&/^https:\/\//.test(l)){a.href=l;a.hidden=false}}
 if(t==='hotel'){var area=encodeURIComponent(a.getAttribute('data-area'));
  if(c.hotel_program==='stay22'&&ok(c.stay22_aid))a.href='https://www.stay22.com/allez/booking?aid='+encodeURIComponent(c.stay22_aid)+'&address='+area;
  else if(c.hotel_program==='expedia'&&ok(c.expedia_params))a.href='https://www.expedia.com/Hotel-Search?destination='+area+'&'+c.expedia_params;
  else if(c.hotel_program==='booking'&&ok(c.booking_aid))a.href=add(h,'aid='+encodeURIComponent(c.booking_aid));}
});
})();

(function(){
var c=window.POUR_AFFILIATE||{},id=c.adsense_client||'',slots=c.adsense_slots||{};
if(!/^ca-pub-\d{10,}$/.test(id))return;
var used=0;
document.querySelectorAll('.adslot[data-ad]').forEach(function(d){
 var s=slots[d.getAttribute('data-ad')];if(!s||!/^\d+$/.test(s))return;
 var i=document.createElement('ins');i.className='adsbygoogle';i.style.display='block';
 i.setAttribute('data-ad-client',id);i.setAttribute('data-ad-slot',s);i.setAttribute('data-ad-format','auto');i.setAttribute('data-full-width-responsive','true');
 d.appendChild(i);d.hidden=false;used++;(window.adsbygoogle=window.adsbygoogle||[]).push({});
});
if(used){var t=document.createElement('script');t.async=true;t.crossOrigin='anonymous';t.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+id;document.head.appendChild(t);}
})();
