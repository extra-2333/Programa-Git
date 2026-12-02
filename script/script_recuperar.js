document.addEventListener("DOMContentLoaded",()=>{

const formRecuperar=document.getElementById("form-recuperar");

if(formRecuperar){

formRecuperar.addEventListener("submit",validarRecuperacion);

}

});

function validarRecuperacion(evento){

evento.preventDefault();

const usuario=document.getElementById("usuario").value.trim();
const numeroId=document.getElementById("numero-id").value.trim();
const nuevaClave=document.getElementById("nueva-clave").value;
const confirmarClave=document.getElementById("confirmar-clave").value;
const mensaje=document.getElementById("mensaje");

if(!usuario||!numeroId||!nuevaClave||!confirmarClave){

mensaje.style.color="red";
mensaje.textContent="Completa todos los campos.";

return;

}

if(nuevaClave.length<8){

mensaje.style.color="red";
mensaje.textContent="La contraseña debe tener minimo 8 caracteres.";

return;

}

if(nuevaClave!==confirmarClave){

mensaje.style.color="red";
mensaje.textContent="Las contraseñas no coinciden.";

return;

}

let usuarios=JSON.parse(localStorage.getItem("usuarios"))||[];

const posicion=usuarios.findIndex(function(item){

return item.usuario===usuario&&item.numeroId===numeroId;

});

if(posicion===-1){

mensaje.style.color="red";
mensaje.textContent="No se encontró un usuario con esos datos.";

return;

}

usuarios[posicion].password=nuevaClave;

localStorage.setItem("usuarios",JSON.stringify(usuarios));

mensaje.style.color="green";
mensaje.textContent="Contraseña restablecida. Redirigiendo a inicio de sesión...";

setTimeout(function(){

window.location.href="iniciar_sesion.html";

},1200);

}