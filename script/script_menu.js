document.addEventListener("DOMContentLoaded", () => {

    const menu = document.querySelector(".contenedor-desplegable");
    const menuLogo = document.querySelector(".contenedor-logo-desplegable");
    const lista = document.querySelector(".lista-desplegable-logo");
    const contenido = document.querySelector(".contenido-principal");
    const fijo = document.body.classList.contains("menu-fijo");

    if (menu) {
        menu.addEventListener("click", function (evento) {
            evento.stopPropagation();
            menu.classList.toggle("activado");
            if (menuLogo) menuLogo.classList.remove("activado");
        });
    }

    if (menuLogo) {
        menuLogo.addEventListener("click", function (evento) {
            evento.stopPropagation();
            menuLogo.classList.toggle("activado");
            if (menu) menu.classList.remove("activado");
            ajustarTexto();
        });
    }

    document.addEventListener("click", function () {
        if (menu) menu.classList.remove("activado");
        if (menuLogo) menuLogo.classList.remove("activado");
        if (contenido && !fijo) contenido.style.marginLeft = "0px";
    });

    function ajustarTexto() {
        if (!contenido || !lista || !menuLogo || fijo) return;
        if (menuLogo.classList.contains("activado")) {
            contenido.style.marginLeft = lista.offsetWidth + "px";
        } else {
            contenido.style.marginLeft = "0px";
        }
    }

    if (menuLogo) {
        const observer = new MutationObserver(ajustarTexto);
        observer.observe(menuLogo, { attributes: true, attributeFilter: ["class"] });
    }

    const listaPublica = document.getElementById("publico");
    const listaPrivada = document.getElementById("privado");
    const sesion = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (listaPublica && listaPrivada) {
        listaPublica.classList.toggle("oculto", sesion);
        listaPrivada.classList.toggle("oculto", !sesion);
    }

    const lateralCatalogo = document.getElementById("lateral-catalogo");
    const lateralInventario = document.getElementById("lateral-inventario");
    const lateralVentas = document.getElementById("lateral-ventas");
    const lateralReportes = document.getElementById("lateral-reportes");
    const menuConfiguracion = document.getElementById("menu-configuracion");

    // Por defecto ocultar todo lo restringido
    if (lateralCatalogo) lateralCatalogo.style.display = "none";
    if (lateralInventario) lateralInventario.style.display = "none";
    if (lateralVentas) lateralVentas.style.display = "none";
    if (lateralReportes) lateralReportes.style.display = "none";
    if (menuConfiguracion) menuConfiguracion.style.display = "none";

    if (usuarioActivo && sesion) {
        const rol = usuarioActivo.rol;

        // Catálogo: los 3 roles
        if (rol === "general" || rol === "vendedor" || rol === "admin") {
            if (lateralCatalogo) lateralCatalogo.style.display = "";
        }

        // Inventario (gestión): vendedor y admin
        if (rol === "vendedor" || rol === "admin") {
            if (lateralInventario) lateralInventario.style.display = "";
        }

        // Venta: vendedor y admin
        if (rol === "vendedor" || rol === "admin") {
            if (lateralVentas) lateralVentas.style.display = "";
        }

        // Reporte y Configuración: solo admin
        if (rol === "admin") {
            if (lateralReportes) lateralReportes.style.display = "";
            if (menuConfiguracion) menuConfiguracion.style.display = "";
        }
    }

    const enlaceProductos = document.getElementById("lateral-productos");
    if (enlaceProductos && usuarioActivo && sesion && usuarioActivo.rol === "general") {
        enlaceProductos.setAttribute("href", "catalogo.html");
    }

    const marcas = {
        admin: ["ADMIN", "Panel administrativo"],
        vendedor: ["VENDEDOR", "Punto de venta"],
        general: ["USUARIO", "Consulta de productos"]
    };
    const marca = usuarioActivo && sesion ? marcas[usuarioActivo.rol] : null;
    const marcaTitulo = document.getElementById("marcaTitulo");
    const marcaSub = document.getElementById("marcaSub");
    if (marcaTitulo) marcaTitulo.textContent = marca ? marca[0] : "SGIV";
    if (marcaSub) marcaSub.textContent = marca ? marca[1] : "Sistema de gestión";

    const nombreLateral = document.getElementById("nombreLateral");
    const estadoLateral = document.getElementById("estadoLateral");
    if (nombreLateral) nombreLateral.textContent = usuarioActivo && sesion ? (usuarioActivo.nombre || usuarioActivo.usuario) : "Invitado";
    if (estadoLateral) estadoLateral.textContent = sesion ? "Sesión activa" : "Sin sesión";

    const btnCerrar = document.getElementById("btn-cerrar");
    if (btnCerrar) {
        btnCerrar.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.removeItem("sesionActiva");
            localStorage.removeItem("usuarioActivo");
            window.location.href = "inicio.html";
        });
    }

    const opcionesMenu = document.querySelectorAll(".lista-desplegable-logo a");
    opcionesMenu.forEach(opcion => {
        opcion.addEventListener("click", function () {
            opcionesMenu.forEach(item => item.classList.remove("activo"));
            this.classList.add("activo");
        });
    });
});
