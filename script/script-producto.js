let products=[];

document.addEventListener("DOMContentLoaded",()=>{

const savedProducts=localStorage.getItem("myProducts");

if(savedProducts){

products=JSON.parse(savedProducts);

}else{

products=[
{ref:"REF001",name:"Camiseta",cat:"Ropa",price:"25000"},
{ref:"REF002",name:"Zapatos",cat:"Calzado",price:"60000"}
];

guardarLocal();

}

renderTable();

document.querySelector("#producto-Tabla tbody").addEventListener("click",function(e){

let fila=e.target.closest("tr");

if(!fila)return;

document.querySelectorAll("#producto-Tabla tbody tr").forEach(function(item){

item.classList.remove("selected");

});

fila.classList.add("selected");

});

document.getElementById("searchInput").addEventListener("keyup",function(){

let filtro=this.value.toLowerCase();

document.querySelectorAll("#producto-Tabla tbody tr").forEach(function(fila){

let referencia=fila.cells[0].textContent.toLowerCase();
let categoria=fila.cells[1].textContent.toLowerCase();
let nombre=fila.cells[2].textContent.toLowerCase();

if(referencia.includes(filtro)||nombre.includes(filtro)||categoria.includes(filtro)){

fila.style.display="";

}else{

fila.style.display="none";

}

});

});

});

function guardarLocal(){

localStorage.setItem("myProducts",JSON.stringify(products));

}

function renderTable(){

const tbody=document.querySelector("#producto-Tabla tbody");

tbody.innerHTML="";

products.forEach(function(producto,index){

let fila=document.createElement("tr");

fila.setAttribute("data-index",index);

fila.innerHTML=`
<td>${producto.ref}</td>
<td>${producto.cat}</td>
<td>${producto.name}</td>
<td>$${Number(producto.price).toLocaleString()}</td>
<td><div class="acciones"><button class="btn-editar" onclick="editarProducto(${index})"><span class="icono i-lapiz"></span>Editar</button><button class="btn-eliminar" onclick="eliminarProducto(${index})"><span class="icono i-basura"></span>Eliminar</button></div></td>
`;

tbody.appendChild(fila);

});

document.getElementById("conteoProductos").textContent=products.length+" productos listos para revisión y actualización.";

}

function abrirForm(){

window.location.href="producto_form.html";

}

function actualizarInventario(){

let inventario=JSON.parse(localStorage.getItem("inventario"))||[];

products.forEach(function(item){

const existe=inventario.find(function(prod){

return prod.referencia===item.ref;

});

if(!existe){

inventario.push({

referencia:item.ref,
nombre:item.name,
categoria:item.cat,
precio:Number(item.price),
cantidad:10

});

}

});

inventario=inventario.filter(function(item){

return products.some(function(prod){

return prod.ref===item.referencia;

});

});

localStorage.setItem("inventario",JSON.stringify(inventario));

}

function eliminarProducto(indiceFila){

let indice=indiceFila;

if(indice===undefined){

const fila=document.querySelector("#producto-Tabla tbody tr.selected");

if(!fila){

alert("Seleccione un producto.");

return;

}

indice=Number(fila.getAttribute("data-index"));

}

products.splice(indice,1);

guardarLocal();

actualizarInventario();

renderTable();

}

function editarProducto(indice){

window.location.href="producto_form.html?ref="+encodeURIComponent(products[indice].ref);

}

window.addEventListener("storage",function(){

const datos=JSON.parse(localStorage.getItem("myProducts"))||[];

if(JSON.stringify(datos)!==JSON.stringify(products)){

products=datos;

renderTable();

}

});

setInterval(function(){

const datos=JSON.parse(localStorage.getItem("myProducts"))||[];

if(JSON.stringify(datos)!==JSON.stringify(products)){

products=datos;

renderTable();

}

},1000);