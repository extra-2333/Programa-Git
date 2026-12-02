const LIMITE_MINIMO = 5;
let inventario = [];
let indiceActual = -1;

const motivos = {
    entrada: ["Recepción de proveedor", "Devolución de cliente", "Ajuste de inventario"],
    salida: ["Venta", "Producto dañado", "Ajuste de inventario"]
};

document.addEventListener("DOMContentLoaded", () => {
    const sesionActiva = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (!sesionActiva || !usuarioActivo) {
        window.location.href = "iniciar_sesion.html";
        return;
    }

    if (usuarioActivo.rol !== "vendedor" && usuarioActivo.rol !== "admin") {
        window.location.href = "catalogo.html";
        return;
    }

    inventario = JSON.parse(localStorage.getItem("inventario")) || [];

    document.getElementById("listaProductosMov").innerHTML = inventario
        .map(item => `<option value="${item.referencia} · ${item.nombre}">`)
        .join("");

    cargarMotivos();

    document.getElementById("btnBuscarProducto").addEventListener("click", buscarProducto);
    document.getElementById("buscarMovimiento").addEventListener("change", buscarProducto);
    document.getElementById("cantidadMov").addEventListener("input", actualizarVista);
    document.getElementById("btnConfirmarMovimiento").addEventListener("click", confirmarMovimiento);

    document.getElementsByName("tipoMov").forEach(function (opcion) {
        opcion.addEventListener("change", function () {
            cargarMotivos();
            actualizarVista();
        });
    });

    const referencia = new URLSearchParams(window.location.search).get("ref");
    const inicial = referencia ? inventario.findIndex(item => item.referencia === referencia) : (inventario.length > 0 ? 0 : -1);

    seleccionarProducto(inicial);
});

function tipoSeleccionado() {
    return document.querySelector('input[name="tipoMov"]:checked').value;
}

function cargarMotivos() {
    document.getElementById("motivoMov").innerHTML = motivos[tipoSeleccionado()]
        .map(motivo => `<option>${motivo}</option>`)
        .join("");
}

function buscarProducto() {
    const texto = document.getElementById("buscarMovimiento").value.trim().toLowerCase();
    const mensaje = document.getElementById("mensajeMovimiento");

    const posicion = inventario.findIndex(item => {
        const referencia = String(item.referencia).toLowerCase();
        const nombre = String(item.nombre).toLowerCase();
        return texto && (texto === referencia || texto === referencia + " · " + nombre || nombre.includes(texto) || referencia.includes(texto));
    });

    if (posicion === -1) {
        mensaje.style.color = "red";
        mensaje.textContent = "No se encontró el producto.";
        return;
    }

    mensaje.textContent = "";
    seleccionarProducto(posicion);
}

function seleccionarProducto(posicion) {
    indiceActual = posicion;

    const producto = inventario[posicion];

    document.getElementById("conteoSeleccion").textContent = producto ? "1 seleccionado" : "0 seleccionados";
    document.getElementById("movNombre").textContent = producto ? producto.nombre : "Sin producto";
    document.getElementById("movDetalle").textContent = producto ? producto.referencia + " · " + producto.categoria + " · Bodega principal" : "Selecciona un producto";
    document.getElementById("movStock").textContent = producto ? producto.cantidad + " un." : "0 un.";

    if (producto) {
        document.getElementById("buscarMovimiento").value = producto.referencia + " · " + producto.nombre;
    }

    renderMovimientos();
    actualizarVista();
}

function calcularNuevo() {
    const producto = inventario[indiceActual];
    const actual = producto ? Number(producto.cantidad) : 0;
    const cantidad = parseInt(document.getElementById("cantidadMov").value) || 0;
    const nuevo = tipoSeleccionado() === "entrada" ? actual + cantidad : actual - cantidad;

    return { actual, cantidad, nuevo };
}

function actualizarVista() {
    const { actual, cantidad, nuevo } = calcularNuevo();
    const esEntrada = tipoSeleccionado() === "entrada";
    const valido = indiceActual !== -1 && cantidad > 0 && nuevo >= 0;
    const mensaje = document.getElementById("prevMensaje");

    document.getElementById("prevActual").textContent = actual;
    document.getElementById("prevSigno").textContent = esEntrada ? "+" : "−";
    document.getElementById("prevEtiqueta").textContent = esEntrada ? "ENTRADA" : "SALIDA";
    document.getElementById("prevCambio").textContent = cantidad;
    document.getElementById("prevNuevo").textContent = nuevo;

    if (indiceActual === -1) {
        mensaje.textContent = "Selecciona un producto para continuar.";
    } else if (cantidad <= 0) {
        mensaje.textContent = "Ingresa una cantidad mayor a cero.";
    } else if (nuevo < 0) {
        mensaje.textContent = "La salida supera el stock disponible.";
    } else {
        mensaje.textContent = "Movimiento validado. No genera stock negativo.";
    }

    document.getElementById("btnConfirmarMovimiento").disabled = !valido;
}

function renderMovimientos() {
    const lista = document.getElementById("listaMovimientos");
    const producto = inventario[indiceActual];
    const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]")
        .filter(m => producto && m.referencia === producto.referencia)
        .slice(0, 3);

    lista.innerHTML = "";

    if (movimientos.length === 0) {
        lista.innerHTML = '<p class="vacio">Este producto aún no tiene movimientos.</p>';
        return;
    }

    movimientos.forEach(m => {
        const fila = document.createElement("div");
        fila.className = "movimiento";
        fila.innerHTML = `
            <span class="movimiento-icono ${m.tipo}"><span class="icono ${m.tipo === "entrada" ? "i-descarga" : "i-subida"}"></span></span>
            <div><strong>${m.tipo === "entrada" ? "Entrada" : "Salida"}</strong><small>${m.motivo} · ${m.fecha}</small></div>
            <span class="delta ${m.tipo}">${m.tipo === "entrada" ? "+" : "−"}${m.cantidad} ${m.cantidad === 1 ? "unidad" : "unidades"}</span>
        `;
        lista.appendChild(fila);
    });
}

function confirmarMovimiento() {
    const mensaje = document.getElementById("mensajeMovimiento");
    const { cantidad, nuevo } = calcularNuevo();

    if (indiceActual === -1 || cantidad <= 0 || nuevo < 0) {
        mensaje.style.color = "red";
        mensaje.textContent = "Revisa los datos del movimiento.";
        return;
    }

    const producto = inventario[indiceActual];

    inventario[indiceActual].cantidad = nuevo;
    localStorage.setItem("inventario", JSON.stringify(inventario));

    const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]");

    movimientos.unshift({
        referencia: producto.referencia,
        nombre: producto.nombre,
        tipo: tipoSeleccionado(),
        cantidad: cantidad,
        motivo: document.getElementById("motivoMov").value,
        nota: document.getElementById("notaMov").value.trim(),
        fecha: new Date().toLocaleString("es-CO")
    });

    if (movimientos.length > 100) movimientos.length = 100;
    localStorage.setItem("movimientos", JSON.stringify(movimientos));

    mensaje.style.color = "green";
    mensaje.textContent = "Movimiento registrado. Redirigiendo al inventario...";

    setTimeout(function () {
        window.location.href = "inventario.html";
    }, 800);
}
