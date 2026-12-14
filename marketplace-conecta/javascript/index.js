const id = nombre => document.getElementById(nombre);
const dinero = cantidad => "S/ " + Number(cantidad.toFixed(2));

// Cada oferta contiene el precio del artículo y el costo de envío.
const productos = [
  { nombre: "Audífonos Pro Inalámbricos", categoria: "Inalámbricos", rapido: true,
    ofertas: [[129, 11], [135, 15]], historial: [155, 148, 149, 142, 150] },
  { nombre: "Audífonos Noise Canceling", categoria: "Noise Canceling", rapido: true,
    ofertas: [[149, 11], [145, 10]], historial: [175, 165, 167, 158, 160] },
  { nombre: "Audífonos Livianos Bluetooth", categoria: "Bluetooth", rapido: false,
    ofertas: [[159, 11], [165, 15]], historial: [185, 180, 175, 169, 170] }
];
const favoritos = new Set();
let anterior = "rapida";
let pendiente = productos[0];
let comparado = productos[0];
let presupuesto = 150;
let asistencia = false;
let escala = 100;

function mostrar(vista) {
  for (const seccion of document.querySelectorAll("main section")) {
    seccion.hidden = seccion.id !== vista;
  }
  document.querySelector("nav").hidden = vista === "guiada";
  id("accesibilidad").hidden = vista !== "guiada";
  document.documentElement.style.fontSize = vista === "guiada" ? escala + "%" : "";
  document.body.classList.toggle("contraste", vista === "guiada" && id("contraste").checked);
  id("inicio").removeAttribute("aria-current");
  id("ofertas").removeAttribute("aria-current");
  if (vista !== "guiada") {
    id(vista === "rapida" ? "inicio" : "ofertas").setAttribute("aria-current", "page");
  }
  id(vista).querySelector("h1").focus({preventScroll: true});
  window.scrollTo(0, 0);
}

id("inicio").onclick = () => mostrar("rapida");
id("ofertas").onclick = () => mostrar("comparar");
id("volver").onclick = () => mostrar(anterior);
id("cancelar").onclick = () => {
  if (confirm("¿Quieres cancelar la compra y regresar al inicio?")) {
    id("telefono").value = "";
    seleccionar(null);
    mostrar("rapida");
  }
};

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function seleccionar(producto) {
  pendiente = producto;
  id("pendiente").hidden = !producto;
  id("estado").textContent = producto ? "" : "No hay compras pendientes.";
  if (producto) {
    id("nombre").textContent = producto.nombre;
    id("importe").textContent = dinero(producto.ofertas[0][0]);
  }
}

// La simulación solo reconoce palabras del catálogo, importes y entrega urgente.
function buscar() {
  const texto = normalizar(id("consulta").value);
  const inteligente = id("ia").checked;
  id("asistencia").textContent = "Asistencia IA: " + (inteligente ? "activada" : "desactivada");
  id("cambiar").textContent = inteligente ? "Desactivar IA" : "Activar IA";
  id("titulo").textContent = inteligente ? "Resultados recomendados por IA (simulación)" : "Resultados";
  const rapido = id("hoy").checked || (inteligente && /hoy|rapido|rapida|urgente/.test(texto));
  const monto = inteligente && texto.match(/\d+(?:[.,]\d+)?/);
  const limite = Math.min(Number(id("precio").value) || Infinity,
    monto ? Number(monto[0].replace(",", ".")) : Infinity);
  const palabras = texto.replace(/[^a-z ]/g, " ").split(/ +/).filter(p =>
    p.length > 2 && !"busco trabajar quiero necesito busca buscar para hoy entrega rapido rapida urgente menos que hasta soles precio por maximo con comprar dame unos unas los las".split(" ").includes(p));
  const lista = id("productos");
  lista.replaceChildren();
  for (const producto of productos) {
    const nombre = normalizar(producto.nombre);
    const coincide = inteligente
      ? palabras.every(p => (nombre + " " + normalizar(producto.categoria)).includes(p.replace(/s$/, "")))
      : nombre.includes(texto);
    const precio = producto.ofertas[0][0];
    if (!coincide || (rapido && !producto.rapido) || precio > limite || (texto.includes("menos de") && precio === limite)) continue;
    if (id("categoria").value && id("categoria").value !== producto.categoria) continue;
    const tarjeta = document.createElement("article");
    tarjeta.innerHTML = `<div class="producto">
      <button class="favorito" aria-label="Favorito: ${producto.nombre}" aria-pressed="${favoritos.has(producto)}">♡</button></div>
      <h3>${producto.nombre}</h3>
      <div class="fila"><strong>${dinero(precio)}</strong>
      <span>${document.querySelector(".rapido svg").outerHTML} Entrega: ${producto.rapido ? 24 : 48} h</span></div>
      <button aria-label="Ver producto: ${producto.nombre}">Ver producto</button>`;
    tarjeta.querySelector(".favorito").onclick = evento => {
      if (favoritos.has(producto)) favoritos.delete(producto);
      else favoritos.add(producto);
      evento.currentTarget.setAttribute("aria-pressed", favoritos.has(producto));
    };
    tarjeta.querySelector("article > button").onclick = () => {
      seleccionar(producto);
      id("estado").textContent = "Selección actualizada.";
      id("continuar").focus();
    };
    lista.append(tarjeta);
  }
  if (!lista.children.length) lista.textContent = "Sin resultados. Prueba otro producto o cambia los filtros.";
}

