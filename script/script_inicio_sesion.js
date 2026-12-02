document.addEventListener("DOMContentLoaded", () => {

    const formLogin = document.getElementById("form-login");

    if (formLogin) {
        formLogin.addEventListener("submit", validarLogin);
    }
});

function validarLogin(evento) {
    evento.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const clave = document.getElementById("clave").value;
    const mensaje = document.getElementById("mensaje");

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuarioEncontrado = usuarios.find(function (item) {
        return item.usuario === usuario && item.password === clave;
    });

    if (usuarioEncontrado) {
        localStorage.setItem("sesionActiva", "true");
        localStorage.setItem("usuarioActivo", JSON.stringify(usuarioEncontrado));

        mensaje.style.color = "green";
        mensaje.textContent = "Inicio de sesión exitoso. Redirigiendo...";

        setTimeout(function () {
            window.location.href = "inicio.html";
        }, 800);
    } else {
        mensaje.style.color = "red";
        mensaje.textContent = "Usuario o contraseña incorrectos.";
    }
}
