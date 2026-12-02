document.addEventListener("DOMContentLoaded", () => {

    const usuario = JSON.parse(localStorage.getItem("usuarioActivo") || "null");
    const sesion = localStorage.getItem("sesionActiva") === "true";

    if (!sesion || !usuario) return;

    const hoy = new Date();
    const hora = hoy.getHours();
    const saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
    const fechaLarga = hoy.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });

    document.getElementById("btnIrLogin").classList.add("oculto");

    if (usuario.rol !== "admin" && usuario.rol !== "vendedor") {
        document.getElementById("saludoInicio").textContent = "Hola, " + (usuario.nombre || usuario.usuario);
        document.getElementById("mensajeBienvenida").textContent = "Consulta los productos disponibles desde el menú.";
        return;
    }

    document.getElementById("saludoInicio").textContent = saludo + ", " + (usuario.nombre || usuario.usuario);
    document.getElementById("mensajeBienvenida").textContent = "Resumen operativo del " + fechaLarga + ".";
    document.getElementById("contenido").classList.add("oculto");
    document.getElementById("btnNuevaVenta").classList.remove("oculto");
    document.getElementById("panelResumen").classList.remove("oculto");

    cargarPanel();
});

function fechaDeVenta(texto) {
    const partes = String(texto).split(",")[0].trim().split("/");
    if (partes.length === 3) {
        return new Date(partes[2], partes[1] - 1, partes[0]);
    }
    const d = new Date(texto);
    return isNaN(d) ? new Date() : new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function moneda(valor) {
    return "$" + Number(valor).toLocaleString();
}

function variacion(actual, anterior) {
    if (anterior <= 0) return null;
    const cambio = ((actual - anterior) / anterior) * 100;
    return (cambio >= 0 ? "+" : "") + cambio.toFixed(1) + "%";
}

function cargarPanel() {
    const ventas = JSON.parse(localStorage.getItem("ventas") || "[]");
    const inventario = JSON.parse(localStorage.getItem("inventario") || "[]");
    const hoy = new Date();
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const msDia = 86400000;

    let totalHoy = 0, totalAyer = 0, cantidadHoy = 0, cantidadAyer = 0;

    ventas.forEach(v => {
        const dias = Math.round((inicioHoy - fechaDeVenta(v.fecha)) / msDia);
        if (dias === 0) { totalHoy += Number(v.total) || 0; cantidadHoy++; }
        if (dias === 1) { totalAyer += Number(v.total) || 0; cantidadAyer++; }
    });

    const bajos = inventario.filter(i => Number(i.cantidad) <= 5);
    const agotados = inventario.filter(i => Number(i.cantidad) <= 0);
    const cambioVentas = variacion(totalHoy, totalAyer);

    document.getElementById("kpiVentasHoy").textContent = moneda(totalHoy);
    document.getElementById("kpiVentasHoySub").textContent = cambioVentas ? cambioVentas + " vs. ayer" : "Sin ventas ayer";
    document.getElementById("kpiProductos").textContent = inventario.length;
    document.getElementById("kpiProductosSub").textContent = inventario.filter(i => i.activo !== false).length + " referencias activas";
    document.getElementById("kpiBajo").textContent = bajos.length;
    document.getElementById("kpiBajoSub").textContent = agotados.length + " agotados";
    document.getElementById("kpiVentas").textContent = cantidadHoy;
    document.getElementById("kpiVentasSub").textContent = (cantidadHoy - cantidadAyer >= 0 ? "+" : "") + (cantidadHoy - cantidadAyer) + " vs. ayer";

    renderSemana(ventas, inicioHoy, msDia);
    renderBajo(bajos);
    renderActividad(ventas);
}

function renderSemana(ventas, inicioHoy, msDia) {
    const diaSemana = (inicioHoy.getDay() + 6) % 7;
    const lunes = new Date(inicioHoy.getFullYear(), inicioHoy.getMonth(), inicioHoy.getDate() - diaSemana);
    const dias = [0, 0, 0, 0, 0, 0, 0];
    let semanaPasada = 0;

    ventas.forEach(v => {
        const diferencia = Math.round((fechaDeVenta(v.fecha) - lunes) / msDia);
        if (diferencia >= 0 && diferencia < 7) dias[diferencia] += Number(v.total) || 0;
        if (diferencia >= -7 && diferencia < 0) semanaPasada += Number(v.total) || 0;
    });

    const total = dias.reduce((s, d) => s + d, 0);
    const maximo = Math.max(...dias, 1);
    const etiquetas = ["L", "M", "X", "J", "V", "S", "D"];
    const contenedor = document.getElementById("barrasSemana");
    contenedor.innerHTML = "";

    dias.forEach((valor, i) => {
        const columna = document.createElement("div");
        columna.className = "semana-barra" + (valor === maximo && valor > 0 ? " maximo" : "");
        columna.innerHTML = `<div style="height:${Math.max(4, Math.round((valor / maximo) * 100))}%"></div><span>${etiquetas[i]}</span>`;
        contenedor.appendChild(columna);
    });

    document.getElementById("variacionSemana").textContent = variacion(total, semanaPasada) || "Sin datos";
}

function renderBajo(bajos) {
    const lista = document.getElementById("listaBajo");
    document.getElementById("alertasBajo").textContent = bajos.length + (bajos.length === 1 ? " alerta" : " alertas");
    lista.innerHTML = "";

    if (bajos.length === 0) {
        lista.innerHTML = '<p class="vacio">Todos los productos tienen existencias suficientes.</p>';
        return;
    }

    bajos.sort((a, b) => Number(a.cantidad) - Number(b.cantidad)).slice(0, 3).forEach(item => {
        const critico = Number(item.cantidad) <= 2;
        const fila = document.createElement("div");
        fila.className = "item-bajo";
        fila.innerHTML = `
            <div><strong>${item.nombre}</strong><small>${item.referencia}</small></div>
            <span class="cantidad">${item.cantidad} un.</span>
            <span class="etiqueta etiqueta-ambar">${critico ? "Crítico" : "Bajo"}</span>
        `;
        lista.appendChild(fila);
    });
}

function renderActividad(ventas) {
    const lista = document.getElementById("listaActividad");
    lista.innerHTML = "";

    if (ventas.length === 0) {
        lista.innerHTML = '<p class="vacio">Aún no hay movimientos registrados.</p>';
        return;
    }

    ventas.slice(0, 3).forEach(v => {
        const fila = document.createElement("div");
        fila.className = "item-actividad";
        fila.innerHTML = `
            <span class="acceso-icono"><span class="icono i-check"></span></span>
            <div><strong>Venta de ${v.nombre} x${v.cantidad}</strong><small>${v.vendedor} · ${moneda(v.total)}</small></div>
            <span class="tiempo">${String(v.fecha).split(",")[0]}</span>
        `;
        lista.appendChild(fila);
    });
}
