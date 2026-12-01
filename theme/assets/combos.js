// GENERADO por scripts/sync-combos.mjs desde packages/combos/src/combos.js. No editar a mano.
/**
 * Lógica pura de combos "Compra X lleva Y" (SPEC-005).
 *
 * IMPORTANTE: esta lógica NO cobra nada. El precio real lo pone Shopify con descuentos
 * automáticos nativos "Compra X lleva Y" (plan Basic, sin Functions propias). Este módulo solo
 * existe para que el tema calcule y MUESTRE en el carrito el ahorro esperado y mensajes como
 * "Agrega 1 par y te llevas la gorra gratis". Debe reproducir las reglas de los descuentos configurados
 * en el admin; si se cambian allá, se cambian en la configuración que el tema le pasa aquí.
 * Fuente única: este archivo; el tema usa la copia de theme/assets/combos.js (npm run sync:combos).
 *
 * Precios y montos en centavos de COP, igual que Shopify (cart.items[].final_price / original_price).
 *
 * API pública (exports):
 *   comboVigente(combo, hoy)                  -> boolean
 *   evaluarCarrito(lineas, combos, { hoy })   -> Resultado (qué combo aplica y cuánto ahorra)
 *   estadoCombos(lineas, combos, { hoy })     -> Estado (aplicado + qué falta para cada combo)
 *   siguientePaso(lineas, combos, { hoy, maxUnidades?, preciosReferencia? })
 *                                             -> lo mínimo que conviene agregar para ahorrar más, o null
 *   grupoDesdeEtiquetas(etiquetas)            -> string | null (ayuda opcional)
 *
 * Formato de datos que el tema debe pasar:
 *   Linea = { id: string, precio: number, cantidad: number, grupo: string | null }
 *     - id: clave de la línea del carrito (line.key); precio: precio unitario en centavos
 *       (usar original_price: el descuento nativo se calcula sobre el precio de lista);
 *       grupo: identificador de la colección a la que pertenece el producto, p. ej.
 *       'tenis-en-combo' o 'gorras-en-combo' (el tema lo deduce del handle de la colección;
 *       los grupos deben coincidir con compra.grupo / lleva.grupo). Sin grupo = fuera de combos.
 *   Combo = {
 *     id, nombre, tipo: 'compraXllevaY',
 *     compra: { grupo, cantidad },
 *     lleva:  { grupo, cantidad, valor: { tipo: 'gratis' } | { tipo: 'porcentaje', valor: 1..100 }
 *                                      | { tipo: 'monto', valor: centavos por unidad } },
 *     limitePorPedido: n (por defecto 1; el equipo usa 3), desde?: 'YYYY-MM-DD', hasta?: 'YYYY-MM-DD', activo?: boolean
 *   }
 *   Los combos vienen de configuración editable (metacampos/metaobjetos o ajustes del tema).
 *
 * Reglas modeladas:
 *   - Solo se aplica UN combo por pedido (los descuentos no se combinan entre sí): el de mayor
 *     ahorro TOTAL; cada combo se repite hasta limitePorPedido y se compara con todos sus usos
 *     (p. ej. con 2 tenis + 2 gorras, una promo ×2 puede ahorrar más que otra ×1). Un combo sin
 *     ahorro positivo nunca se aplica.
 *   - Las unidades de "compra" son las más caras del grupo. Las de "lleva" son las de MENOR
 *     precio entre las elegibles restantes. Si compra y lleva son el mismo grupo, las unidades
 *     se reparten del mismo conjunto (primero las más caras compran, la más barata se lleva).
 *   - 'monto' descuenta ese valor por unidad "lleva", sin superar su precio.
 */

/** Indica si un combo está vigente y bien formado en la fecha dada (YYYY-MM-DD, hora de Colombia). */
export function comboVigente(combo, hoy) {
  if (!combo || combo.tipo !== 'compraXllevaY') return false;
  if (combo.activo === false) return false;
  if (combo.desde && hoy < combo.desde) return false;
  if (combo.hasta && hoy > combo.hasta) return false;
  const { compra, lleva } = combo;
  if (!compra?.grupo || !lleva?.grupo) return false;
  if (!Number.isInteger(compra.cantidad) || compra.cantidad <= 0) return false;
  if (!Number.isInteger(lleva.cantidad) || lleva.cantidad <= 0) return false;
  const v = lleva.valor;
  if (!v) return false;
  if (v.tipo === 'gratis') return true;
  if (v.tipo === 'porcentaje') return typeof v.valor === 'number' && v.valor > 0 && v.valor <= 100;
  if (v.tipo === 'monto') return Number.isInteger(v.valor) && v.valor > 0;
  return false;
}

