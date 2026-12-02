document.addEventListener("DOMContentLoaded",()=>{

const sesionActiva=localStorage.getItem("sesionActiva")==="true";

if(!sesionActiva){

window.location.href="iniciar_sesion.html";

return;

}

const usuarioActivo=JSON.parse(localStorage.getItem("usuarioActivo"));

if(!usuarioActivo){

window.location.href="iniciar_sesion.html";

return;

}

cargarDatosPerfil(usuarioActivo);

const btnEditar=document.getElementById("btnEditarPerfil");
const btnGuardar=document.getElementById("btnGuardarPerfil");
const btnCerrar=document.getElementById("btnCerrarSesionPerfil");

if(btnEditar){

btnEditar.addEventListener("click",function(){

activarEdicion();

});

}

if(btnGuardar){

btnGuardar.addEventListener("click",function(){

guardarPerfil();

});

}

if(btnCerrar){

btnCerrar.addEventListener("click",function(e){

e.preventDefault();

localStorage.removeItem("sesionActiva");
localStorage.removeItem("usuarioActivo");

window.location.href="inicio.html";

});

}

});

function cargarDatosPerfil(usuario){

document.getElementById("verNombre").textContent=usuario.nombre||"";
document.getElementById("verApellido").textContent=usuario.apellido||"";
document.getElementById("verTipoId").textContent=usuario.tipoId||"";
document.getElementById("verNumeroId").textContent=usuario.numeroId||"";
document.getElementById("verFechaNacimiento").textContent=usuario.fechaNacimiento||"";
document.getElementById("verUsuario").textContent=usuario.usuario||"";
document.getElementById("verRol").textContent=usuario.rol||"";

document.getElementById("editNombre").value=usuario.nombre||"";
document.getElementById("editApellido").value=usuario.apellido||"";

}

function activarEdicion(){

document.getElementById("verNombre").classList.add("oculto");
document.getElementById("verApellido").classList.add("oculto");

document.getElementById("editNombre").classList.remove("oculto");
document.getElementById("editApellido").classList.remove("oculto");

document.getElementById("btnEditarPerfil").classList.add("oculto");
document.getElementById("btnGuardarPerfil").classList.remove("oculto");

}

function guardarPerfil(){

const nuevoNombre=document.getElementById("editNombre").value.trim();
const nuevoApellido=document.getElementById("editApellido").value.trim();
const mensaje=document.getElementById("mensajePerfil");

if(!nuevoNombre||!nuevoApellido){

mensaje.style.color="red";
mensaje.textContent="Los campos no pueden estar vacíos.";

return;

}

let usuarioActivo=JSON.parse(localStorage.getItem("usuarioActivo"));

usuarioActivo.nombre=nuevoNombre;
usuarioActivo.apellido=nuevoApellido;

localStorage.setItem("usuarioActivo",JSON.stringify(usuarioActivo));

let usuarios=JSON.parse(localStorage.getItem("usuarios"))||[];

const posicion=usuarios.findIndex(function(item){

return item.numeroId===usuarioActivo.numeroId;

});

if(posicion!==-1){

usuarios[posicion].nombre=nuevoNombre;
usuarios[posicion].apellido=nuevoApellido;

localStorage.setItem("usuarios",JSON.stringify(usuarios));

}

document.getElementById("verNombre").textContent=nuevoNombre;
document.getElementById("verApellido").textContent=nuevoApellido;

document.getElementById("verNombre").classList.remove("oculto");
document.getElementById("verApellido").classList.remove("oculto");

document.getElementById("editNombre").classList.add("oculto");
document.getElementById("editApellido").classList.add("oculto");

document.getElementById("btnEditarPerfil").classList.remove("oculto");
document.getElementById("btnGuardarPerfil").classList.add("oculto");

mensaje.style.color="green";
mensaje.textContent="Datos actualizados correctamente.";

}