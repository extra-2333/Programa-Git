let inventario = [];
let filtros = { categoria: "todos", tipo: "todos", descuento: "todos" };

document.addEventListener("DOMContentLoaded", () => {
    const sesionActiva = localStorage.getItem("sesionActiva") === "true";
    const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo") || "null");

    if (!sesionActiva || !usuarioActivo) {
        window.location.href = "iniciar_sesion.html";
        return;
    }

    if (usuarioActivo.rol !== "general" && usuarioActivo.rol !== "vendedor" && usuarioActivo.rol !== "admin") {
        window.location.href = "inicio.html";
        return;
    }

    cargarCatalogo();

    [["filtroCategoria", "categoria"], ["filtroTipo", "tipo"], ["filtroDescuento", "descuento"]].forEach(([id, clave]) => {
        document.getElementById(id).addEventListener("change", function () {
            filtros[clave] = this.value;
            renderCatalogo();
        });
    });

    document.getElementById("btnBuscarCatalogo")?.addEventListener("click", renderCatalogo);
});

function cargarCatalogo() {
    let productos = JSON.parse(localStorage.getItem("myProducts")) || [];
    let datos = JSON.parse(localStorage.getItem("inventario")) || [];

    if (datos.length === 0 && productos.length > 0) {
        productos.forEach(item => {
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
    cargarOpciones();
    renderCatalogo();
}

function llenarSelect(id, valores, etiqueta) {
    const select = document.getElementById(id);
    const seleccionado = select.value;
    select.innerHTML = '<option value="todos">' + etiqueta + '</option>';
    valores.forEach(v => {
        const opcion = document.createElement("option");
        opcion.value = v.valor;
        opcion.textContent = v.texto;
        select.appendChild(opcion);
    });
    select.value = valores.some(v => v.valor === seleccionado) ? seleccionado : "todos";
}

function cargarOpciones() {
    const visibles = inventario.filter(i => i.activo !== false);
    const categorias = [...new Set(visibles.map(i => i.categoria).filter(Boolean))];
    const tipos = [...new Set(visibles.map(i => i.tipo).filter(Boolean))];
    const descuentos = [...new Set(visibles.map(i => Number(i.descuento) || 0))].sort((a, b) => a - b);

    llenarSelect("filtroCategoria", categorias.map(c => ({ valor: c.toLowerCase(), texto: c })), "Todas");
    llenarSelect("filtroTipo", tipos.map(t => ({ valor: t.toLowerCase(), texto: t })), "Todos");
    llenarSelect("filtroDescuento", descuentos.map(d => ({ valor: String(d), texto: d === 0 ? "Sin descuento" : d + "%" })), "Todos");
}

function renderCatalogo() {
    const cont = document.getElementById("catalogoGrid");
    cont.innerHTML = "";

    const filtrado = inventario.filter(producto => {
        const categoria = (producto.categoria || "").toLowerCase();
        const tipo = (producto.tipo || "").toLowerCase();
        const descuento = String(Number(producto.descuento) || 0);

        const matchCategoria = filtros.categoria === "todos" || categoria === filtros.categoria;
        const matchTipo = filtros.tipo === "todos" || tipo === filtros.tipo;
        const matchDescuento = filtros.descuento === "todos" || descuento === filtros.descuento;

        return producto.activo !== false && matchCategoria && matchTipo && matchDescuento;
    });

    if (filtrado.length === 0) {
        cont.innerHTML = '<p class="catalogo-vacio">No hay productos que coincidan con los filtros seleccionados.</p>';
        return;
    }

    filtrado.forEach(producto => {
        const fila = document.createElement("div");
        fila.className = "catalogo-fila";
        fila.innerHTML = `
            <span><strong>${producto.categoria}</strong><small>Categoría</small></span>
            <span><strong>${producto.tipo || "—"}</strong><small>Tipo</small></span>
            <span><strong>${Number(producto.descuento) || 0}%</strong><small>Descuento</small></span>
        `;
        cont.appendChild(fila);
    });
}

window.addEventListener("storage", () => cargarCatalogo());
setInterval(() => {
    const datos = JSON.parse(localStorage.getItem("inventario")) || [];
    if (JSON.stringify(datos) !== JSON.stringify(inventario)) {
        inventario = datos;
        cargarOpciones();
        renderCatalogo();
    }
}, 1000);
