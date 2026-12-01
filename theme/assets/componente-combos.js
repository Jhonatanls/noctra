/**
 * Mensajes de combos y gorra de regalo (SPEC-005 y SPEC-006).
 * Este código solo MUESTRA: el precio real lo calcula Shopify con los descuentos automáticos.
 * Los combos, los textos y el carrito llegan en el JSON de cada página (snippet combos-datos).
 */
const GRUPO_UNIDAD = { 'tenis-en-combo': 'par', 'gorras-en-combo': 'gorra' };

function formatoPesos(centavos) {
  const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: 'always' }).format(Math.round(centavos / 100));
  return '$' + numero;
}

function rellenar(plantilla, valores) {
  return plantilla.replace(/\{(\w+)\}/g, (_, clave) => (clave in valores ? valores[clave] : ''));
}

class MensajesCombos extends HTMLElement {
  async connectedCallback() {
    const crudo = this.querySelector('script[data-combos-datos]');
    if (!crudo) return;
    try {
      this.datos = JSON.parse(crudo.textContent);
      this.motor = await import(this.dataset.motor);
    } catch (error) {
      return;
    }
    this.pintar();
  }

  unidades(grupo, n) {
    const clave = GRUPO_UNIDAD[grupo];
    if (!clave) return '';
    const t = this.datos.textos;
    return n === 1 ? t[`${clave}_uno`] : rellenar(t[`${clave}_otros`], { n });
  }

  /** Texto "1 gorra" o "2 pares y 1 gorra" con lo que le falta al carrito para un combo. */
  textoFaltan(faltan) {
    const partes = new Map();
    if (faltan.compra > 0) partes.set(faltan.grupoCompra, (partes.get(faltan.grupoCompra) ?? 0) + faltan.compra);
    if (faltan.lleva > 0) partes.set(faltan.grupoLleva, (partes.get(faltan.grupoLleva) ?? 0) + faltan.lleva);
    return [...partes].map(([grupo, n]) => this.unidades(grupo, n)).join(' y ');
  }

  /** Texto "3 pares" o "1 par y 1 gorra" a partir de { grupo: unidades } de siguientePaso. */
  textoAgregar(agregar) {
    return Object.entries(agregar).map(([grupo, n]) => this.unidades(grupo, n)).join(' y ');
  }

  /** "Agrega 1 gorra y …, o agrega 1 par de tenis y …": una frase por cada promoción a un artículo. */
  textoOpciones(opciones, porId, real) {
    const t = this.datos.textos;
    const partes = opciones.map((o) => {
      const faltan = this.textoAgregar(o.agregar);
      if (real && o.comboId === real.combo.id) {
        return rellenar(t.opcion_repite, { faltan, combo: o.nombre, veces: o.usos, ahorro: formatoPesos(o.ahorroTotal) });
      }
      return rellenar(t.opcion, { faltan, beneficio: porId.get(o.comboId)?.beneficio ?? '' });
    });
    const frase = partes.join(t.opcion_union);
    return frase.charAt(0).toUpperCase() + frase.slice(1) + '.';
  }

  /**
   * Resultado del motor si se agregan unidades hipotéticas ({ grupo: unidades }). El precio de cada unidad es
   * el más alto de ese grupo en el carrito o, si no hay, el de referencia de la colección. Sin precio: null.
   */
  conAgregado(agregar) {
    const { lineas, combos, hoy } = this.datos;
    const referencia = this.datos.precios ?? {};
    const extra = [];
    for (const [grupo, n] of Object.entries(agregar)) {
      if (!n) continue;
      const precios = lineas.filter((l) => l.grupo === grupo).map((l) => l.precio);
      const precio = precios.length ? Math.max(...precios) : referencia[grupo];
      if (!Number.isInteger(precio)) return null;
      extra.push({ id: `hipotetico-${grupo}`, precio, cantidad: n, grupo });
    }
    return this.motor.evaluarCarrito([...lineas, ...extra], combos.filter((c) => c.activo !== false), { hoy });
  }