id("buscar").onsubmit = evento => {
  evento.preventDefault();
  buscar();
};
id("buscar").onchange = evento => {
  if (evento.target !== id("consulta")) buscar();
};
id("cambiar").onclick = () => id("ia").click();
id("modificar").onclick = () => id("consulta").focus();
id("descartar").onclick = () => {
  seleccionar(null);
  id("consulta").focus();
};
id("continuar").onclick = () => entregar(pendiente, 0, "rapida");

function costos([precio, envio], resumen = false) {
  return `<dl>
    ${resumen ? "" : "<div><dt>Precio del producto</dt><dd><b>" + dinero(precio) + "</b></dd></div>"}
    <div><dt>Envío</dt><dd>${dinero(envio)}</dd></div>
    <div><dt>Total</dt><dd>${dinero(precio + envio)}</dd></div>
  </dl>`;
}

function comparar(actualizado = false) {
  const totales = comparado.ofertas.map(([precio, envio]) => precio + envio);
  const mejor = totales[0] <= totales[1] ? 0 : 1;
  id("resultados").hidden = false;
  id("balance").textContent = actualizado ? "Presupuesto actualizado a " + dinero(presupuesto) : "";
  id("vendedores").replaceChildren();
  comparado.ofertas.forEach((oferta, i) => {
    const tarjeta = document.createElement("article");
    const exceso = totales[i] - presupuesto;
    tarjeta.innerHTML = `<h2><img src="images/logo.svg" alt=""> Vendedor ${"AB"[i]}
      ${i === mejor ? "<small>Mejor opción</small>" : ""}</h2>
      <div class="item"><div class="producto"></div><b>${comparado.nombre}</b></div>
      ${costos(oferta)}
      ${exceso > 0 ? "<p>Excede el presupuesto en " + dinero(exceso) + "</p>" : ""}
      <button class="${i === mejor ? "principal" : ""}" aria-label="Seleccionar vendedor ${"AB"[i]}">Seleccionar</button>`;
    tarjeta.querySelector("button").onclick = () => entregar(comparado, i, "comparar");
    id("vendedores").append(tarjeta);
  });
  id("consejo").hidden = false;
  id("detalle").hidden = true;
  id("motivo").setAttribute("aria-expanded", "false");
  id("recomendacion").textContent = "Con el vendedor " + "AB"[mejor] + " ahorrarías " +
    dinero(Math.abs(totales[0] - totales[1])) + " en el costo total. (Simulación)";
  id("detalle").textContent = "Con envío incluido, A cuesta " + dinero(totales[0]) + " y B cuesta " + dinero(totales[1]) + ".";
  graficar(comparado.historial);
}