function hoyColombia(opciones) {
  return opciones.hoy ?? new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Descuento de una unidad "lleva" según el valor del combo (centavos, nunca mayor al precio). */
function descuentoUnidad(valor, precio) {
  if (valor.tipo === 'gratis') return precio;
  if (valor.tipo === 'porcentaje') return Math.min(precio, Math.round((precio * valor.valor) / 100));
  return Math.min(precio, valor.valor);
}

/** Expande líneas en unidades; las de la misma línea comparten lineaId. Mayor a menor precio. */
function expandir(lineas) {
  const unidades = [];
  for (const l of lineas) {
    if (!l.grupo) continue;
    for (let i = 0; i < l.cantidad; i++) unidades.push({ lineaId: l.id, precio: l.precio, grupo: l.grupo });
  }
  return unidades.sort((a, b) => b.precio - a.precio);
}

/** Elige unidades de compra (las más caras) y de lleva (las más baratas restantes), o null. */
function seleccionar(combo, disponibles) {
  const { compra, lleva } = combo;
  const deCompra = disponibles.filter((u) => u.grupo === compra.grupo);
  if (deCompra.length < compra.cantidad) return null;
  const compradas = deCompra.slice(0, compra.cantidad);
  const restantes = disponibles.filter((u) => u.grupo === lleva.grupo && !compradas.includes(u));
  if (restantes.length < lleva.cantidad) return null;
  const llevadas = restantes.slice(restantes.length - lleva.cantidad);
  return { compradas, llevadas };
}

function ahorroDe(combo, llevadas) {
  return llevadas.reduce((s, u) => s + descuentoUnidad(combo.lleva.valor, u.precio), 0);
}

/** Aplica un combo tantas veces como permita su límite por pedido y devuelve sus usos. */
function aplicarCombo(combo, unidades) {
  let disponibles = unidades;
  const aplicaciones = [];
  const limite = combo.limitePorPedido ?? 1;
  for (let uso = 0; uso < limite; uso++) {
    const sel = seleccionar(combo, disponibles);
    if (!sel) break;
    const ahorro = ahorroDe(combo, sel.llevadas);
    if (ahorro <= 0) break;
    const reparto = sel.llevadas.map((u) => ({ lineaId: u.lineaId, descuento: descuentoUnidad(combo.lleva.valor, u.precio) }));
    aplicaciones.push({ comboId: combo.id, nombre: combo.nombre, ahorro, reparto });
    const usadas = new Set([...sel.compradas, ...sel.llevadas]);
    disponibles = disponibles.filter((u) => !usadas.has(u));
  }
  return { aplicaciones, ahorro: aplicaciones.reduce((s, a) => s + a.ahorro, 0) };
}

/**
 * Calcula qué combo aplica (uno solo, el de mayor ahorro TOTAL contando sus usos repetidos
 * hasta limitePorPedido) y el total esperado.
 * @returns {{ aplicaciones: Array<{comboId, nombre, ahorro, reparto}>, descuentoTotal: number,
 *             descuentoPorLinea: Record<string, number>, subtotal: number, total: number }}
 */
export function evaluarCarrito(lineas, combos, opciones = {}) {
  const hoy = hoyColombia(opciones);
  const vigentes = combos.filter((c) => comboVigente(c, hoy));
  const subtotal = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
  const unidades = expandir(lineas);

  let mejor = { aplicaciones: [], ahorro: 0 };
  for (const combo of vigentes) {
    const intento = aplicarCombo(combo, unidades);
    if (intento.ahorro > mejor.ahorro) mejor = intento;
  }
  const { aplicaciones } = mejor;

  const descuentoPorLinea = {};
  for (const ap of aplicaciones) {
    for (const r of ap.reparto) descuentoPorLinea[r.lineaId] = (descuentoPorLinea[r.lineaId] ?? 0) + r.descuento;
  }
  const descuentoTotal = aplicaciones.reduce((s, a) => s + a.ahorro, 0);
  return { aplicaciones, descuentoTotal, descuentoPorLinea, subtotal, total: subtotal - descuentoTotal };
}

/**
 * Lo mínimo que conviene agregar al carrito para ahorrar más (pasar a un combo mejor o
 * repetir el actual), probando hasta `maxUnidades` unidades nuevas de los grupos de combo.
 * Cada unidad hipotética toma el mayor precio de su grupo en el carrito; si el grupo no está
 * en el carrito, se usa `preciosReferencia[grupo]` o se omite.
 * @returns {{ agregar: Record<string, number>, unidades: number, comboId: string, nombre: string,
 *             usos: number, ahorroTotal: number, ahorroExtra: number } | null}
 */
export function siguientePaso(lineas, combos, opciones = {}) {
  const hoy = hoyColombia(opciones);
  const maxUnidades = opciones.maxUnidades ?? 3;
  const referencia = opciones.preciosReferencia ?? {};
  const base = evaluarCarrito(lineas, combos, { hoy });
  const grupos = [...new Set(combos.filter((c) => comboVigente(c, hoy)).flatMap((c) => [c.compra.grupo, c.lleva.grupo]))];
  const precio = (g) => {
    const precios = lineas.filter((l) => l.grupo === g).map((l) => l.precio);
    return precios.length ? Math.max(...precios) : referencia[g];
  };
  const conPrecio = grupos.filter((g) => Number.isInteger(precio(g)));

  // Todas las formas de repartir 1..maxUnidades unidades entre los grupos
  const repartos = [];
  const armar = (i, quedan, actual) => {
    if (i === conPrecio.length) {
      const n = Object.values(actual).reduce((s, x) => s + x, 0);
      if (n > 0) repartos.push({ ...actual });
      return;
    }
    for (let k = 0; k <= quedan; k++) armar(i + 1, quedan - k, k ? { ...actual, [conPrecio[i]]: k } : actual);
  };
  armar(0, maxUnidades, {});

  let mejor = null;
  for (const agregar of repartos) {
    const extra = Object.entries(agregar).map(([g, n], i) => ({ id: `hipotetica-${i}`, precio: precio(g), cantidad: n, grupo: g }));
    const r = evaluarCarrito([...lineas, ...extra], combos, { hoy });
    const ahorroExtra = r.descuentoTotal - base.descuentoTotal;
    if (ahorroExtra <= 0 || !r.aplicaciones.length) continue;
    const unidades = Object.values(agregar).reduce((s, x) => s + x, 0);
    if (!mejor || unidades < mejor.unidades || (unidades === mejor.unidades && ahorroExtra > mejor.ahorroExtra)) {
      mejor = {
        agregar, unidades, comboId: r.aplicaciones[0].comboId, nombre: r.aplicaciones[0].nombre,
        usos: r.aplicaciones.length, ahorroTotal: r.descuentoTotal, ahorroExtra,
      };
    }
  }
  return mejor;
}

/**
 * Todas las promociones que se activan (o mejoran el ahorro) agregando UN solo artículo de algún
 * grupo. Sirve para avisar de cada promoción a la que el carrito está a un artículo, y de las dos
 * cuando dos promociones distintas quedan a la misma distancia (p. ej. con 1 par: una gorra o otro par).
 * El artículo hipotético toma el mayor precio de su grupo en el carrito o `preciosReferencia[grupo]`.
 * @returns {Array<{ agregar: Record<string, number>, comboId: string, nombre: string, usos: number,
 *                   ahorroTotal: number, ahorroExtra: number, total: number }>} de menor a mayor total
 */
export function opcionesAUnArticulo(lineas, combos, opciones = {}) {
  const hoy = hoyColombia(opciones);
  const referencia = opciones.preciosReferencia ?? {};
  const base = evaluarCarrito(lineas, combos, { hoy });
  const grupos = [...new Set(combos.filter((c) => comboVigente(c, hoy)).flatMap((c) => [c.compra.grupo, c.lleva.grupo]))];
  const precio = (g) => {
    const precios = lineas.filter((l) => l.grupo === g).map((l) => l.precio);
    return precios.length ? Math.max(...precios) : referencia[g];
  };

  const porCombo = new Map();
  for (const grupo of grupos) {
    const p = precio(grupo);
    if (!Number.isInteger(p)) continue;
    const r = evaluarCarrito([...lineas, { id: 'hipotetica', precio: p, cantidad: 1, grupo }], combos, { hoy });
    const ahorroExtra = r.descuentoTotal - base.descuentoTotal;
    if (ahorroExtra <= 0 || !r.aplicaciones.length) continue;
    const opcion = {
      agregar: { [grupo]: 1 }, comboId: r.aplicaciones[0].comboId, nombre: r.aplicaciones[0].nombre,
      usos: r.aplicaciones.length, ahorroTotal: r.descuentoTotal, ahorroExtra, total: r.total,
    };
    const previa = porCombo.get(opcion.comboId);
    if (!previa || opcion.ahorroExtra > previa.ahorroExtra) porCombo.set(opcion.comboId, opcion);
  }
  return [...porCombo.values()].sort((a, b) => a.total - b.total);
}

/**
 * Estado de cada combo vigente para armar mensajes del carrito.
 * Cada elemento de `combos`:
 *   { comboId, nombre, califica, aplicado, faltan: { compra, lleva, total, grupoCompra, grupoLleva },
 *     elegirLleva }
 *   - califica: el carrito ya tiene las unidades que el combo exige y habría ahorro.
 *   - aplicado: es el combo que realmente se aplica (el de mayor ahorro).
 *   - faltan.compra / faltan.lleva: unidades que faltan en cada parte (0 si ya están).
 *   - elegirLleva: la parte "compra" ya está completa, falta la parte "lleva" y esta es gratis
 *     (p. ej. la promo 2 tenis + 1 gorra con 2 tenis y sin gorra: mostrar "Elige tu gorra de regalo").
 * `sugerencia`: el combo no calificado al que menos le falta y con algún avance en el carrito, o null.
 * @returns {{ aplicado: object | null, combos: object[], sugerencia: object | null, resultado: object }}
 */
export function estadoCombos(lineas, combos, opciones = {}) {
  const hoy = hoyColombia(opciones);
  const resultado = evaluarCarrito(lineas, combos, { hoy });
  const aplicadoId = resultado.aplicaciones[0]?.comboId ?? null;
  const unidades = expandir(lineas);
  const cuenta = (g) => unidades.filter((u) => u.grupo === g).length;

  const estados = combos.filter((c) => comboVigente(c, hoy)).map((combo) => {
    const { compra, lleva } = combo;
    let faltaCompra;
    let faltaLleva;
    if (compra.grupo === lleva.grupo) {
      const n = cuenta(compra.grupo);
      faltaCompra = Math.max(0, compra.cantidad - n);
      faltaLleva = Math.max(0, compra.cantidad + lleva.cantidad - n) - faltaCompra;
    } else {
      faltaCompra = Math.max(0, compra.cantidad - cuenta(compra.grupo));
      faltaLleva = Math.max(0, lleva.cantidad - cuenta(lleva.grupo));
    }
    const total = faltaCompra + faltaLleva;
    const sel = total === 0 ? seleccionar(combo, unidades) : null;
    const califica = !!sel && ahorroDe(combo, sel.llevadas) > 0;
    return {
      comboId: combo.id,
      nombre: combo.nombre,
      califica,
      aplicado: combo.id === aplicadoId,
      faltan: { compra: faltaCompra, lleva: faltaLleva, total, grupoCompra: compra.grupo, grupoLleva: lleva.grupo },
      elegirLleva: faltaCompra === 0 && faltaLleva > 0 && lleva.valor.tipo === 'gratis',
    };
  });

  const candidatos = estados.filter((e) => !e.califica && e.faltan.total > 0
    && (e.faltan.total < cuentaRequerida(combos, e.comboId)));
  candidatos.sort((a, b) => a.faltan.total - b.faltan.total);
  return {
    aplicado: resultado.aplicaciones[0] ?? null,
    combos: estados,
    sugerencia: candidatos[0] ?? null,
    resultado,
  };
}

/** Unidades totales que exige un combo (para saber si el carrito ya tiene algún avance). */
function cuentaRequerida(combos, id) {
  const c = combos.find((x) => x.id === id);
  return c.compra.cantidad + c.lleva.cantidad;
}

/** Devuelve el grupo de un producto a partir de sus etiquetas (`grupo-tenis` → `tenis`). */
export function grupoDesdeEtiquetas(etiquetas = []) {
  const etiqueta = etiquetas.find((t) => String(t).toLowerCase().startsWith('grupo-'));
  return etiqueta ? String(etiqueta).toLowerCase().slice('grupo-'.length) : null;
}
