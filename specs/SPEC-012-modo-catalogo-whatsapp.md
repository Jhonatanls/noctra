# SPEC-012: Modo catálogo con pedidos por WhatsApp

- **Estado:** en-progreso (aprobada por el equipo el 1 dic 2026)
- **Etapa:** 6 (lanzamiento)
- **Requerimientos:** RF de carrito y WhatsApp (SPEC-006), RNF-13 (catálogo legítimo)
- **Responsable:** dev-tema-liquid
- **Revisores:** qa-calidad, cumplimiento, equipo

## Objetivo

Lanzar Noctra en Shopify **sin pagos en la plataforma** (decisión del equipo del 1 dic 2026): la tienda se ve y navega como un comercio electrónico premium, el cliente arma su pedido en el carrito y lo envía por WhatsApp, donde el equipo confirma disponibilidad, envío y forma de pago. Todo reversible con un solo ajuste para activar el pago en línea (por ejemplo, Wompi) más adelante.

## Condición previa (no es técnica)

El modo catálogo **no cambia** las reglas de catálogo legítimo:
- Shopify (Política de uso aceptable) y WhatsApp/Meta (Política de comercio) prohíben ofrecer falsificaciones o productos que infrinjan marcas, **con o sin pago en línea**. El riesgo de quitar el pago es menor en retenciones de dinero, pero no en propiedad intelectual: Meta puede bloquear el número de WhatsApp, que en este modelo es el único canal de venta.
- Solo se publican productos de marca Noctra u originales con factura de un proveedor que la respalde.
- Hoy la tienda tiene 8 productos con nombres de modelos de terceros. Se publican solo si son originales comprobables; si no, se despublican (Estado: Borrador) antes de quitar la contraseña.
- Claude no ayuda a renombrar productos para que las plataformas no los detecten (regla 1 de CLAUDE.md).

## Alcance

Un ajuste del tema, **"Modo catálogo: pedidos por WhatsApp"** (Configuración del tema → Ventas), activado por defecto mientras no haya pasarela:

| Lugar | Con el modo catálogo activo |
| --- | --- |
| Carrito (página y aviso) | Se llama **"Tu pedido"**. Sin botón "Finalizar compra". El botón principal es **"Enviar pedido por WhatsApp"** con el mensaje que ya existe (productos, talla, cantidades, promoción aplicada, ahorro y total). Nota: "Te confirmamos disponibilidad, envío y forma de pago por WhatsApp." |
| Ficha de producto | "Agregar al carrito" pasa a **"Agregar al pedido"**. "Pedir por WhatsApp" se queda igual (pedido de un solo producto). Sin mensaje de cuotas. |
| Encabezado | El ícono del carrito dice "Tu pedido" (lectores de pantalla) y conserva el contador. |
| Promociones | Sin cambios: los 4 descuentos automáticos nativos se siguen aplicando en el carrito, así el total del mensaje coincide con el flyer. |
| Pie | Sin íconos de medios de pago (ya no salen si no hay pasarela). |
| `/checkout` | No se enlaza desde ningún lado. Si alguien llega por la URL, el checkout no permite pagar porque no hay medios de pago activos. |

Al desactivar el ajuste, todo vuelve a ser como hoy (checkout normal). No se borra ninguna sección ni archivo.

## Fuera de alcance

- Integración de Wompi u otra pasarela: la hace el equipo en el admin cuando decida (SPEC-007).
- Apps de pago o de "solicitud de cotización": no se necesitan.
- Cambios de diseño, colores, portada, flyer o fichas que no tengan que ver con el pago.

## Operación del equipo (sin código)

1. **Registrar cada venta en Shopify con Pedidos borradores** (nativo, gratis): Pedidos → Borradores → Crear, con los productos del mensaje de WhatsApp. Shopify aplica los descuentos automáticos, y al cobrar por transferencia o contraentrega se marca **"Marcar como pagado"** o **"Pago pendiente"**. Así se descuenta el inventario, queda el cliente registrado y las ventas aparecen en los informes.
2. **Formas de pago por WhatsApp:** transferencia, Nequi/Daviplata o contraentrega por la transportadora. Nunca pedir datos de tarjeta por chat.
3. **Respuesta rápida en WhatsApp Business** con disponibilidad, valor del envío y datos de pago, para no perder el pedido.

