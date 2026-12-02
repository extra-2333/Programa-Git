const LIMITE_MINIMO = 5;
let inventario = [];

document.addEventListener("DOMContentLoaded", () => {
    const sesionActiva = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (!sesionActiva || !usuarioActivo) {
        window.location.href = "iniciar_sesion.html";
        return;
    }

    // Solo vendedor y admin
    if (usuarioActivo.rol !== "vendedor" && usuarioActivo.rol !== "admin") {
        window.location.href = "catalogo.html";
        return;
    }

    cargarInventario();

    const buscar = document.getElementById("buscarInventario");
    if (buscar) buscar.addEventListener("keyup", filtrarInventario);
});

function cargarInventario() {
    let productos = JSON.parse(localStorage.getItem("myProducts")) || [];
    let datos = JSON.parse(localStorage.getItem("inventario")) || [];

    if (datos.length === 0 && productos.length > 0) {
        productos.forEach(function (item) {
            datos.push({
                referencia: item.ref,
                nombre: item.name,
                categoria: item.cat,
                precio: Number(item.price),
                cantidad: 10
            });
        });
        localStorage.setItem("inventario", JSON.stringify(datos));
    }

    inventario = JSON.parse(localStorage.getItem("inventario")) || [];
    renderInventario();
    actualizarAlerta();
}

function guardarInventario() {
    localStorage.setItem("inventario", JSON.stringify(inventario));
}

function obtenerEstado(cantidad) {
    const cant = Number(cantidad);
    if (cant <= 0) return { texto: "Agotado", clase: "estado-agotado" };
    if (cant <= LIMITE_MINIMO) return { texto: "Stock bajo", clase: "estado-bajo" };
    return { texto: "Disponible", clase: "estado-disponible" };
}

function renderInventario() {
    const tbody = document.getElementById("tablaInventario");
    tbody.innerHTML = "";

    inventario.forEach(function (producto, index) {
        const estado = obtenerEstado(producto.cantidad);
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${producto.referencia}</td>
            <td>${producto.nombre}</td>
            <td>${producto.categoria}</td>
            <td>$${Number(producto.precio).toLocaleString()}</td>
            <td>${producto.cantidad}</td>
        `;
        tbody.appendChild(fila);
    });
}

function filtrarInventario() {
    const filtro = document.getElementById("buscarInventario").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaInventario tr");
    filas.forEach(function (fila) {
        const referencia = fila.cells[0].textContent.toLowerCase();
        const nombre = fila.cells[1].textContent.toLowerCase();
        const categoria = fila.cells[2].textContent.toLowerCase();
        if (referencia.includes(filtro) || nombre.includes(filtro) || categoria.includes(filtro)) {
            fila.style.display = "";
        } else {
            fila.style.display = "none";
        }
    });
}

function actualizarAlerta() {
    const mensaje = document.getElementById("mensajeStock");
    const agotados = inventario.filter(item => Number(item.cantidad) <= 0);
    const bajos = inventario.filter(item => Number(item.cantidad) > 0 && Number(item.cantidad) <= LIMITE_MINIMO);

    if (agotados.length === 0 && bajos.length === 0) {
        mensaje.parentElement.classList.add("sin-alerta");
        mensaje.textContent = "Todos los productos tienen existencias suficientes.";
    } else {
        mensaje.parentElement.classList.remove("sin-alerta");
        let texto = "";
        if (agotados.length > 0) texto += "ALERTA: " + agotados.length + (agotados.length === 1 ? " producto sin stock. " : " productos sin stock. ");
        if (bajos.length > 0) texto += "Atención: " + bajos.length + (bajos.length === 1 ? " producto con stock bajo" : " productos con stock bajo") + " (≤" + LIMITE_MINIMO + ").";
        mensaje.textContent = texto;
    }
}

function cambiarStock(index, cambio) {
    let cantidad = parseInt(inventario[index].cantidad) || 0;
    cantidad += cambio;
    if (cantidad < 0) cantidad = 0;
    inventario[index].cantidad = cantidad;
    guardarInventario();
    renderInventario();
    actualizarAlerta();
}

function editarProducto(index) {
    let producto = inventario[index];
    let referencia = prompt("Referencia", producto.referencia);
    if (referencia === null) return;
    let nombre = prompt("Nombre", producto.nombre);
    if (nombre === null) return;
    let categoria = prompt("Categoría", producto.categoria);
    if (categoria === null) return;
    let precio = prompt("Precio", producto.precio);
    if (precio === null) return;
    let cantidad = prompt("Cantidad", producto.cantidad);
    if (cantidad === null) return;

    inventario[index] = {
        referencia, nombre, categoria,
        precio: Number(precio) || 0,
        cantidad: Number(cantidad) || 0
    };
    localStorage.setItem("inventario", JSON.stringify(inventario));

    let productos = JSON.parse(localStorage.getItem("myProducts")) || [];
    let posicion = productos.findIndex(item => item.ref === producto.referencia);
    if (posicion !== -1) {
        productos[posicion] = { ref: referencia, name: nombre, cat: categoria, price: Number(precio) };
    }
    localStorage.setItem("myProducts", JSON.stringify(productos));
    renderInventario();
    actualizarAlerta();
}

function actualizarInventario() {
    window.location.href = "actualizar_inventario.html";
}

window.addEventListener("storage", () => cargarInventario());
setInterval(() => {
    let datos = JSON.parse(localStorage.getItem("inventario")) || [];
    if (JSON.stringify(datos) !== JSON.stringify(inventario)) {
        inventario = datos;
        renderInventario();
        actualizarAlerta();
    }
}, 1000);
