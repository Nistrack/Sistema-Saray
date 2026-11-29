
let productos = JSON.parse(
    localStorage.getItem("productosSaray") || "[]"
);

let codigoEnEdicion = null;

function formatoMoneda(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor);
}

function guardarDatos() {
    localStorage.setItem(
        "productosSaray",
        JSON.stringify(productos)
    );
}

function mostrarMensaje(texto, error = false) {
    const mensaje = document.getElementById("mensajeProducto");

    mensaje.textContent = texto;
    mensaje.className = error
        ? "mensaje-error"
        : "mensaje-exito";
}

function limpiarFormulario() {
    document.getElementById("formProducto").reset();

    codigoEnEdicion = null;

    document.getElementById("btnGuardar").textContent =
        "Guardar producto";

    document.getElementById("mensajeProducto").textContent = "";
}

function registrarProducto(evento) {
    evento.preventDefault();

    const codigo = document.getElementById("codigo")
        .value.trim().toUpperCase();

    const nombre = document.getElementById("nombre")
        .value.trim();

    const categoria = document.getElementById("categoria").value;

    const precio = Number(
        document.getElementById("precio").value
    );

    const cantidad = Number(
        document.getElementById("cantidad").value
    );

    // Validar los datos ingresados
    if (!codigo || !nombre || !categoria ||
        !Number.isSafeInteger(precio) || precio <= 0 ||
        !Number.isSafeInteger(cantidad) || cantidad < 0) {

        mostrarMensaje("Verifica los datos ingresados.", true);
        return;
    }

    const existe = productos.some(producto =>
        producto.codigo === codigo &&
        producto.codigo !== codigoEnEdicion
    );

    if (existe) {
        mostrarMensaje("El código del producto ya existe.", true);
        return;
    }

    const producto = {
        codigo,
        nombre,
        categoria,
        precio,
        cantidad
    };

    const editando = codigoEnEdicion !== null;

    if (editando) {

        const posicion = productos.findIndex(
            p => p.codigo === codigoEnEdicion
        );

        productos[posicion] = producto;

    } else {

        productos.push(producto);
    }

    guardarDatos();
    limpiarFormulario();
    mostrarProductos();

    mostrarMensaje(
        editando
            ? "Producto actualizado correctamente."
            : "Producto registrado correctamente."
    );
}

function mostrarProductos() {

    const tabla = document.getElementById("tablaProductos");

    if (!tabla) return;

    const busqueda = document.getElementById("buscarProducto")
        .value.toLowerCase();

    tabla.replaceChildren();

    const filtrados = productos.filter(producto =>
        producto.nombre.toLowerCase().includes(busqueda) ||
        producto.codigo.toLowerCase().includes(busqueda) ||
        producto.categoria.toLowerCase().includes(busqueda)
    );

    if (filtrados.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 6;
        celda.textContent = "No hay productos para mostrar.";

        return;
    }

    filtrados.forEach(producto => {

        const fila = tabla.insertRow();

        const datos = [
            producto.codigo,
            producto.nombre,
            producto.categoria,
            formatoMoneda(producto.precio),
            producto.cantidad
        ];

        datos.forEach(dato => {
            fila.insertCell().textContent = dato;
        });

        const acciones = fila.insertCell();

        const editar = document.createElement("button");

        editar.textContent = "Editar";
        editar.className = "btn-editar";
        editar.addEventListener("click", () =>
            editarProducto(producto.codigo)
        );

        const eliminar = document.createElement("button");

        eliminar.textContent = "Eliminar";
        eliminar.className = "btn-eliminar";
        eliminar.addEventListener("click", () =>
            eliminarProducto(producto.codigo)
        );

        acciones.append(editar, eliminar);
    });
}

