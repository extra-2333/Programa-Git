let carrito = [];
let productoSeleccionado = null;
let metodoPago = "Efectivo";

// Valores controlados por el teclado numérico (modos QTY / DISC / PRICE)
let modoTeclado = "cantidad";
let valores = { cantidad: "1", descuento: "0", precio: "" };

document.addEventListener("DOMContentLoaded", () => {
    const sesionActiva = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (!sesionActiva || !usuarioActivo) {
        window.location.href = "iniciar_sesion.html";
        return;
    }
    if (usuarioActivo.rol !== "vendedor" && usuarioActivo.rol !== "admin") {
        window.location.href = "inicio.html";
        return;
    }

    cargarListaProductos();
    renderUltimasVentas();

    document.getElementById("buscarProductoVenta")?.addEventListener("keyup", filtrarListaProductos);

    // Método de pago
    document.querySelectorAll(".metodo-pago").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".metodo-pago").forEach(b => b.classList.remove("activo"));
            this.classList.add("activo");
            metodoPago = this.dataset.metodo;
        });
    });

    // Modos del teclado (QTY / DISC / PRICE)
    document.querySelectorAll(".modo-btn").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".modo-btn").forEach(b => b.classList.remove("activo"));
            this.classList.add("activo");
            modoTeclado = this.dataset.modo;
            document.getElementById("pantallaTeclado").value = valores[modoTeclado];
            document.getElementById("etiquetaModo").textContent = this.textContent === "QTY" ? "Cantidad" : this.textContent === "DISC" ? "Descuento" : "Precio";
        });
    });

    document.querySelectorAll(".descuento-rapido").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".descuento-rapido").forEach(b => b.classList.remove("activo"));
            this.classList.add("activo");
            valores.descuento = this.dataset.descuento;
            if (modoTeclado === "descuento") document.getElementById("pantallaTeclado").value = valores.descuento;
            actualizarTotales();
        });
    });

    // Teclas numéricas
    document.querySelectorAll(".tecla[data-tecla]").forEach(tecla => {
        tecla.addEventListener("click", function () {
            const digito = this.dataset.tecla;
            let actual = valores[modoTeclado];
            if (digito === "." && actual.includes(".")) return;
            if (actual === "0" && digito !== ".") actual = digito;
            else actual += digito;
            valores[modoTeclado] = actual;
            document.getElementById("pantallaTeclado").value = actual;
        });
    });

    document.getElementById("btnBorrarTecla")?.addEventListener("click", () => {
        let actual = valores[modoTeclado];
        actual = actual.slice(0, -1) || "0";
        valores[modoTeclado] = actual;
        document.getElementById("pantallaTeclado").value = actual;
    });

    document.getElementById("btnLimpiarTecla")?.addEventListener("click", () => {
        const porDefecto = modoTeclado === "cantidad" ? "1" : "0";
        valores[modoTeclado] = porDefecto;
        document.getElementById("pantallaTeclado").value = porDefecto;
    });

    document.getElementById("referenciaDescuento")?.addEventListener("change", actualizarTotales);

    document.getElementById("btnRegistrarVenta")?.addEventListener("click", confirmarVenta);
    document.getElementById("btnCancelarVenta")?.addEventListener("click", cancelarVenta);
});

function obtenerInventario() {
    return JSON.parse(localStorage.getItem("inventario") || "[]");
}
function guardarInventario(inv) {
    localStorage.setItem("inventario", JSON.stringify(inv));
}
function obtenerVentas() {
    return JSON.parse(localStorage.getItem("ventas") || "[]");
}
function guardarVentas(v) {
    localStorage.setItem("ventas", JSON.stringify(v));
}

function cargarListaProductos() {
    const cont = document.getElementById("listaProductosVenta");
    if (!cont) return;
    const inventario = obtenerInventario();
    cont.innerHTML = "";

    inventario.forEach((item, index) => {
        if (Number(item.cantidad) <= 0) return;
        const div = document.createElement("div");
        div.className = "producto-item";
        div.dataset.index = index;
        div.innerHTML = `
            <div class="info">
                <span class="nombre">${item.nombre}</span>
                <span class="meta">${item.referencia} · Stock: ${item.cantidad}</span>
            </div>
            <span class="precio">$${Number(item.precio).toLocaleString()}</span>
        `;
        div.addEventListener("click", () => seleccionarProducto(index, div));
        cont.appendChild(div);
    });
}

function filtrarListaProductos() {
    const filtro = (document.getElementById("buscarProductoVenta").value || "").toLowerCase();
    document.querySelectorAll(".producto-item").forEach(el => {
        const texto = el.textContent.toLowerCase();
        el.style.display = texto.includes(filtro) ? "" : "none";
    });
}

