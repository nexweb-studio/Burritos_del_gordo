(()=>{const q=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),nav=q("nav"),b=q("#burger"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const menuMovil=v=>{nav.classList.toggle("open",v);b.setAttribute("aria-expanded",v)};
b.onclick=()=>menuMovil(!nav.classList.contains("open"));nav.onclick=()=>menuMovil(false);
addEventListener("scroll",()=>{const y=scrollY,max=document.body.scrollHeight-innerHeight;q("header").classList.toggle("on",y>40);q("#bar").style.scale=(max?y/max:0)+" 1";if(!calm&&y<innerHeight)q("[data-p]").style.translate="0 "+y*.18+"px"},{passive:true});
const rev=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");rev.unobserve(e.target)}}),{threshold:.08});
const watch=()=>all("#grid article:not(.r),.r:not(.in)").forEach(el=>{el.classList.add("r");rev.observe(el)});
new MutationObserver(watch).observe(q("#grid"),{childList:true});watch();
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)all("nav a").forEach(a=>a.classList.toggle("act",a.hash==="#"+e.target.id))}),{rootMargin:"-45% 0px -50%"});
all("section[id]").forEach(s=>spy.observe(s))})();