  pintar() {
    const { lineas, combos, descuentos, hoy, textos: t, pagina } = this.datos;
    const preciosReferencia = Object.fromEntries(Object.entries(this.datos.precios ?? {}).filter(([, v]) => Number.isInteger(v)));
    const unArticulo = typeof this.motor.opcionesAUnArticulo === 'function' && t.opcion
      ? this.motor.opcionesAUnArticulo(lineas, combos.filter((c) => c.activo !== false), { hoy, preciosReferencia })
      : [];
    const contexto = this.dataset.contexto || 'carrito';
    const estado = this.motor.estadoCombos(lineas, combos, { hoy });
    const porId = new Map(combos.map((c) => [c.id, c]));
    const mensajes = [];
    let textoActivo = '';

    // El combo activo es el que Shopify realmente aplicó (mismo título que el descuento del admin)
    let real = null;
    for (const combo of combos) {
      const aplicacion = descuentos.find((d) => d.titulo === combo.nombre);
      if (aplicacion && combo.activo !== false) { real = { combo, monto: aplicacion.monto }; break; }
    }

    let destacar = !!real;
    if (real) {
      textoActivo = rellenar(t.activo, { combo: real.combo.nombre, ahorro: formatoPesos(real.monto) });
      let texto = textoActivo;
      // Cada promoción a la que el carrito está a un artículo (cada una sube el ahorro). Si no hay, solo se
      // propone repetir la misma promoción: nunca cambiar la que ya se aplicó por otra (p. ej. con 3 tenis
      // no se ofrece agregar una gorra).
      const paso = unArticulo.length ? null : this.motor.siguientePaso(lineas, combos, { hoy });
      if (unArticulo.length) {
        texto += ' ' + this.textoOpciones(unArticulo, porId, real);
      } else if (paso && paso.comboId === real.combo.id && paso.ahorroTotal > real.monto) {
        const valores = { faltan: this.textoAgregar(paso.agregar), combo: paso.nombre, ahorro: formatoPesos(paso.ahorroTotal), veces: paso.usos };
        texto += ' ' + rellenar(t.repite, valores);
      }
      mensajes.push(texto);

      const otros = estado.combos.filter((e) => e.califica && e.comboId !== real.combo.id);
      if (otros.length && contexto === 'carrito') {
        mensajes.push(rellenar(t.elegido, { combo: real.combo.nombre, ahorro: formatoPesos(real.monto) }));
      }
      const { lleva } = real.combo;
      if (lleva.valor.tipo === 'gratis') {
        const gorras = lineas.filter((l) => l.grupo === lleva.grupo);
        const cantidad = gorras.reduce((s, l) => s + l.cantidad, 0);
        const estimado = estado.resultado.aplicaciones;
        const usos = estimado[0]?.comboId === real.combo.id ? estimado.length : 1;
        const gratis = usos * lleva.cantidad;
        if (cantidad > gratis) {
          const precio = Math.min(...gorras.map((l) => l.precio));
          mensajes.push(rellenar(t.extra_gorra, { combo: real.combo.nombre, gratis: this.unidades(lleva.grupo, gratis), precio_gorra: formatoPesos(precio) }));
        }
      }
      if (contexto === 'carrito') mensajes.push(t.aplicado_nota);
    } else {
      const requerido = (id) => porId.get(id).compra.cantidad + porId.get(id).lleva.cantidad;
      const ahorroActual = estado.resultado?.descuentoTotal ?? 0;
      const mejora = (f) => {
        const agregar = {};
        if (f.compra > 0) agregar[f.grupoCompra] = (agregar[f.grupoCompra] ?? 0) + f.compra;
        if (f.lleva > 0) agregar[f.grupoLleva] = (agregar[f.grupoLleva] ?? 0) + f.lleva;
        const con = this.conAgregado(agregar);
        return !!con && con.descuentoTotal > ahorroActual;
      };
      const candidatos = estado.combos
        .filter((e) => !e.califica && e.faltan.total > 0 && e.faltan.total < requerido(e.comboId) && mejora(e.faltan))
        .sort((a, b) => Number(b.elegirLleva) - Number(a.elegirLleva) || a.faltan.total - b.faltan.total);
      if (unArticulo.length) {
        // A un artículo de una o varias promociones: se avisa de todas
        destacar = true;
        mensajes.push(this.textoOpciones(unArticulo, porId, null));
      } else if (candidatos.length) {
        const c = candidatos[0];
        const combo = porId.get(c.comboId);
        destacar = true;
        mensajes.push(rellenar(t.agrega, { faltan: this.textoFaltan(c.faltan), combo: combo.nombre, beneficio: combo.beneficio }));
      } else if (contexto === 'ficha' && !pagina.premium) {
        const vigentes = combos.filter((c) => c.activo !== false);
        vigentes.sort((a, b) => (a.compra.cantidad + a.lleva.cantidad) - (b.compra.cantidad + b.lleva.cantidad));
        if (vigentes.length && !estado.combos.some((e) => e.califica)) {
          mensajes.push(rellenar(t.arma, { detalle: vigentes[0].detalle, precio: vigentes[0].precio }));
        }
      }
    }

    if (contexto === 'carrito' && lineas.some((l) => l.grupo)) {
      const tope = Math.max(...combos.map((c) => c.limitePorPedido ?? 1));
      mensajes.push(t.no_acumulan, tope > 1 ? rellenar(t.varios_usos, { n: tope }) : t.un_uso);
    }

    const visibles = contexto === 'ficha' ? mensajes.slice(0, 1) : mensajes;
    const lista = this.querySelector('[data-lista]');
    lista.replaceChildren(...visibles.map((texto, i) => {
      const li = document.createElement('li');
      const principal = i === 0 && (destacar || contexto === 'ficha');
      li.className = principal ? 'combos-mensajes__item combos-mensajes__item--principal' : 'combos-mensajes__item';
      li.textContent = texto;
      return li;
    }));

    // La gorra de regalo solo se ofrece si al agregarla esa promoción se aplica y el ahorro sube
    // (con 3 tenis, Shopify aplica la de 3 tenis y la gorra se cobraría completa)
    const regalo = document.querySelector('[data-regalo]');
    if (regalo) {
      const id = regalo.dataset.regaloCombo;
      const comboRegalo = porId.get(id);
      const con = comboRegalo ? this.conAgregado({ [comboRegalo.lleva.grupo]: comboRegalo.lleva.cantidad }) : null;
      const base = estado.resultado?.descuentoTotal ?? 0;
      regalo.hidden = !(con && con.descuentoTotal > base && con.aplicaciones.some((a) => a.comboId === id));
    }

    this.dispatchEvent(new CustomEvent('combos:actualizado', {
      bubbles: true,
      detail: { activo: textoActivo, mensaje: destacar ? visibles[0] ?? '' : '' },
    }));
  }
}
if (!customElements.get('mensajes-combos')) customElements.define('mensajes-combos', MensajesCombos);