## Costos

| Concepto | Costo |
| --- | --- |
| Cambios en el tema | Ninguno adicional (trabajo de Claude, sin apps) |
| Plan de Shopify | El plan **Basic** sigue siendo necesario para tener el tema propio sin contraseña; el valor vigente está en Configuración → Plan (el pago anual es más barato que el mensual) |
| Comisiones por transacción de Shopify | No aplican: no se cobra en la plataforma |
| WhatsApp Business (app) | Gratis |
| Dominio | Pago anual, aparte (sección 13 de `lanzamiento.md`) |

## Implicaciones

- **Legales:** la venta por WhatsApp sigue siendo venta a distancia: aplican el derecho de retracto (5 días hábiles), la reversión del pago cuando corresponda, la garantía y la información del vendedor (Ley 1480 de 2011, arts. 46 a 51) y el tratamiento de datos (Ley 1581 de 2012). Las políticas deben decir que el pago se acuerda por WhatsApp.
- **Factura electrónica (DIAN):** depende del régimen del responsable; no cambia por no tener pasarela.
- **Comerciales:** más pasos para el cliente (puede abandonar en el chat) y más trabajo manual para el equipo; el tiempo de respuesta en WhatsApp pasa a ser la conversión.
- **Datos:** las ventas solo aparecen en Shopify si se registran como pedidos borradores. Los clics en "Enviar pedido por WhatsApp" se pueden medir como evento (SPEC-009).
- **Inventario:** se descuenta al registrar el pedido borrador; mientras tanto, dos clientes pueden pedir la última unidad.
- **Escalabilidad:** no se toca la estructura de colecciones, plantillas ni secciones; ropa, accesorios y nuevas líneas entran igual que hoy.

## Criterios de aceptación

- [ ] Con el ajuste activo, ninguna pantalla muestra "Finalizar compra" ni enlaza a `/checkout`.
- [ ] Dado un carrito con 2 tenis + 1 gorra, cuando toco "Enviar pedido por WhatsApp", entonces se abre WhatsApp al 573125602552 con los productos, tallas, la promoción aplicada y el total de $339.800.
- [ ] La ficha dice "Agregar al pedido" y el aviso al agregar lleva a "Tu pedido".
- [ ] Con el ajuste apagado, el carrito y la ficha quedan exactamente como antes.
- [ ] Theme Check sin errores, `npm test` en verde, revisado a 360 y 1280 px en ambos modos.
- [ ] `cumplimiento` revisó los textos nuevos y las políticas mencionan el pago por WhatsApp.

## Plan

- [x] Ajuste `modo_catalogo` en `settings_schema.json` (grupo Ventas, activado por defecto).
- [x] `main-cart.liquid`: título, botones y nota según el ajuste.
- [x] `main-product.liquid` y `theme.js`: texto del botón, de la barra fija y del aviso. La decisión va en el snippet `modo-catalogo` para no pasar el límite de complejidad de Theme Check.
- [x] Encabezado: nombre accesible del ícono ("Tu pedido").
- [x] Textos en `locales/es.default.json`. Los textos de error y de cantidades quedan neutros para los dos modos.
- [x] `lanzamiento.md`: sección 15 (pedidos borradores y activación de la pasarela) y prueba final sin checkout.

## Notas y decisiones

- 1 dic 2026: el equipo aplaza la pasarela de pagos y pide catálogo con atención por WhatsApp, reversible y sin apps de pago.
- 1 dic 2026: el equipo pasa a Borrador los 8 productos con nombres de modelos de terceros y cargará productos nuevos.
- El modo catálogo solo se activa si hay número de WhatsApp; sin número, el carrito vuelve al checkout normal para no dejar al cliente sin salida.
- El mensaje de WhatsApp del carrito termina en "¿Me confirman disponibilidad, envío a mi ciudad y forma de pago?" en los dos modos.