function editarProducto(codigo) {

    const producto = productos.find(
        p => p.codigo === codigo
    );

    if (!producto) return;

    document.getElementById("codigo").value = producto.codigo;
    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("categoria").value = producto.categoria;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("cantidad").value = producto.cantidad;

    codigoEnEdicion = codigo;

    document.getElementById("btnGuardar").textContent =
        "Actualizar producto";

    mostrarMensaje("Modifica los datos y guarda los cambios.");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function eliminarProducto(codigo) {

    const confirmar = confirm(
        "¿Deseas eliminar este producto?"
    );

    if (!confirmar) return;

    productos = productos.filter(
        producto => producto.codigo !== codigo
    );

    guardarDatos();
    limpiarFormulario();
    mostrarProductos();

    mostrarMensaje("Producto eliminado correctamente.");
}

function actualizarInicio() {

    const totalProductos = document.getElementById("totalProductos");
    const totalInventario = document.getElementById("totalInventario");

    if (totalProductos) {
        totalProductos.textContent = productos.length;
    }

    if (totalInventario) {

        const unidades = productos.reduce(
            (total, producto) => total + producto.cantidad,
            0
        );

        totalInventario.textContent = unidades;
    }
}

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("formProducto");

    if (formulario) {

        formulario.addEventListener(
            "submit",
            registrarProducto
        );

        document.getElementById("btnLimpiar")
            .addEventListener("click", limpiarFormulario);

        document.getElementById("buscarProducto")
            .addEventListener("input", mostrarProductos);

        mostrarProductos();
    }

    actualizarInicio();
});

const LIMITE_STOCK_BAJO = 5;

// Determinar el estado de un producto
function obtenerEstadoInventario(cantidad) {

    if (cantidad === 0) {
        return {
            texto: "Agotado",
            clase: "estado-agotado",
            valor: "agotado"
        };
    }

    if (cantidad <= LIMITE_STOCK_BAJO) {
        return {
            texto: "Stock bajo",
            clase: "estado-bajo",
            valor: "bajo"
        };
    }

    return {
        texto: "Disponible",
        clase: "estado-disponible",
        valor: "disponible"
    };
}

function actualizarResumenInventario() {

    const unidades = productos.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );

    const valorTotal = productos.reduce(
        (total, producto) =>
            total + producto.precio * producto.cantidad,
        0
    );

    const bajos = productos.filter(
        producto =>
            producto.cantidad > 0 &&
            producto.cantidad <= LIMITE_STOCK_BAJO
    ).length;

    const agotados = productos.filter(
        producto => producto.cantidad === 0
    ).length;

    document.getElementById("unidadesInventario")
        .textContent = unidades;

    document.getElementById("valorInventario")
        .textContent = formatoMoneda(valorTotal);

    document.getElementById("stockBajo")
        .textContent = bajos;

    document.getElementById("productosAgotados")
        .textContent = agotados;
}

function mostrarInventario() {

    const tabla = document.getElementById("tablaInventario");

    if (!tabla) return;

    const busqueda = document
        .getElementById("buscarInventario")
        .value.trim().toLowerCase();

    const filtro = document
        .getElementById("filtroEstado").value;

    tabla.replaceChildren();

    const productosFiltrados = productos.filter(producto => {

        const estado = obtenerEstadoInventario(
            producto.cantidad
        );

        const coincideBusqueda =
            producto.nombre.toLowerCase().includes(busqueda) ||
            producto.codigo.toLowerCase().includes(busqueda) ||
            producto.categoria.toLowerCase().includes(busqueda);

        const coincideEstado =
            filtro === "todos" || estado.valor === filtro;

        return coincideBusqueda && coincideEstado;
    });


    if (productosFiltrados.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 7;
        celda.textContent = "No hay productos para mostrar.";

        return;
    }


    productosFiltrados.forEach(producto => {

        const fila = tabla.insertRow();

        const valorProducto =
            producto.precio * producto.cantidad;

        const estado = obtenerEstadoInventario(
            producto.cantidad
        );

        const datos = [
            producto.codigo,
            producto.nombre,
            producto.categoria,
            formatoMoneda(producto.precio),
            producto.cantidad,
            formatoMoneda(valorProducto)
        ];

        datos.forEach(dato => {
            fila.insertCell().textContent = dato;
        });

        const celdaEstado = fila.insertCell();

        const etiqueta = document.createElement("span");

        etiqueta.textContent = estado.texto;
        etiqueta.className = "estado " + estado.clase;

        celdaEstado.appendChild(etiqueta);

    });

}

