let usuariosRegistrados=[];

document.addEventListener("DOMContentLoaded",()=>{

const sesionActiva=localStorage.getItem("sesionActiva")==="true";

const usuarioActivo=JSON.parse(localStorage.getItem("usuarioActivo"));

if(!sesionActiva||!usuarioActivo){

window.location.href="iniciar_sesion.html";

return;

}

if(usuarioActivo.rol!=="admin"){

window.location.href="inicio.html";

return;

}

cargarUsuarios();

const buscar=document.getElementById("buscarUsuario");

if(buscar){

buscar.addEventListener("keyup",filtrarUsuarios);

}

});

function cargarUsuarios(){

usuariosRegistrados=JSON.parse(localStorage.getItem("usuarios"))||[];

renderUsuarios();

}

function renderUsuarios(){

const tbody=document.getElementById("tablaUsuarios");

tbody.innerHTML="";

const usuarioActivo=JSON.parse(localStorage.getItem("usuarioActivo"));

usuariosRegistrados.forEach(function(usuario,index){

const fila=document.createElement("tr");

const esUsuarioActual=usuarioActivo&&usuarioActivo.numeroId===usuario.numeroId;

fila.innerHTML=`

<td>${usuario.usuario}</td>

<td>${usuario.nombre}</td>

<td>${usuario.apellido}</td>

<td>${usuario.numeroId}</td>

<td class="rol-${usuario.rol}">${usuario.rol}</td>

<td class="acciones">

<button class="btn-eliminar" onclick="eliminarUsuario(${index})" ${esUsuarioActual?"disabled title=\"No puedes eliminar tu propia cuenta\"":""}>Eliminar</button>

</td>

`;

tbody.appendChild(fila);

});

}

function filtrarUsuarios(){

const filtro=document.getElementById("buscarUsuario").value.toLowerCase();

const filas=document.querySelectorAll("#tablaUsuarios tr");

filas.forEach(function(fila){

const usuario=fila.cells[0].textContent.toLowerCase();
const nombre=fila.cells[1].textContent.toLowerCase();
const apellido=fila.cells[2].textContent.toLowerCase();
const documento=fila.cells[3].textContent.toLowerCase();

if(usuario.includes(filtro)||nombre.includes(filtro)||apellido.includes(filtro)||documento.includes(filtro)){

fila.style.display="";

}else{

fila.style.display="none";

}

});

}

function eliminarUsuario(index){

const mensaje=document.getElementById("mensajeConfiguracion");

const usuario=usuariosRegistrados[index];

if(!confirm("¿Eliminar al usuario \""+usuario.usuario+"\"? Esta acción no se puede deshacer.")){

return;

}

usuariosRegistrados.splice(index,1);

localStorage.setItem("usuarios",JSON.stringify(usuariosRegistrados));

renderUsuarios();

mensaje.style.color="green";
mensaje.textContent="Usuario eliminado correctamente.";

}