function graficar(valores) {
  const meses = ["Ene", "Feb", "Mar", "Abr", "May"];
  const max = Math.ceil(Math.max(...valores) / 10) * 10;
  const puntos = valores.map((valor, i) => [45 + i * 45, 12 + (max - valor) * 2]);
  id("historial").textContent = valores.map((v,i) => meses[i] + " " + dinero(v)).join(" · ");
  id("grafico").innerHTML = `<svg viewBox="0 0 240 92" role="img" aria-label="${id("historial").textContent}">
    ${[0,1,2,3].map(i => `<text x="0" y="${15+i*20}">S/ ${max-i*10}</text>
      <path opacity=".25" d="M36 ${12+i*20}h201"/>`).join("")}
    <polyline points="${puntos.join(" ")}"/>
    ${puntos.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="2"/><text x="${x-8}" y="87">${meses[i]}</text>`).join("")}
  </svg>`;
}

id("consultar").onclick = () => {
  if (id("resultados").hidden) id("comparador").requestSubmit();
  id("consejo").hidden = false;
  id("motivo").focus();
};
id("comparador").onsubmit = evento => {
  evento.preventDefault();
  const termino = normalizar(id("busqueda").value);
  const encontrado = productos.find(p => termino.split(/ +/).every(t => normalizar(p.nombre).includes(t)));
  if (!termino || !encontrado) {
    id("resultados").hidden = true;
    id("balance").textContent = "Prueba con audífonos, Noise Canceling o Bluetooth.";
    return;
  }
  comparado = encontrado;
  presupuesto = Number(id("tope").value);
  comparar(true);
};
id("motivo").onclick = () => {
  id("detalle").hidden = !id("detalle").hidden;
  id("motivo").setAttribute("aria-expanded", String(!id("detalle").hidden));
};
id("omitir").onclick = () => {
  id("consejo").hidden = true;
  id("vendedores").querySelector("button").focus();
};

function entregar(producto, vendedor, origen) {
  anterior = origen;
  const oferta = producto.ofertas[vendedor];
  id("resumen").innerHTML = `<div class="item"><div class="producto"></div><b>${producto.nombre}</b>
    <b>${dinero(oferta[0])}</b></div>${costos(oferta, true)}`;
  id("direccion").value = origen === "rapida" ? id("guardada").textContent : "";
  id("aviso").textContent = "";
  for (const campo of ["direccion", "telefono"]) id(campo).removeAttribute("aria-invalid");
  asistencia = false;
  id("mensaje").textContent = "¿Dónde deseas recibir tu producto?";
  mostrar("guiada");
}

function ajustar(cambio) {
  escala += cambio;
  document.documentElement.style.fontSize = escala + "%";
  id("menos").disabled = escala <= 90;
  id("mas").disabled = escala >= 150;
}
id("menos").onclick = () => ajustar(-10);
id("mas").onclick = () => ajustar(10);
id("contraste").onchange = () => document.body.classList.toggle("contraste", id("contraste").checked);
id("ayuda").onclick = () => {
  id("mensaje").textContent = "Revisa tu dirección, escribe tu teléfono y pulsa Continuar. Puedes regresar sin pagar.";
};
id("voz").onclick = () => {
  asistencia = true;
  id("mensaje").textContent = "Voz simulada activa. Revisa la calle, el número y el distrito.";
  id("direccion").focus();
};
id("telefono").onfocus = () => {
  if (asistencia) id("mensaje").textContent = "Escribe tu teléfono y pulsa Continuar para validar los datos.";
};
id("manual").onclick = () => {
  asistencia = false;
  id("mensaje").textContent = "Modo manual activo.";
  id("direccion").focus();
};
id("entrega").oninput = evento => {
  evento.target.removeAttribute("aria-invalid");
  id("aviso").textContent = "";
};
id("entrega").onsubmit = evento => {
  evento.preventDefault();
  const direccion = id("direccion");
  const telefono = id("telefono");
  let error;
  if (direccion.value.trim().length < 5) {
    error = direccion;
    id("aviso").textContent = "Escribe tu dirección completa, incluida la calle y el número.";
  } else if (!/^\+?\d{7,15}$/.test(telefono.value.replace(/[ ()-]/g, ""))) {
    error = telefono;
    id("aviso").textContent = "Ingresa un teléfono de 7 a 15 dígitos. Por ejemplo, 987 654 321.";
  }
  if (error) {
    error.setAttribute("aria-invalid", "true");
    error.focus();
  } else {
    id("aviso").textContent = "Datos validados. La simulación termina aquí. No se realizó ningún pago.";
  }
};

seleccionar(pendiente);
buscar();
comparar();
mostrar("rapida");