/**
 * Envuelve la sección del carrito: agrega la gorra de regalo y cambia cantidades (botones − y +
 * o el campo) sin recargar, y refresca la sección para que total, descuentos de Shopify y
 * mensajes de combo queden al día. Sin JavaScript sigue el botón "Actualizar cantidades".
 * Avisa con el evento `carrito:cambio` (theme.js actualiza el contador del encabezado).
 */
class CarritoCombos extends HTMLElement {
  connectedCallback() {
    this.addEventListener('submit', (evento) => {
      const formulario = evento.target.closest('[data-regalo-formulario]');
      if (!formulario) return;
      evento.preventDefault();
      this.agregarRegalo(formulario);
    });
    // Botones − y +: cambian el número al instante y se guardan juntos tras una pausa corta
    this.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-paso]');
      if (!boton) return;
      evento.preventDefault();
      if (this.ocupado) return;
      const campo = boton.parentElement.querySelector('input[data-clave]');
      if (!campo) return;
      const paso = Number(boton.dataset.paso);
      const actual = Math.max(0, Number.parseInt(campo.value, 10) || 0);
      const maximo = campo.max ? Number(campo.max) : Infinity;
      const nuevo = Math.min(maximo, Math.max(0, actual + paso));
      if (nuevo === actual) {
        if (paso > 0) this.anunciar(this.textos().sin_stock);
        return;
      }
      campo.value = String(nuevo);
      this.programar({ variante: boton.dataset.variante, paso: boton.dataset.paso });
    });
    this.addEventListener('change', (evento) => {
      const campo = evento.target;
      if (!campo.matches('input[data-clave]') || this.ocupado) return;
      const maximo = campo.max ? Number(campo.max) : Infinity;
      const valor = Math.max(0, Number.parseInt(campo.value, 10) || 0);
      if (valor > maximo) {
        campo.value = String(maximo);
        this.anunciar(this.textos().sin_stock);
      }
      this.programar({ variante: campo.dataset.variante, paso: null });
    });
    this.addEventListener('combos:actualizado', (evento) => {
      if (!this.pendiente) return;
      const textos = this.textos();
      this.anunciar(`${textos.regalo_agregada} ${evento.detail.activo}`.trim());
      this.pendiente = false;
    });
  }

  textos() {
    const crudo = this.querySelector('script[data-combos-datos]');
    try { return JSON.parse(crudo.textContent).textos; } catch (error) { return { regalo_agregada: '', regalo_error: '', sin_stock: '' }; }
  }

  anunciar(texto) {
    const anuncio = this.querySelector('[data-anuncio-combos]');
    if (!anuncio || !texto) return;
    anuncio.textContent = '';
    requestAnimationFrame(() => { anuncio.textContent = texto; });
  }

  async agregarRegalo(formulario) {
    const boton = formulario.querySelector('button[type="submit"]');
    const error = formulario.querySelector('[data-regalo-error]');
    if (error) error.hidden = true;
    if (boton) boton.disabled = true;
    try {
      const id = Number(new FormData(formulario).get('id'));
      const respuesta = await fetch(this.dataset.agregar, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: [{ id, quantity: 1 }] }),
      });
      if (!respuesta.ok) throw new Error('agregar');
      this.pendiente = true;
      await this.refrescar();
      this.querySelector('[data-foco]')?.focus();
      document.dispatchEvent(new CustomEvent('carrito:cambio'));
    } catch (fallo) {
      // Se muestra el error junto al botón y se deja intentar de nuevo
      if (error) { error.textContent = this.textos().regalo_error; error.hidden = false; }
      if (boton) boton.disabled = false;
    }
  }

  /** Vuelve a pintar la sección con la Section Rendering API (precios y descuentos reales de Shopify). */
  async refrescar() {
    const html = await (await fetch(`${this.dataset.url}?section_id=${encodeURIComponent(this.dataset.seccion)}`)).text();
    const nuevo = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-reemplazable]');
    const actual = this.querySelector('[data-reemplazable]');
    if (!nuevo || !actual) throw new Error('refrescar');
    actual.replaceChildren(...nuevo.childNodes);
  }

  programar(foco) {
    this.foco = foco;
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.actualizarCantidades(), 450);
  }

  /**
   * Envía las cantidades a /cart/update.js y refresca la sección.
   * Shopify puede dividir una misma referencia en dos líneas cuando un combo aplica a parte de ella,
   * y esas líneas pueden compartir la misma clave: por eso se SUMAN las cantidades por clave
   * (enviar cada línea por separado hacía que la última pisara a la primera).
   * Solo hay una solicitud a la vez; mientras tanto los botones no responden.
   */
  async actualizarCantidades() {
    if (this.ocupado) return;
    const textos = this.textos();
    const updates = {};
    for (const campo of this.querySelectorAll('input[data-clave]')) {
      const clave = campo.dataset.clave;
      updates[clave] = (updates[clave] ?? 0) + Math.max(0, Number.parseInt(campo.value, 10) || 0);
    }
    this.ocupado = true;
    this.setAttribute('aria-busy', 'true');
    let fallo = false;
    let sinStock = false;
    try {
      const respuesta = await fetch(`${this.dataset.url}/update.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ updates }),
      });
      fallo = !respuesta.ok;
      sinStock = respuesta.status === 422;
    } catch (error) {
      fallo = true;
    }
    try {
      await this.refrescar();
    } catch (error) {
      window.location.reload();
      return;
    }
    this.ocupado = false;
    this.removeAttribute('aria-busy');
    document.dispatchEvent(new CustomEvent('carrito:cambio'));

    // El foco vuelve al mismo botón (− o +) o al campo de esa referencia, aunque la línea haya cambiado de clave
    const { variante, paso } = this.foco ?? {};
    const destino = (paso && this.querySelector(`[data-paso="${paso}"][data-variante="${variante}"]`))
      || this.querySelector(`input[data-variante="${variante}"]`)
      || this.querySelector('[data-foco]');
    destino?.focus();

    const total = this.querySelector('[data-total]')?.textContent.trim() ?? '';
    if (sinStock) this.anunciar(textos.sin_stock);
    else this.anunciar(fallo ? textos.cantidades_error : rellenar(textos.cantidades_actualizadas, { total }));
  }
}

if (!customElements.get('carrito-combos')) customElements.define('carrito-combos', CarritoCombos);