function seleccionarProducto(index, el) {
    document.querySelectorAll(".producto-item").forEach(e => e.classList.remove("seleccionado"));
    el.classList.add("seleccionado");
    productoSeleccionado = index;

    // La cantidad la controla el teclado numérico en modo QTY
    const cantidad = parseInt(valores.cantidad) || 1;
    agregarAlCarrito(index, cantidad);
}

function agregarAlCarrito(index, cantidad) {
    const inventario = obtenerInventario();
    const prod = inventario[index];
    if (!prod || Number(prod.cantidad) < cantidad) {
        const mensaje = document.getElementById("mensajeVenta");
        mensaje.style.color = "red";
        mensaje.textContent = "Stock insuficiente.";
        return;
    }

    // Modo PRICE permite anular manualmente el precio unitario en el punto de venta
    const precioManual = modoTeclado === "precio" && valores.precio ? Number(valores.precio) : null;
    const precioFinal = precioManual !== null && precioManual > 0 ? precioManual : Number(prod.precio);

    const existente = carrito.find(c => c.index === index);
    if (existente) {
        if (existente.cantidad + cantidad > Number(prod.cantidad)) {
            document.getElementById("mensajeVenta").style.color = "red";
            document.getElementById("mensajeVenta").textContent = "Stock insuficiente.";
            return;
        }
        existente.cantidad += cantidad;
    } else {
        carrito.push({
            index,
            referencia: prod.referencia,
            nombre: prod.nombre,
            precio: precioFinal,
            cantidad
        });
    }
    renderCarrito();
    document.getElementById("mensajeVenta").textContent = "";
}

function obtenerPorcentajeDescuento() {
    const valor = parseFloat(valores.descuento) || 0;
    if (valor < 0) return 0;
    if (valor > 100) return 100;
    return valor;
}

function renderCarrito() {
    const cont = document.getElementById("carritoItems");
    if (carrito.length === 0) {
        cont.innerHTML = '<p class="carrito-vacio">No hay productos agregados</p>';
    } else {
        let html = "";
        carrito.forEach((item, i) => {
            const sub = item.precio * item.cantidad;
            html += `
                <div class="carrito-linea">
                    <span>${item.nombre} x${item.cantidad}</span>
                    <span>$${sub.toLocaleString()} <button class="quitar" onclick="quitarDelCarrito(${i})">×</button></span>
                </div>
            `;
        });
        cont.innerHTML = html;
    }
    actualizarTotales();
}

function actualizarTotales() {
    const subtotal = carrito.reduce((s, item) => s + item.precio * item.cantidad, 0);
    const porcentaje = obtenerPorcentajeDescuento();
    const descuentoMonto = Math.round(subtotal * (porcentaje / 100));
    const total = subtotal - descuentoMonto;

    document.getElementById("subtotalVenta").textContent = "$" + subtotal.toLocaleString();
    document.getElementById("descuentoVenta").textContent = "$" + descuentoMonto.toLocaleString() + (porcentaje > 0 ? " (" + porcentaje + "%)" : "");
    document.getElementById("etiquetaDescuento").textContent = porcentaje + "%";
    document.getElementById("totalVenta").textContent = "$" + total.toLocaleString();
}

function quitarDelCarrito(i) {
    carrito.splice(i, 1);
    renderCarrito();
}

function cancelarVenta() {
    carrito = [];
    productoSeleccionado = null;
    valores = { cantidad: "1", descuento: "0", precio: "" };
    document.querySelectorAll(".descuento-rapido").forEach(b => b.classList.remove("activo"));
    document.getElementById("pantallaTeclado").value = valores[modoTeclado] || "1";
    document.getElementById("referenciaDescuento").value = "";
    document.querySelectorAll(".producto-item").forEach(e => e.classList.remove("seleccionado"));
    renderCarrito();
    document.getElementById("mensajeVenta").textContent = "";
}

