const $=s=>document.querySelector(s),money=v=>v==null?"A confirmar":"$"+v.toLocaleString("es-AR");let wa,db,CATS=[{nombre:"Hamburguesas"},{nombre:"Vacío desmechado",salsa:true},{nombre:"Pollo en cubos",salsa:true}];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
let carro=[];try{carro=JSON.parse(localStorage.getItem("carro"))||[]}catch{}
let cat="Todo";const prod=id=>PRODUCTOS.find(p=>p.id===id),opts=a=>a.map(x=>`<option>${x}</option>`).join("");
const img=p=>`<div class="f"><img src="${esc(p.foto||"img/"+p.id+".webp")}" alt="${esc(p.nombre)}" loading="lazy"></div>`;
function menu(){const q=$("#q").value.toLowerCase();
$("#cats").innerHTML=["Todo",...CATS.map(c=>c.nombre)].map(c=>`<button class="${c===cat?"":"s"}" aria-pressed="${c===cat}" data-cat="${c}">${c}</button>`).join(" ");
$("#grid").innerHTML=PRODUCTOS.filter(p=>p.activo&&(cat==="Todo"||p.cat===cat)&&(p.nombre+p.ing).toLowerCase().includes(q)).sort((a,b)=>!!b.destacado-!!a.destacado).map(p=>`<article>${img(p)}<h3>${p.destacado?"★ ":""}${esc(p.nombre)}</h3><p>${esc([p.descripcion,p.ing].filter(Boolean).join(" "))}</p><strong>${money(p.precio)}</strong>${!CATS.find(c=>c.nombre===p.cat)?.salsa?"":`<select id="s-${p.id}" aria-label="Salsa">${opts(CONFIG.salsas)}</select>`}<input id="c-${p.id}" type="number" min="1" value="1" aria-label="Cantidad"><button data-add="${p.id}">Agregar al pedido</button></article>`).join("")||"<p>No hay resultados. Probá con otra palabra.</p>"}
const total=()=>carro.reduce((t,i)=>t+(prod(i.id).precio||0)*i.n,0);
const totalTxt=()=>!total()&&carro.some(i=>prod(i.id).precio==null)?"A confirmar":money(total())+(carro.some(i=>prod(i.id).precio==null)?" + productos con precio a confirmar":"");
function pintar(){carro=carro.filter(i=>prod(i.id)?.activo);try{localStorage.setItem("carro",JSON.stringify(carro))}catch{}
$("#n").textContent=carro.reduce((t,i)=>t+i.n,0);$("#send").disabled=!carro.length;
$("#items").innerHTML=carro.map((i,x)=>{const p=prod(i.id);return `<div class="it">${img(p)}<span>${p.nombre}${i.salsa?" · "+i.salsa:""}<br>${money(p.precio)}${p.precio?" · subtotal "+money(p.precio*i.n):""}</span><button data-x="${x}" data-d="-1" aria-label="Quitar uno">−</button>${i.n}<button data-x="${x}" data-d="1" aria-label="Sumar uno">+</button><button class="s" data-x="${x}" data-d="0" aria-label="Eliminar">×</button></div>`}).join("")||"<p>Tu carrito está vacío. Sumá algo del menú.</p>";
$("#total").textContent=carro.length?"Total: "+totalTxt():""}
document.addEventListener("click",e=>{const d=e.target.dataset;
if(d.cat){cat=d.cat;menu()}
if(d.add){const id=d.add,salsa=$("#s-"+id)?.value||"",n=Math.max(1,parseInt($("#c-"+id).value)||1),i=carro.find(i=>i.id===id&&i.salsa===salsa);i?i.n+=n:carro.push({id,salsa,n});pintar();$("#toast").textContent="Agregado al pedido";setTimeout(()=>$("#toast").textContent="",1500)}
if(d.x){const i=carro[d.x];i.n=+d.d?i.n+ +d.d:0;if(i.n<1)carro.splice(d.x,1);pintar()}});
$("#q").oninput=menu;$("#open").onclick=$("#open2").onclick=()=>cart.showModal();
$("#clear").onclick=()=>{carro=[];pintar()};
const f=$("#form"),mod=f.elements["Modalidad"],dir=f.elements["Dirección"];
(mod.onchange=()=>{dir.required=mod.value==="Envío";dir.hidden=!dir.required})();
const mensaje=()=>[`Pedido · ${CONFIG.nombre}`,...carro.map(i=>{const p=prod(i.id);return `${i.n} x ${p.nombre}${i.salsa?" (salsa "+i.salsa+")":""}: ${money(p.precio)}${p.precio?" c/u = "+money(p.precio*i.n):""}`}),"Total: "+totalTxt(),...[...new FormData(f)].filter(([k,v])=>v&&(k!=="Dirección"||dir.required)).map(([k,v])=>k+": "+v)].join("\n");
f.onsubmit=e=>{e.preventDefault();if(carro.length)window.open(wa+"?text="+encodeURIComponent(mensaje()),"_blank");db?.from("pedidos").insert({cliente:Object.fromEntries(new FormData(f)),detalle:mensaje(),total:total()}).then(()=>{})};
async function init(){
if(CONFIG.supabaseUrl){db=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);
const [j,c,p]=await Promise.all([db.from("ajustes").select("datos").single(),db.from("categorias").select().order("orden"),db.from("productos").select()]);
if(j.error||c.error||p.error)$("#toast").textContent="No se pudo actualizar el menú: confirmá precios por WhatsApp";
else{Object.assign(CONFIG,j.data.datos);CATS=c.data;PRODUCTOS.splice(0,PRODUCTOS.length,...p.data)}}
wa="https://wa.me/"+CONFIG.whatsapp;$("#wa").href=wa;if(CONFIG.nombre!=="Los Burritos del Gordo")document.title=$("h1").textContent=CONFIG.nombre;
if(CONFIG.historia)$("#nosotros p").textContent=CONFIG.historia;
mod.innerHTML=opts(CONFIG.entregas.map(esc));f.elements["Pago"].innerHTML=opts(CONFIG.pagos.map(esc));mod.onchange();
$("#info").innerHTML=`<a href="${esc(wa)}">WhatsApp +${esc(CONFIG.whatsapp)}</a><br><a href="https://instagram.com/${esc(CONFIG.instagram)}">Instagram @${esc(CONFIG.instagram)}</a><br>${CONFIG.facebook?"Facebook: "+esc(CONFIG.facebook)+"<br>":""}Retiro: ${esc(CONFIG.direccion)}<br>Horarios: ${esc(CONFIG.horarios)}`;
menu();pintar()}
init();
