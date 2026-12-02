document.addEventListener("DOMContentLoaded",()=>{

const formRegistro=document.getElementById("form-registro");
const grupoCodigo=document.getElementById("grupo-codigo");
const codigo=document.getElementById("codigo");
const roles=document.getElementsByName("rol");

const codigoAdmin="ADMIN123";
const codigoVendedor="VEND123";

roles.forEach(function(item){

item.addEventListener("change",function(){

if(this.value==="admin"||this.value==="vendedor"){

grupoCodigo.classList.remove("oculto");

}else{

grupoCodigo.classList.add("oculto");
codigo.value="";

}

});

});

formRegistro.addEventListener("submit",function(evento){

evento.preventDefault();

const nombre=document.getElementById("nombre").value.trim();
const apellido=document.getElementById("apellido").value.trim();
const tipoId=document.getElementById("tipo-id").value.trim();
const numeroId=document.getElementById("numero-id").value.trim();
const fechaNacimiento=document.getElementById("fnac").value;
const usuario=document.getElementById("usuario").value.trim();
const password=document.getElementById("password").value;

const rolSeleccionado=document.querySelector('input[name="rol"]:checked').value;

if(!nombre||!apellido||!tipoId||!numeroId||!fechaNacimiento||!usuario||!password){

alert("Completa todos los campos.");
return;

}

const fechaNac=new Date(fechaNacimiento);
const hoy=new Date();

let edad=hoy.getFullYear()-fechaNac.getFullYear();

const mes=hoy.getMonth()-fechaNac.getMonth();

if(mes<0||(mes===0&&hoy.getDate()<fechaNac.getDate())){

edad--;

}

if(edad<18){

alert("Debes ser mayor de edad.");
return;

}

if(password.length<8){

alert("La contraseña debe tener minimo 8 caracteres.");
return;

}

if(rolSeleccionado==="admin"){

if(codigo.value!==codigoAdmin){

alert("Codigo de administrador incorrecto.");
return;

}

}

if(rolSeleccionado==="vendedor"){

if(codigo.value!==codigoVendedor){

alert("Codigo de vendedor incorrecto.");
return;

}

}

let usuarios=JSON.parse(localStorage.getItem("usuarios"))||[];

const existeDocumento=usuarios.find(function(item){

return item.numeroId===numeroId;

});

if(existeDocumento){

alert("El numero de documento ya esta registrado.");
return;

}

const existeUsuario=usuarios.find(function(item){

return item.usuario===usuario;

});

if(existeUsuario){

alert("El nombre de usuario ya existe.");
return;

}

usuarios.push({

nombre:nombre,
apellido:apellido,
tipoId:tipoId,
numeroId:numeroId,
fechaNacimiento:fechaNacimiento,
usuario:usuario,
password:password,
rol:rolSeleccionado

});

localStorage.setItem("usuarios",JSON.stringify(usuarios));

alert("Usuario registrado correctamente.");

formRegistro.reset();

grupoCodigo.classList.add("oculto");

window.location.href="iniciar_sesion.html";

});

});