function confirmarVenta() {
    const mensaje = document.getElementById("mensajeVenta");
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo"));

    if (carrito.length === 0) {
        mensaje.style.color = "red";
        mensaje.textContent = "Agregue al menos un producto.";
        return;
    }

    const inventario = obtenerInventario();

    // Validar stock de todos
    for (const item of carrito) {
        if (item.cantidad > Number(inventario[item.index].cantidad)) {
            mensaje.style.color = "red";
            mensaje.textContent = "Stock insuficiente para: " + item.nombre;
            return;
        }
    }

    const porcentajeDescuento = obtenerPorcentajeDescuento();
    const referenciaDescuento = document.getElementById("referenciaDescuento").value.trim();

    // Descontar stock y registrar cada línea (con descuento aplicado proporcionalmente)
    const ventas = obtenerVentas();
    const fecha = new Date().toLocaleString("es-CO");
    let totalGeneral = 0;
    const lineasComprobante = [];

    const subtotalVenta = carrito.reduce((s, item) => s + item.precio * item.cantidad, 0);

    carrito.forEach(item => {
        inventario[item.index].cantidad = Number(inventario[item.index].cantidad) - item.cantidad;
        const totalLinea = Math.round(item.precio * item.cantidad * (1 - porcentajeDescuento / 100));
        totalGeneral += totalLinea;
        lineasComprobante.push({ ...item, total: totalLinea });

        ventas.unshift({
            fecha,
            referencia: item.referencia,
            nombre: item.nombre,
            cantidad: item.cantidad,
            precioUnitario: item.precio,
            total: totalLinea,
            vendedor: usuarioActivo.usuario,
            metodoPago,
            descuento: porcentajeDescuento,
            referenciaDescuento
        });
    });

    if (ventas.length > 100) ventas.length = 100;
    guardarInventario(inventario);
    guardarVentas(ventas);

    mensaje.style.color = "green";
    mensaje.textContent = "Venta registrada (" + metodoPago + "). Total: $" + totalGeneral.toLocaleString();

    localStorage.setItem("ultimaVenta", JSON.stringify({
        id: "VT-" + String(Date.now()).slice(-5),
        transaccion: Math.random().toString(16).slice(2, 9).toUpperCase(),
        fecha,
        vendedor: usuarioActivo.usuario,
        metodo: metodoPago,
        lineas: lineasComprobante,
        subtotal: subtotalVenta,
        descuento: porcentajeDescuento,
        descuentoMonto: subtotalVenta - totalGeneral,
        total: totalGeneral
    }));

    window.location.href = "venta_confirmada.html";
}

function generarComprobante(lineas, total, fecha, vendedor, metodo) {
    const win = window.open("", "_blank", "width=400,height=600");
    let filas = lineas.map(l =>
        `<tr><td>${l.nombre}</td><td>${l.cantidad}</td><td>$${l.precio.toLocaleString()}</td><td>$${l.total.toLocaleString()}</td></tr>`
    ).join("");

    win.document.write(`
        <html><head><title>Comprobante de Venta</title>
        <style>
            body{font-family:Arial;padding:20px;font-size:13px;}
            h2{text-align:center;margin-bottom:5px;}
            .info{text-align:center;color:#555;margin-bottom:15px;}
            table{width:100%;border-collapse:collapse;margin:15px 0;}
            th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left;}
            .total{font-size:18px;font-weight:bold;text-align:right;margin-top:10px;}
            .footer{text-align:center;margin-top:30px;font-size:11px;color:#888;}
        </style></head><body>
        <h2>COMPROBANTE DE VENTA</h2>
        <div class="info">Fecha: ${fecha}<br>Vendedor: ${vendedor}<br>Método de pago: ${metodo || "Efectivo"}</div>
        <table>
            <thead><tr><th>Producto</th><th>Cant.</th><th>P.Unit</th><th>Total</th></tr></thead>
            <tbody>${filas}</tbody>
        </table>
        <div class="total">TOTAL: $${total.toLocaleString()}</div>
        <div class="footer">Gracias por su compra</div>
        <script>window.onload=function(){window.print();}</script>
        </body></html>
    `);
    win.document.close();
}

function renderUltimasVentas() {
    const tbody = document.getElementById("tablaVentas");
    if (!tbody) return;
    const ventas = obtenerVentas().slice(0, 15);
    tbody.innerHTML = "";
    if (ventas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No hay ventas registradas.</td></tr>';
        return;
    }
    ventas.forEach((v, i) => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${v.fecha}</td>
            <td>${v.nombre}</td>
            <td>${v.cantidad}</td>
            <td>$${Number(v.total).toLocaleString()}</td>
            <td>${v.vendedor}</td>
            <td><button class="btn" onclick="reimprimir(${i})">PDF</button></td>
        `;
        tbody.appendChild(fila);
    });
}

function reimprimir(i) {
    const ventas = obtenerVentas();
    const v = ventas[i];
    if (!v) return;
    generarComprobante([{
        nombre: v.nombre, cantidad: v.cantidad, precio: v.precioUnitario, total: v.total
    }], v.total, v.fecha, v.vendedor, v.metodoPago);
}
