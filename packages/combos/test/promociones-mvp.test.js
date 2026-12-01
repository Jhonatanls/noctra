// Promociones del MVP (decisión del equipo, 30 nov 2026): precios de lista tenis $169.900 y gorra $49.900.
// En el checkout las aplican 4 descuentos nativos "Compra X lleva Y", con tope de 3 usos por pedido y
// sin combinarse entre sí: Shopify aplica el que más ahorra. El motor reproduce eso para los mensajes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluarCarrito, opcionesAUnArticulo } from '../src/combos.js';

const p = (pesos) => pesos * 100; // pesos → centavos
const HOY = '2026-12-01';
const T = 'tenis-en-combo';
const G = 'gorras-en-combo';

const monto = (pesos) => ({ tipo: 'monto', valor: p(pesos) });
const PROMOS = [
  { id: 'combo-1', nombre: 'Promo 1 tenis + 1 gorra', tipo: 'compraXllevaY', limitePorPedido: 3,
    compra: { grupo: T, cantidad: 1 }, lleva: { grupo: G, cantidad: 1, valor: monto(19900) } },
  { id: 'combo-2', nombre: 'Promo 2 tenis', tipo: 'compraXllevaY', limitePorPedido: 3,
    compra: { grupo: T, cantidad: 1 }, lleva: { grupo: T, cantidad: 1, valor: monto(39900) } },
  { id: 'combo-3', nombre: 'Promo 2 tenis + 1 gorra', tipo: 'compraXllevaY', limitePorPedido: 3,
    compra: { grupo: T, cantidad: 2 }, lleva: { grupo: G, cantidad: 1, valor: { tipo: 'gratis' } } },
  { id: 'combo-4', nombre: 'Promo 3 tenis', tipo: 'compraXllevaY', limitePorPedido: 3,
    compra: { grupo: T, cantidad: 2 }, lleva: { grupo: T, cantidad: 1, valor: monto(89800) } },
];

const tenis = (n) => ({ id: 't', precio: p(169900), cantidad: n, grupo: T });
const gorras = (n) => ({ id: 'g', precio: p(49900), cantidad: n, grupo: G });
const carrito = (t, g) => [t ? tenis(t) : null, g ? gorras(g) : null].filter(Boolean);

// [tenis, gorras, total esperado, promoción aplicada o null]
const CASOS = [
  [1, 0, 169900, null],
  [0, 1, 49900, null],
  [0, 2, 99800, null],
  [1, 1, 199900, 'combo-1'],
  [1, 2, 249800, 'combo-1'],
  [2, 0, 299900, 'combo-2'],
  [2, 1, 339800, 'combo-3'],
  [2, 2, 389700, 'combo-3'],
  [3, 0, 419900, 'combo-4'],
  [3, 1, 469800, 'combo-4'],
  [4, 0, 589800, 'combo-4'],
  [6, 0, 839800, 'combo-4'],
];

for (const [t, g, esperado, promo] of CASOS) {
  test(`MVP: ${t} tenis + ${g} gorras = $${esperado.toLocaleString('es-CO')}`, () => {
    const r = evaluarCarrito(carrito(t, g), PROMOS, { hoy: HOY });
    assert.equal(r.total, p(esperado));
    if (promo) assert.equal(r.aplicaciones[0].comboId, promo);
    else assert.equal(r.aplicaciones.length, 0);
  });
}

// Con descuentos que no se combinan, estos carritos quedan por encima del menor total posible
// ("3 tenis" + "1 tenis + 1 gorra" = $619.800; "3 tenis" + "2 tenis" = $719.800). Se anotan en
// docs/operaciones/lanzamiento.md y se prueban en el checkout con la opción de combinar descuentos.
test('MVP sin combinar: 4 tenis + 1 gorra = $639.700 (el menor posible sería $619.800)', () => {
  const r = evaluarCarrito(carrito(4, 1), PROMOS, { hoy: HOY });
  assert.equal(r.total, p(639700));
});

test('MVP sin combinar: 5 tenis = $759.700 (el menor posible sería $719.800)', () => {
  const r = evaluarCarrito(carrito(5, 0), PROMOS, { hoy: HOY });
  assert.equal(r.total, p(759700));
});

// --- Aviso de cada promoción a la que el carrito está a un artículo ---
const REFERENCIA = { [T]: p(169900), [G]: p(49900) };
const opciones = (t, g, conReferencia = true) => opcionesAUnArticulo(carrito(t, g), PROMOS,
  { hoy: HOY, preciosReferencia: conReferencia ? REFERENCIA : {} })
  .map((o) => `${Object.keys(o.agregar)[0] === T ? 'tenis' : 'gorra'}→${o.comboId}→${o.total / 100}`);

test('a un artículo: con 1 tenis, una gorra (199.900) o otro par (299.900), las dos', () => {
  assert.deepEqual(opciones(1, 0), ['gorra→combo-1→199900', 'tenis→combo-2→299900']);
});

test('a un artículo: con 1 gorra, un par de tenis lleva a 199.900', () => {
  assert.deepEqual(opciones(0, 1), ['tenis→combo-1→199900']);
});

test('a un artículo: sin precio de referencia del tenis, con 1 gorra no se inventa el precio', () => {
  assert.deepEqual(opciones(0, 1, false), []);
});

test('a un artículo: con 2 tenis (Promo 2 tenis), una gorra gratis (339.800) o un par más (419.900)', () => {
  assert.deepEqual(opciones(2, 0), ['gorra→combo-3→339800', 'tenis→combo-4→419900']);
});

test('a un artículo: con 1 tenis + 1 gorra, solo otro par mejora (2 tenis + gorra gratis)', () => {
  assert.deepEqual(opciones(1, 1), ['tenis→combo-3→339800']);
});

test('a un artículo: con 3 tenis ningún artículo solo mejora el ahorro', () => {
  assert.deepEqual(opciones(3, 0), []);
});
