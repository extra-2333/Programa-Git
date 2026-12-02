let productos = [];
let indiceEdicion = -1;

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

    productos = JSON.parse(localStorage.getItem("myProducts")) || [];
    const inventario = JSON.parse(localStorage.getItem("inventario")) || [];

    llenarSugerencias(inventario);

    const referencia = new URLSearchParams(window.location.search).get("ref");

    if (referencia) {
        indiceEdicion = productos.findIndex(item => item.ref === referencia);
    }

    if (indiceEdicion !== -1) {
        cargarProducto(inventario);
    }

    ["refIn", "nameIn", "catIn", "tipoIn", "priceIn", "stockIn", "descIn"].forEach(id => {
        document.getElementById(id).addEventListener("input", actualizarVista);
    });

    document.getElementById("btnGuardarProducto").addEventListener("click", guardarProducto);

    actualizarVista();
});

function llenarSugerencias(inventario) {
    const categorias = [...new Set(productos.map(p => p.cat).concat(inventario.map(i => i.categoria)).filter(Boolean))];
    const tipos = [...new Set(inventario.map(i => i.tipo).filter(Boolean))];

    document.getElementById("listaCategorias").innerHTML = categorias.map(c => `<option value="${c}">`).join("");
    document.getElementById("listaTipos").innerHTML = tipos.map(t => `<option value="${t}">`).join("");
}

function cargarProducto(inventario) {
    const producto = productos[indiceEdicion];
    const item = inventario.find(i => i.referencia === producto.ref) || {};

    document.getElementById("tituloFormulario").textContent = "Editar producto";
    document.getElementById("subtituloFormulario").textContent = "Actualiza la información comercial y de inventario del producto.";
    document.getElementById("modoFormulario").textContent = "Modo edición";

    document.getElementById("refIn").value = producto.ref;
    document.getElementById("nameIn").value = producto.name;
    document.getElementById("catIn").value = producto.cat;
    document.getElementById("tipoIn").value = item.tipo || "";
    document.getElementById("priceIn").value = producto.price;
    document.getElementById("stockIn").value = item.cantidad !== undefined ? item.cantidad : 0;
    document.getElementById("descIn").value = item.descuento || 0;
    document.getElementById("descripcionIn").value = item.descripcion || "";
    document.getElementById("activoIn").checked = item.activo !== false;
}

function moneda(valor) {
    return "$" + Number(valor).toLocaleString();
}

function actualizarVista() {
    const referencia = document.getElementById("refIn").value.trim();
    const nombre = document.getElementById("nameIn").value.trim();
    const categoria = document.getElementById("catIn").value.trim();
    const tipo = document.getElementById("tipoIn").value.trim();
    const precio = Number(document.getElementById("priceIn").value) || 0;
    const stock = Number(document.getElementById("stockIn").value) || 0;
    const descuento = Math.min(100, Math.max(0, Number(document.getElementById("descIn").value) || 0));
    const precioFinal = Math.round(precio * (1 - descuento / 100));

    document.getElementById("etiquetaRef").textContent = referencia || "Nuevo";
    document.getElementById("vistaCategoria").textContent = categoria || "Categoría";
    document.getElementById("vistaRef").textContent = referencia || "REF";
    document.getElementById("vistaNombre").textContent = nombre || "Nombre del producto";
    document.getElementById("vistaDetalle").textContent = (tipo ? tipo + " · " : "") + stock + " unidades disponibles";
    document.getElementById("vistaPrecio").textContent = moneda(precioFinal);
    document.getElementById("vistaPrecioAnterior").textContent = descuento > 0 ? moneda(precio) : "";

    document.getElementById("infoPrecioFinal").textContent = descuento > 0
        ? "El precio final con " + descuento + "% de descuento será de " + moneda(precioFinal) + ". El cambio se aplicará en la próxima venta."
        : "Sin descuento aplicado. El precio se mostrará completo en el punto de venta.";
}

function guardarProducto() {
    const ref = document.getElementById("refIn").value.trim();
    const name = document.getElementById("nameIn").value.trim();
    const cat = document.getElementById("catIn").value.trim();
    const tipo = document.getElementById("tipoIn").value.trim();
    const price = document.getElementById("priceIn").value.trim();
    const stock = Number(document.getElementById("stockIn").value) || 0;
    const descuento = Math.min(100, Math.max(0, Number(document.getElementById("descIn").value) || 0));
    const descripcion = document.getElementById("descripcionIn").value.trim();
    const activo = document.getElementById("activoIn").checked;

    if (!ref || !name || !cat || !price) {
        alert("Complete todos los campos.");
        return;
    }

    const existe = productos.find((item, pos) => item.ref === ref && pos !== indiceEdicion);

    if (existe) {
        alert("La referencia ya existe.");
        return;
    }

    let inventario = JSON.parse(localStorage.getItem("inventario")) || [];

    productos.forEach(function (item) {
        const registrado = inventario.find(prod => prod.referencia === item.ref);
        if (!registrado) {
            inventario.push({ referencia: item.ref, nombre: item.name, categoria: item.cat, precio: Number(item.price), cantidad: 10 });
        }
    });

    const referenciaAnterior = indiceEdicion !== -1 ? productos[indiceEdicion].ref : ref;
    const registro = { ref: ref, name: name, cat: cat, price: price };
    const articulo = {
        referencia: ref,
        nombre: name,
        categoria: cat,
        precio: Number(price),
        cantidad: stock,
        tipo: tipo,
        descuento: descuento,
        descripcion: descripcion,
        activo: activo
    };

    if (indiceEdicion !== -1) {
        productos[indiceEdicion] = registro;
    } else {
        productos.push(registro);
    }

    const posicion = inventario.findIndex(item => item.referencia === referenciaAnterior);

    if (posicion !== -1) {
        inventario[posicion] = articulo;
    } else {
        inventario.push(articulo);
    }

    localStorage.setItem("myProducts", JSON.stringify(productos));
    localStorage.setItem("inventario", JSON.stringify(inventario));

    window.location.href = "productos.html";
}
