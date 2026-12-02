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

    const venta = JSON.parse(localStorage.getItem("ultimaVenta") || "null");

    if (!venta) {
        window.location.href = "venta.html";
        return;
    }

    const moneda = valor => "$" + Number(valor).toLocaleString();
    const efectivo = venta.metodo === "Efectivo";
    const unidades = venta.lineas.reduce((s, l) => s + l.cantidad, 0);

    document.getElementById("reciboDetalle").textContent = "Venta #" + venta.id + " · " + venta.fecha;
    document.getElementById("reciboVendedor").textContent = venta.vendedor;
    document.getElementById("reciboSubtotal").textContent = moneda(venta.subtotal);
    document.getElementById("reciboDescuentoEtiqueta").textContent = "Descuento (" + venta.descuento + "%)";
    document.getElementById("reciboDescuento").textContent = "−" + moneda(venta.descuentoMonto);
    document.getElementById("reciboTotal").textContent = moneda(venta.total);
    document.getElementById("reciboComprobante").textContent = "Comprobante generado por el sistema · ID TXN-" + venta.transaccion;
    document.getElementById("pagoResumen").textContent = "La venta quedó registrada y el stock de los " + venta.lineas.length + " productos se actualizó automáticamente.";
    document.getElementById("metodoEtiqueta").textContent = venta.metodo;
    document.getElementById("metodoTexto").textContent = efectivo ? "Pago en efectivo" : "Pago con tarjeta";
    document.getElementById("metodoDetalle").textContent = "Total cobrado: " + moneda(venta.total) + " · " + unidades + (unidades === 1 ? " unidad" : " unidades");

    const cuerpo = document.getElementById("reciboLineas");

    venta.lineas.forEach(l => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><strong>${l.nombre}</strong><small>${l.referencia}</small></td>
            <td>${l.cantidad} × ${moneda(l.precio)}</td>
            <td class="derecha"><strong>${moneda(l.total)}</strong></td>
        `;
        cuerpo.appendChild(fila);
    });

    document.getElementById("btnImprimir").addEventListener("click", () => window.print());
    document.getElementById("btnDescargar").addEventListener("click", () => window.print());

    document.getElementById("btnEnviar").addEventListener("click", () => {
        const resumen = venta.lineas.map(l => l.nombre + " x" + l.cantidad + " - " + moneda(l.total)).join("%0A");
        window.location.href = "mailto:?subject=Comprobante de venta " + venta.id + "&body=" + resumen + "%0A%0ATotal: " + moneda(venta.total);
    });
});