document.addEventListener("DOMContentLoaded", () => {

    const tabla = document.getElementById("tablaInventario");

    if (tabla) {

        actualizarResumenInventario();
        mostrarInventario();

        document.getElementById("buscarInventario")
            .addEventListener("input", mostrarInventario);

        document.getElementById("filtroEstado")
            .addEventListener("change", mostrarInventario);

    }

});

let ventas = JSON.parse(
    localStorage.getItem("ventasSaray") || "[]"
);

function guardarVentas() {

    localStorage.setItem(
        "ventasSaray",
        JSON.stringify(ventas)
    );

}

function cargarProductosVenta() {

    const selector = document.getElementById("productoVenta");

    if (!selector) return;

    selector.replaceChildren();

    const opcionInicial = document.createElement("option");

    opcionInicial.value = "";
    opcionInicial.textContent = "Seleccionar producto";

    selector.appendChild(opcionInicial);

    productos.forEach(producto => {

        const opcion = document.createElement("option");

        opcion.value = producto.codigo;

        opcion.textContent =
            producto.codigo + " - " + producto.nombre +
            " (" + producto.cantidad + " disponibles)";

        opcion.disabled = producto.cantidad === 0;

        selector.appendChild(opcion);

    });

}

function mostrarMensajeVenta(texto, error = false) {

    const mensaje = document.getElementById("mensajeVenta");

    mensaje.textContent = texto;

    mensaje.className = error
        ? "mensaje-error"
        : "mensaje-exito";

}

function calcularTotalVenta() {

    const codigo = document
        .getElementById("productoVenta").value;

    const cantidad = Number(
        document.getElementById("cantidadVenta").value
    );

    const producto = productos.find(
        p => p.codigo === codigo
    );

    const disponibilidad = document
        .getElementById("disponibilidadVenta");

    if (!producto) {

        document.getElementById("precioVenta")
            .textContent = "$0";

        document.getElementById("resumenCantidad")
            .textContent = "0";

        document.getElementById("totalVenta")
            .textContent = "$0";

        disponibilidad.textContent =
            "Selecciona un producto.";

        disponibilidad.style.color = "";

        return;
    }

    const cantidadValida =
        Number.isSafeInteger(cantidad) && cantidad > 0;

    const total = cantidadValida
        ? producto.precio * cantidad
        : 0;

    document.getElementById("precioVenta")
        .textContent = formatoMoneda(producto.precio);

    document.getElementById("resumenCantidad")
        .textContent = cantidadValida
            ? cantidad + " unidades"
            : "0 unidades";

    document.getElementById("totalVenta")
        .textContent = formatoMoneda(total);

    if (!cantidadValida) {

        disponibilidad.textContent =
            "Ingresa una cantidad válida.";

        disponibilidad.style.color = "#A83D3D";

    } else if (cantidad > producto.cantidad) {

        disponibilidad.textContent =
            "Inventario insuficiente. Solo hay " +
            producto.cantidad + " unidades disponibles.";

        disponibilidad.style.color = "#A83D3D";

    } else {

        disponibilidad.textContent =
            producto.cantidad + " unidades disponibles.";

        disponibilidad.style.color = "#39754D";

    }

}

