document.addEventListener("DOMContentLoaded", function () {
    const venta = JSON.parse(localStorage.getItem("ultimaVenta") || "null");

    if (!venta) {
        document.getElementById("confirmacionVenta").classList.add("oculto");
        document.getElementById("sinConfirmacion").classList.remove("oculto");
        return;
    }

    document.getElementById("fechaConfirmacion").textContent = venta.fecha;
    document.getElementById("vendedorConfirmacion").textContent = venta.vendedor;
    document.getElementById("metodoConfirmacion").textContent = venta.metodoPago;
    document.getElementById("totalConfirmacion").textContent = "$" + Number(venta.total).toLocaleString("es-CO");

    const filas = document.getElementById("lineasConfirmacion");
    venta.lineas.forEach(function (linea) {
        const fila = document.createElement("tr");
        const datos = [
            linea.nombre,
            linea.cantidad,
            "$" + Number(linea.precio).toLocaleString("es-CO"),
            "$" + Number(linea.total).toLocaleString("es-CO")
        ];

        datos.forEach(function (dato) {
            const celda = document.createElement("td");
            celda.textContent = dato;
            fila.appendChild(celda);
        });

        filas.appendChild(fila);
    });

    document.getElementById("btnImprimirComprobante").addEventListener("click", function () {
        window.print();
    });
});