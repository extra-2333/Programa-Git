let ventasFiltradas = [];

document.addEventListener("DOMContentLoaded", () => {
    const sesionActiva = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (!sesionActiva || !usuarioActivo) {
        window.location.href = "iniciar_sesion.html";
        return;
    }
    if (usuarioActivo.rol !== "admin") {
        window.location.href = "inicio.html";
        return;
    }

    // Fechas por defecto: último mes
    const hoy = new Date();
    const hace30 = new Date();
    hace30.setDate(hoy.getDate() - 30);
    document.getElementById("fechaHasta").value = hoy.toISOString().slice(0, 10);
    document.getElementById("fechaDesde").value = hace30.toISOString().slice(0, 10);

    document.getElementById("btnGenerarReporte")?.addEventListener("click", generarReporte);
    document.getElementById("btnExportarPDF")?.addEventListener("click", exportarPDF);
    document.getElementById("btnConsultarReporte")?.addEventListener("click", () => {
        document.getElementById("historialVentas").scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("btnVisualizarReporte")?.addEventListener("click", () => {
        document.getElementById("graficoBarras").scrollIntoView({ behavior: "smooth" });
    });

    generarReporte();
});

function parseFechaVenta(fechaStr) {
    // Formato típico es-CO: "26/7/2026, 4:30:00 p. m." o similar
    try {
        const d = new Date(fechaStr);
        if (!isNaN(d)) return d;
        // Fallback: tomar solo la parte de fecha
        const partes = fechaStr.split(",")[0].trim().split("/");
        if (partes.length === 3) {
            return new Date(partes[2], partes[1] - 1, partes[0]);
        }
    } catch (e) {}
    return new Date();
}

function generarReporte() {
    const desde = document.getElementById("fechaDesde").value;
    const hasta = document.getElementById("fechaHasta").value;
    const tipo = document.getElementById("tipoReporte").value;
    const todas = JSON.parse(localStorage.getItem("ventas") || "[]");

    const fechaDesde = desde ? new Date(desde + "T00:00:00") : null;
    const fechaHasta = hasta ? new Date(hasta + "T23:59:59") : null;

    ventasFiltradas = todas.filter(v => {
        const f = parseFechaVenta(v.fecha);
        if (fechaDesde && f < fechaDesde) return false;
        if (fechaHasta && f > fechaHasta) return false;
        return true;
    });

    // Filtro adicional por tipo (agrupación visual)
    // diario/mensual/anual se usa en el gráfico
    cargarResumen();
    renderHistorialVentas();
    renderEstadoInventario();
    renderGrafico(tipo);
}

function cargarResumen() {
    const inventario = JSON.parse(localStorage.getItem("inventario") || "[]");
    const totalVentas = ventasFiltradas.length;
    const ingresos = ventasFiltradas.reduce((sum, v) => sum + Number(v.total || 0), 0);
    const totalProductos = inventario.length;
    const bajoOAgotado = inventario.filter(i => Number(i.cantidad) <= 5).length;

    document.getElementById("totalVentasNum").textContent = totalVentas;
    document.getElementById("totalIngresos").textContent = "$" + ingresos.toLocaleString();
    document.getElementById("totalProductos").textContent = totalProductos;
    document.getElementById("stockBajo").textContent = bajoOAgotado;
}

function renderHistorialVentas() {
    const tbody = document.getElementById("tablaHistorialVentas");
    tbody.innerHTML = "";
    if (ventasFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No hay ventas en el rango seleccionado.</td></tr>';
        return;
    }
    ventasFiltradas.forEach(v => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${v.fecha}</td>
            <td>${v.nombre}</td>
            <td>${v.cantidad}</td>
            <td>$${Number(v.precioUnitario).toLocaleString()}</td>
            <td>$${Number(v.total).toLocaleString()}</td>
            <td>${v.vendedor}</td>
        `;
        tbody.appendChild(fila);
    });
}

function renderEstadoInventario() {
    const tbody = document.getElementById("tablaEstadoInventario");
    const inventario = JSON.parse(localStorage.getItem("inventario") || "[]");
    tbody.innerHTML = "";
    if (inventario.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">No hay productos en inventario.</td></tr>';
        return;
    }
    inventario.forEach(item => {
        const cant = Number(item.cantidad);
        let estado = "OK", clase = "estado-ok";
        if (cant <= 0) { estado = "Agotado"; clase = "estado-agotado"; }
        else if (cant <= 5) { estado = "Stock bajo"; clase = "estado-bajo"; }
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${item.referencia}</td>
            <td>${item.nombre}</td>
            <td>${item.categoria}</td>
            <td>$${Number(item.precio).toLocaleString()}</td>
            <td>${cant}</td>
            <td class="${clase}">${estado}</td>
        `;
        tbody.appendChild(fila);
    });
}

function renderGrafico(tipo) {
    const cont = document.getElementById("barrasChart");
    const sinDatos = document.getElementById("sinDatosGrafico");
    cont.innerHTML = "";

    if (ventasFiltradas.length === 0) {
        sinDatos.style.display = "block";
        return;
    }
    sinDatos.style.display = "none";

    // Agrupar por producto (más vendidos)
    const porProducto = {};
    ventasFiltradas.forEach(v => {
        if (!porProducto[v.nombre]) porProducto[v.nombre] = 0;
        porProducto[v.nombre] += Number(v.total) || 0;
    });

    const entries = Object.entries(porProducto).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const maxVal = Math.max(...entries.map(e => e[1]), 1);

    entries.forEach(([nombre, valor]) => {
        const altura = Math.max(8, Math.round((valor / maxVal) * 150));
        const item = document.createElement("div");
        item.className = "barra-item";
        item.innerHTML = `
            <span class="barra-valor">$${(valor / 1000).toFixed(0)}k</span>
            <div class="barra" style="height:${altura}px;"></div>
            <span class="barra-label">${nombre.substring(0, 10)}</span>
        `;
        cont.appendChild(item);
    });
}

function exportarPDF() {
    const ingresos = ventasFiltradas.reduce((s, v) => s + Number(v.total || 0), 0);
    const desde = document.getElementById("fechaDesde").value;
    const hasta = document.getElementById("fechaHasta").value;

    let filas = ventasFiltradas.map(v =>
        `<tr>
            <td>${v.fecha}</td>
            <td>${v.nombre}</td>
            <td>${v.cantidad}</td>
            <td>$${Number(v.precioUnitario).toLocaleString()}</td>
            <td>$${Number(v.total).toLocaleString()}</td>
            <td>${v.vendedor}</td>
        </tr>`
    ).join("");

    if (!filas) filas = '<tr><td colspan="6">Sin datos</td></tr>';

    const win = window.open("", "_blank", "width=800,height=700");
    win.document.write(`
        <html><head><title>Reporte de Ventas</title>
        <style>
            body{font-family:Arial;padding:30px;font-size:12px;}
            h1{text-align:center;color:#6a1b9a;}
            .meta{text-align:center;margin-bottom:20px;color:#555;}
            table{width:100%;border-collapse:collapse;margin-top:15px;}
            th{background:#9c27b0;color:#fff;padding:8px;}
            td{border-bottom:1px solid #ddd;padding:6px;}
            .total{font-size:16px;font-weight:bold;text-align:right;margin-top:15px;}
        </style></head><body>
        <h1>Reporte de Ventas</h1>
        <div class="meta">
            Período: ${desde || "—"} a ${hasta || "—"}<br>
            Generado: ${new Date().toLocaleString("es-CO")}
        </div>
        <table>
            <thead>
                <tr><th>Fecha</th><th>Producto</th><th>Cant.</th><th>P.Unit</th><th>Total</th><th>Vendedor</th></tr>
            </thead>
            <tbody>${filas}</tbody>
        </table>
        <div class="total">Total ingresos: $${ingresos.toLocaleString()}</div>
        <script>window.onload=function(){window.print();}</script>
        </body></html>
    `);
    win.document.close();
}