function registrarVenta(evento) {

    evento.preventDefault();

    const cliente = document
        .getElementById("clienteVenta").value.trim();

    const codigo = document
        .getElementById("productoVenta").value;

    const cantidad = Number(
        document.getElementById("cantidadVenta").value
    );

    const metodoPago = document
        .getElementById("metodoPago").value;

    productos = JSON.parse(
        localStorage.getItem("productosSaray") || "[]"
    );

    const producto = productos.find(
        p => p.codigo === codigo
    );

    if (!cliente || !producto || !metodoPago ||
        !Number.isSafeInteger(cantidad) || cantidad <= 0) {

        mostrarMensajeVenta(
            "Completa correctamente todos los campos.",
            true
        );

        return;
    }

    if (cantidad > producto.cantidad) {

        mostrarMensajeVenta(
            "No hay suficientes unidades en el inventario.",
            true
        );

        calcularTotalVenta();

        return;
    }

    const total = producto.precio * cantidad;

    if (!Number.isSafeInteger(total)) {

        mostrarMensajeVenta(
            "El valor de la venta no es válido.",
            true
        );

        return;
    }

    const venta = {

        id: "V-" + Date.now(),

        fecha: new Date().toISOString(),

        cliente: cliente,

        codigoProducto: producto.codigo,

        producto: producto.nombre,

        precioUnitario: producto.precio,

        cantidad: cantidad,

        total: total,

        metodoPago: metodoPago

    };

    ventas = JSON.parse(
        localStorage.getItem("ventasSaray") || "[]"
    );

    producto.cantidad -= cantidad;

    ventas.push(venta);

    guardarDatos();
    guardarVentas();

    limpiarFormularioVenta();

    mostrarMensajeVenta(
        "Venta registrada correctamente. Total: " +
        formatoMoneda(total) +
        ". Inventario actualizado."
    );

}

function limpiarFormularioVenta() {

    document.getElementById("formVenta").reset();

    document.getElementById("mensajeVenta")
        .textContent = "";

    cargarProductosVenta();

    calcularTotalVenta();

}

function actualizarResumenVentas() {

    const totalVentas = document
        .getElementById("totalVentas");

    const totalIngresos = document
        .getElementById("totalIngresos");

    const tabla = document
        .getElementById("ventasRecientes");

    if (totalVentas) {

        totalVentas.textContent = ventas.length;

    }

    if (totalIngresos) {

        const ingresos = ventas.reduce(
            (total, venta) => total + venta.total,
            0
        );

        totalIngresos.textContent =
            formatoMoneda(ingresos);

    }

    if (!tabla) return;

    tabla.replaceChildren();

    if (ventas.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 4;
        celda.textContent = "No hay ventas registradas.";

        return;
    }

    const recientes = ventas.slice(-5).reverse();

    recientes.forEach(venta => {

        const fila = tabla.insertRow();

        const datos = [

            new Date(venta.fecha)
                .toLocaleDateString("es-CO"),

            venta.producto,

            venta.cantidad,

            formatoMoneda(venta.total)

        ];

        datos.forEach(dato => {

            fila.insertCell().textContent = dato;

        });

    });

}

document.addEventListener("DOMContentLoaded", () => {

    const formulario = document
        .getElementById("formVenta");

    if (formulario) {

        cargarProductosVenta();

        document.getElementById("productoVenta")
            .addEventListener("change", calcularTotalVenta);

        document.getElementById("cantidadVenta")
            .addEventListener("input", calcularTotalVenta);

        document.getElementById("cancelarVenta")
            .addEventListener("click", limpiarFormularioVenta);

        formulario.addEventListener(
            "submit",
            registrarVenta
        );

        calcularTotalVenta();

    }

    actualizarResumenVentas();

});


// =================================
// MODULO DE HISTORIAL DE VENTAS
// =================================

// Obtener fecha local para los filtros
function obtenerFechaLocal(fecha) {

    const dato = new Date(fecha);

    const anio = dato.getFullYear();

    const mes = String(
        dato.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        dato.getDate()
    ).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;

}


