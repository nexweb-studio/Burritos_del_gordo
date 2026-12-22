const $=s=>document.querySelector(s),say=t=>$("#msg").textContent=t;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
if(!CONFIG.supabaseUrl){say("Falta conectar Supabase: seguí los pasos del README.");$("#login").hidden=true}
const db=CONFIG.supabaseUrl&&supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey);
const ESTADOS=["nuevo","en preparación","entregado","cancelado"];
let tab="Resumen",filtro="",cats=[],prods=[],peds=[],cfg={};
const ok=r=>{if(r.error){say("Error: "+r.error.message);throw r.error}return r.data};
const field=(n,v,l,t="text")=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${t==="checkbox"&&v?"checked":""}></label><br>`;
const prodForm=p=>`<form data-t="prod" data-id="${esc(p.id)}">${field("nombre",p.nombre,"Nombre")}${field("descripcion",p.descripcion,"Descripción")}${field("ing",p.ing,"Ingredientes")}${field("precio",p.precio,"Precio ARS (vacío = a confirmar)","number")}<label>Categoría <select name="cat">${cats.map(c=>`<option ${c.nombre===p.cat?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select></label><br>${field("activo",p.activo??true,"Activo","checkbox")}${field("destacado",p.destacado,"Destacado","checkbox")}<label>Foto<input name="file" type="file" accept="image/*"></label><button>Guardar</button> ${p.id?`<button type="button" data-del="productos" data-key="id" data-v="${esc(p.id)}">Eliminar</button>`:""}</form>`;
const catForm=c=>`<form data-t="cat" data-id="${esc(c.nombre)}" class="card">${field("nombre",c.nombre,"Categoría")}${field("orden",c.orden??0,"Orden","number")}${field("salsa",c.salsa,"Lleva salsa a elección","checkbox")}<button>Guardar</button> ${c.nombre?`<button type="button" data-del="categorias" data-key="nombre" data-v="${esc(c.nombre)}">Eliminar</button>`:""}</form>`;
const KEYS=["nombre","whatsapp","direccion","horarios","instagram","facebook","historia"],LISTS=["entregas","pagos","salsas"];
const views={
Resumen:()=>`<div class="card">Productos: ${prods.length}\nActivos: ${prods.filter(p=>p.activo).length}\nCategorías: ${cats.length}\nPedidos: ${peds.length}</div>`,
Productos:()=>`<details><summary>+ Nuevo producto</summary>${prodForm({})}</details>`+prods.map(p=>`<details><summary>${esc(p.nombre)} · ${p.precio==null?"sin precio":"$"+p.precio}</summary>${prodForm(p)}</details>`).join(""),
Categorías:()=>cats.map(catForm).join("")+catForm({}),
Pedidos:()=>`<select id="filtro"><option value="">Todos</option>${ESTADOS.map(e=>`<option ${e===filtro?"selected":""}>${e}</option>`).join("")}</select>`+peds.filter(o=>!filtro||o.estado===filtro).map(o=>`<div class="card">${new Date(o.creado).toLocaleString("es-AR")}\n${esc(o.detalle)}\n<select data-ped="${o.id}">${ESTADOS.map(e=>`<option ${e===o.estado?"selected":""}>${e}</option>`).join("")}</select></div>`).join(""),
Configuración:()=>`<form data-t="cfg">${KEYS.map(k=>field(k,cfg[k]??CONFIG[k],k)).join("")}${LISTS.map(k=>field(k,(cfg[k]??CONFIG[k]).join(", "),k+" (separados por coma)")).join("")}<button>Guardar</button></form>`};
function paint(){$("nav").innerHTML=Object.keys(views).map(t=>`<button data-tab="${t}">${t}</button> `).join("");$("#view").innerHTML=views[tab]()}
async function load(){
const user=(await db.auth.getUser()).data.user;$("#app").hidden=!user;$("#login").hidden=!!user;if(!user)return;
if(!ok(await db.rpc("es_admin"))){say("Este usuario no es administrador.");await db.auth.signOut();return load()}
cats=ok(await db.from("categorias").select().order("orden"));prods=ok(await db.from("productos").select().order("nombre"));
peds=ok(await db.from("pedidos").select().order("creado",{ascending:false}).limit(200));cfg=ok(await db.from("ajustes").select("datos").single()).datos;paint()}
$("#login").onsubmit=async e=>{e.preventDefault();ok(await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target))));say("");load()};
$("#out").onclick=async()=>{await db.auth.signOut();load()};
document.onclick=async e=>{const d=e.target.dataset;if(d.tab){tab=d.tab;paint()}
if(d.del&&confirm("¿Eliminar definitivamente?")){ok(await db.from(d.del).delete().eq(d.key,d.v));load()}};
document.onchange=async e=>{if(e.target.id==="filtro"){filtro=e.target.value;paint()}
if(e.target.dataset.ped){ok(await db.from("pedidos").update({estado:e.target.value}).eq("id",e.target.dataset.ped));load()}};
document.addEventListener("submit",async e=>{const f=e.target,t=f.dataset.t;if(!t)return;e.preventDefault();
const v=Object.fromEntries(new FormData(f)),id=f.dataset.id,btn=e.submitter;btn.disabled=true;say("Guardando…");
try{if(t==="prod"){const file=v.file;delete v.file;v.precio=v.precio===""?null:+v.precio;v.activo=!!v.activo;v.destacado=!!v.destacado;
if(file?.size){const path=Date.now()+"."+file.name.split(".").pop();ok(await db.storage.from("fotos").upload(path,file));v.foto=db.storage.from("fotos").getPublicUrl(path).data.publicUrl}
ok(id?await db.from("productos").update(v).eq("id",id):await db.from("productos").insert(v))}
if(t==="cat"){v.orden=+v.orden;v.salsa=!!v.salsa;ok(id?await db.from("categorias").update(v).eq("nombre",id):await db.from("categorias").insert(v))}
if(t==="cfg"){LISTS.forEach(k=>v[k]=v[k].split(",").map(x=>x.trim()).filter(Boolean));ok(await db.from("ajustes").update({datos:v}).eq("id",1))}
await load();say("Guardado")}finally{btn.disabled=false}});
if(db)load();
