const CONFIG={supabaseUrl:"",supabaseKey:"", // clave pública "anon"; nunca la service_role
nombre:"Los Burritos del Gordo",whatsapp:"5493482217515",instagram:"los.burritosdelgordo",
direccion:"Calle 109 N° 972", // ojo: el menú de hamburguesas dice "calle 111 nro 84"
horarios:"A confirmar",entregas:["Retiro","Envío"],pagos:["Efectivo","Transferencia"],
salsas:["Guanajuato","Mayo casera","Criolla ahumada","Nayarit","Criolla picante 🌶","Yucatán 🌶"]};
const P=(id,cat,nombre,ing,precio=null)=>({id,cat,nombre,ing,precio,activo:true});
const PRODUCTOS=[];
[["col","Colorada","panceta, cheddar, cebolla morada, aderezo mil islas",14500],
["cla","Clasicona","tomate, lechuga, queso, mostaza, ketchup",14500],
["gor","Gordo","panceta, cheddar",14000]].forEach(([k,n,i,d])=>["simple","doble","triple"].forEach((t,x)=>
PRODUCTOS.push(P(k+(x+1),"Hamburguesas",n+" "+t,["Bife casero","Doble bife casero","Triple bife casero"][x]+", "+i+". Con papas.",[10000,d,16000][x]))));
[["arroz","arroz"],["choclo","choclo"],["cebolla","cebolla"]].forEach(([k])=>{const s=k.slice(0,3);
PRODUCTOS.push(P("car"+s.replace("arr","roz"),"Vacío desmechado","Carne y "+k,"Vacío desmechado, cebolla, morrón, cebolla de verdeo."),
P("pol"+s.replace("arr","arr"),"Pollo en cubos","Pollo y "+k,"Pollo en cubos, cebolla caramelizada, crema de leche, mostaza."))});