// Actualizar indicadores del historial
function actualizarHistorialResumen() {

    const totalVentas = ventas.length;

    const unidadesVendidas = ventas.reduce(
        (total, venta) => total + venta.cantidad,
        0
    );

    const ingresos = ventas.reduce(
        (total, venta) => total + venta.total,
        0
    );

    const promedio = totalVentas > 0
        ? ingresos / totalVentas
        : 0;

    document.getElementById("historialTotalVentas")
        .textContent = totalVentas;

    document.getElementById("historialUnidades")
        .textContent = unidadesVendidas;

    document.getElementById("historialIngresos")
        .textContent = formatoMoneda(ingresos);

    document.getElementById("historialPromedio")
        .textContent = formatoMoneda(promedio);

}


// Filtrar las ventas registradas
function obtenerVentasFiltradas() {

    const busqueda = document
        .getElementById("buscarVenta")
        .value.trim().toLowerCase();

    const fecha = document
        .getElementById("fechaHistorial").value;

    const pago = document
        .getElementById("filtroPago").value;

    return ventas.filter(venta => {

        const coincideBusqueda = [

            venta.id,
            venta.cliente,
            venta.producto,
            venta.codigoProducto

        ].some(dato =>
            String(dato || "")
                .toLowerCase()
                .includes(busqueda)
        );

        const coincideFecha =
            !fecha ||
            obtenerFechaLocal(venta.fecha) === fecha;

        const coincidePago =
            pago === "todos" ||
            venta.metodoPago === pago;

        return coincideBusqueda &&
               coincideFecha &&
               coincidePago;

    }).sort((a, b) =>
        new Date(b.fecha) - new Date(a.fecha)
    );

}


// Mostrar el historial de ventas
function mostrarHistorial() {

    const tabla = document
        .getElementById("tablaHistorial");

    if (!tabla) return;

    const ventasFiltradas = obtenerVentasFiltradas();

    tabla.replaceChildren();

    if (ventasFiltradas.length === 0) {

        const fila = tabla.insertRow();

        const celda = fila.insertCell();

        celda.colSpan = 8;

        celda.textContent =
            "No hay ventas para mostrar.";

    }

    ventasFiltradas.forEach(venta => {

        const fila = tabla.insertRow();

        const datos = [

            venta.id,

            new Date(venta.fecha)
                .toLocaleString("es-CO"),

            venta.cliente,

            venta.producto,

            formatoMoneda(venta.precioUnitario),

            venta.cantidad

        ];

        datos.forEach(dato => {

            fila.insertCell().textContent = dato;

        });

        // Mostrar metodo de pago
        const celdaPago = fila.insertCell();

        const etiqueta = document.createElement("span");

        etiqueta.textContent = venta.metodoPago;

        etiqueta.className =
            "etiqueta-pago pago-" +
            venta.metodoPago.toLowerCase();

        celdaPago.appendChild(etiqueta);

        // Mostrar total de la venta
        const celdaTotal = fila.insertCell();

        celdaTotal.textContent =
            formatoMoneda(venta.total);

        celdaTotal.style.fontWeight = "bold";

    });

    // Actualizar cantidad de resultados
    document.getElementById("cantidadResultados")
        .textContent =
            ventasFiltradas.length +
            " ventas encontradas";

    // Calcular ingresos de las ventas filtradas
    const total = ventasFiltradas.reduce(
        (suma, venta) => suma + venta.total,
        0
    );

    document.getElementById("totalFiltrado")
        .textContent =
            "Total: " + formatoMoneda(total);

}


// Limpiar filtros de busqueda
function limpiarFiltrosHistorial() {

    document.getElementById("buscarVenta").value = "";

    document.getElementById("fechaHistorial").value = "";

    document.getElementById("filtroPago").value = "todos";

    mostrarHistorial();

}


// Preparar datos para el archivo CSV
function escaparCSV(valor) {

    let texto = String(valor ?? "");

    // Evitar que Excel interprete texto como formulas
    if (/^[\s]*[=+\-@]/.test(texto) ||
        /^[\t\r\n]/.test(texto)) {

        texto = "'" + texto;

    }

    return '"' + texto.replace(/"/g, '""') + '"';

}


// Exportar las ventas a un archivo CSV
function exportarHistorialCSV() {

    const registros = obtenerVentasFiltradas();

    if (registros.length === 0) {

        alert("No hay ventas disponibles para exportar.");

        return;

    }

    const encabezados = [

        "Codigo de venta",
        "Fecha",
        "Cliente",
        "Codigo del producto",
        "Producto",
        "Precio unitario",
        "Cantidad",
        "Metodo de pago",
        "Total"

    ];

    const filas = registros.map(venta => [

        venta.id,

        new Date(venta.fecha)
            .toLocaleString("es-CO"),

        venta.cliente,

        venta.codigoProducto,

        venta.producto,

        venta.precioUnitario,

        venta.cantidad,

        venta.metodoPago,

        venta.total

    ]);

    const contenido = [encabezados, ...filas]
        .map(fila =>
            fila.map(escaparCSV).join(";")
        )
        .join("\r\n");

    const archivo = new Blob(
        ["\uFEFF", contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download =
        "Historial_Ventas_Saray_" +
        obtenerFechaLocal(new Date()) +
        ".csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}


// Inicializar el modulo de historial
document.addEventListener("DOMContentLoaded", () => {

    const tabla = document
        .getElementById("tablaHistorial");

    if (tabla) {

        ventas = JSON.parse(
            localStorage.getItem("ventasSaray") || "[]"
        );

        actualizarHistorialResumen();

        mostrarHistorial();

        document.getElementById("buscarVenta")
            .addEventListener("input", mostrarHistorial);

        document.getElementById("fechaHistorial")
            .addEventListener("change", mostrarHistorial);

        document.getElementById("filtroPago")
            .addEventListener("change", mostrarHistorial);

        document.getElementById("limpiarFiltros")
            .addEventListener("click", limpiarFiltrosHistorial);

        document.getElementById("exportarVentas")
            .addEventListener("click", exportarHistorialCSV);

    }

});

function obtenerFechaLocal(fecha) {

    const dato = new Date(fecha);

    const anio = dato.getFullYear();

    const mes = String(
        dato.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        dato.getDate()
    ).padStart(2, "0");

    return anio + "-" + mes + "-" + dia;

}

function actualizarHistorialResumen() {

    const totalVentas = ventas.length;

    const unidadesVendidas = ventas.reduce(
        (total, venta) => total + venta.cantidad,
        0
    );

    const ingresos = ventas.reduce(
        (total, venta) => total + venta.total,
        0
    );

    const promedio = totalVentas > 0
        ? ingresos / totalVentas
        : 0;

    document.getElementById("historialTotalVentas")
        .textContent = totalVentas;

    document.getElementById("historialUnidades")
        .textContent = unidadesVendidas;

    document.getElementById("historialIngresos")
        .textContent = formatoMoneda(ingresos);

    document.getElementById("historialPromedio")
        .textContent = formatoMoneda(promedio);

}

function obtenerVentasFiltradas() {

    const busqueda = document
        .getElementById("buscarVenta")
        .value.trim().toLowerCase();

    const fecha = document
        .getElementById("fechaHistorial").value;

    const pago = document
        .getElementById("filtroPago").value;

    return ventas.filter(venta => {

        const coincideBusqueda = [

            venta.id,
            venta.cliente,
            venta.producto,
            venta.codigoProducto

        ].some(dato =>
            String(dato || "")
                .toLowerCase()
                .includes(busqueda)
        );

        const coincideFecha =
            !fecha ||
            obtenerFechaLocal(venta.fecha) === fecha;

        const coincidePago =
            pago === "todos" ||
            venta.metodoPago === pago;

        return coincideBusqueda &&
               coincideFecha &&
               coincidePago;

    }).sort((a, b) =>
        new Date(b.fecha) - new Date(a.fecha)
    );

}

function mostrarHistorial() {

    const tabla = document
        .getElementById("tablaHistorial");

    if (!tabla) return;

    const ventasFiltradas = obtenerVentasFiltradas();

    tabla.replaceChildren();

    if (ventasFiltradas.length === 0) {

        const fila = tabla.insertRow();

        const celda = fila.insertCell();

        celda.colSpan = 8;

        celda.textContent =
            "No hay ventas para mostrar.";

    }

    ventasFiltradas.forEach(venta => {

        const fila = tabla.insertRow();

        const datos = [

            venta.id,

            new Date(venta.fecha)
                .toLocaleString("es-CO"),

            venta.cliente,

            venta.producto,

            formatoMoneda(venta.precioUnitario),

            venta.cantidad

        ];

        datos.forEach(dato => {

            fila.insertCell().textContent = dato;

        });

        const celdaPago = fila.insertCell();

        const etiqueta = document.createElement("span");

        etiqueta.textContent = venta.metodoPago;

        etiqueta.className =
            "etiqueta-pago pago-" +
            venta.metodoPago.toLowerCase();

        celdaPago.appendChild(etiqueta);

        const celdaTotal = fila.insertCell();

        celdaTotal.textContent =
            formatoMoneda(venta.total);

        celdaTotal.style.fontWeight = "bold";

    });

    document.getElementById("cantidadResultados")
        .textContent =
            ventasFiltradas.length +
            " ventas encontradas";

    const total = ventasFiltradas.reduce(
        (suma, venta) => suma + venta.total,
        0
    );

    document.getElementById("totalFiltrado")
        .textContent =
            "Total: " + formatoMoneda(total);

}

function limpiarFiltrosHistorial() {

    document.getElementById("buscarVenta").value = "";

    document.getElementById("fechaHistorial").value = "";

    document.getElementById("filtroPago").value = "todos";

    mostrarHistorial();

}

function escaparCSV(valor) {

    let texto = String(valor ?? "");

    if (/^[\s]*[=+\-@]/.test(texto) ||
        /^[\t\r\n]/.test(texto)) {

        texto = "'" + texto;

    }

    return '"' + texto.replace(/"/g, '""') + '"';

}

function exportarHistorialCSV() {

    const registros = obtenerVentasFiltradas();

    if (registros.length === 0) {

        alert("No hay ventas disponibles para exportar.");

        return;

    }

    const encabezados = [

        "Codigo de venta",
        "Fecha",
        "Cliente",
        "Codigo del producto",
        "Producto",
        "Precio unitario",
        "Cantidad",
        "Metodo de pago",
        "Total"

    ];

    const filas = registros.map(venta => [

        venta.id,

        new Date(venta.fecha)
            .toLocaleString("es-CO"),

        venta.cliente,

        venta.codigoProducto,

        venta.producto,

        venta.precioUnitario,

        venta.cantidad,

        venta.metodoPago,

        venta.total

    ]);

    const contenido = [encabezados, ...filas]
        .map(fila =>
            fila.map(escaparCSV).join(";")
        )
        .join("\r\n");

    const archivo = new Blob(
        ["\uFEFF", contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download =
        "Historial_Ventas_Saray_" +
        obtenerFechaLocal(new Date()) +
        ".csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}

document.addEventListener("DOMContentLoaded", () => {

    const tabla = document
        .getElementById("tablaHistorial");

    if (tabla) {

        ventas = JSON.parse(
            localStorage.getItem("ventasSaray") || "[]"
        );

        actualizarHistorialResumen();

        mostrarHistorial();

        document.getElementById("buscarVenta")
            .addEventListener("input", mostrarHistorial);

        document.getElementById("fechaHistorial")
            .addEventListener("change", mostrarHistorial);

        document.getElementById("filtroPago")
            .addEventListener("change", mostrarHistorial);

        document.getElementById("limpiarFiltros")
            .addEventListener("click", limpiarFiltrosHistorial);

        document.getElementById("exportarVentas")
            .addEventListener("click", exportarHistorialCSV);

    }

});
