# Estado del MVP (lanzamiento del 1 dic 2026)

Este archivo se actualiza después de cada commit. Si la sesión se corta, aquí se retoma. Guía: `docs/nuevas instrucciones/prompt-claude-code-noctra-mvp.md`. Todo va en el PR #23 (rama `spec/SPEC-002-eslogan`), por pedido del equipo de usar un solo PR.

## Terminado

- [x] Logo nuevo metálico, portada animada, favicon y piezas para redes (PR #22, unido).
- [x] Eslogan "Nocturnos por Naturaleza." en la portada y el pie, con la clave `marca.eslogan` (PR #23).
- [x] Página "Quiénes somos" con el manifiesto y bloque corto en el inicio (PR #23, P1 adelantado).
- [x] Precios definitivos en CLAUDE.md y número de WhatsApp (573151897572) como valor por defecto del tema.

## Ajustes del 1 dic (PR fix/mvp-ajustes)

- El despliegue del PR #23 a la tienda de desarrollo falló: el ajuste "horas" del flyer tenía 168 pasos y Shopify admite máximo 101. Por eso la barra seguía con "Combos desde $350.000" y el flyer no aparecía. Corregido (6 a 168 h de 6 en 6) y revisados todos los rangos del tema.
- Eslogan exactamente "Nocturnos por Naturaleza.", más grande y en blanco en la portada y el pie.
- Barra: "Promociones desde $199.900".
- "Conoce la historia" solo aparece si existe la página quienes-somos (antes llevaba a "no encontramos esta página").
- Se avisa de cada promoción a la que el carrito está a un artículo, y de todas cuando hay varias a la misma distancia (función `opcionesAUnArticulo` del motor, con precios reales de referencia de las colecciones). Va en la ficha, en el carrito y destacado en el aviso "Agregado al carrito". Ejemplos:
  - 1 gorra: "Agrega 1 par de tenis y llévate los dos por $199.900."
  - 1 tenis: "Agrega 1 gorra y llévate los dos por $199.900, o agrega 1 par de tenis y llévate los dos pares por $299.900."
  - 2 tenis: "Promo 2 tenis aplicada: ahorras $39.900. Agrega 1 gorra y llévate los dos pares y la gorra por $339.800, o agrega 1 par de tenis y llévate los tres pares por $419.900."
- Ya están creadas por el equipo la página Quiénes somos y los menús (principal y pie) con Quiénes somos y Promociones.

## Noctra Premium y políticas (PR fix/premium-y-politicas)

- Los productos con Gama = Noctra Premium o con la etiqueta `sin-promo` dicen que no participan en las promociones:
  - en la tarjeta y en el carrito: "No aplica en promociones";
  - junto al precio de la ficha: "Los modelos Noctra Premium no participan en las promociones: se venden a su precio.";
  - en el flyer, debajo de los precios (se puede apagar en el editor).
- Los Noctra Premium deben llevar la etiqueta `sin-promo`, que es lo que los saca del descuento. Las guías `cargar-productos.md` y `lanzamiento.md` ya lo dicen (antes hablaban de la etiqueta `combo`).
- Las páginas de políticas (`/policies/*`) se ordenan como la guía de tallas:
  - mismo contenedor y ancho de texto, título a la izquierda;
  - cada apartado ("Cambio de talla.", "Derecho de retracto.", …) con espacio antes y su título en una línea aparte;
  - tablas con el estilo de la guía de tallas.
- **El texto de las políticas en la tienda de desarrollo todavía tiene [PENDIENTE: …]** (días de cambio, número de WhatsApp, correo, NIT, transportadora). Lo llena el equipo en Configuración → Políticas.
  - La política de envío dice "El costo del envío se calcula en el checkout. Los pedidos desde $150.000 tienen envío gratis", y eso choca con el envío coordinado por WhatsApp de `lanzamiento.md`.
  - La de reembolso habla de "combo". Conviene decir "promoción".

## Página de contacto (mismo PR)

- Plantilla `page.contacto`:
  - botón de WhatsApp, correo, horario (lunes a domingo, 10 a. m. a 8 p. m.) y ciudad (Pereira, Risaralda);
  - formulario nativo de Shopify con casilla de autorización de datos sin marcar;
  - bloque "Datos del responsable".
- El pie enlaza la página cuando existe con el identificador `contacto`.
- El correo, el nombre y la cédula del responsable **no van en el repositorio (es público)**: el equipo los escribe en Configuración del tema → Contacto. Si el correo queda vacío, se usa el de la tienda.

## Modo catálogo (SPEC-012, PR spec/SPEC-012-modo-catalogo)

- Decisión del equipo del 1 dic 2026: se lanza sin pago en línea.
  - El carrito es "Tu pedido", sin "Finalizar compra", y se envía por WhatsApp con productos, tallas, promoción y total.
  - La ficha dice "Agregar al pedido".
  - Ajuste: Configuración del tema → Ventas → "Modo catálogo" (activado por defecto). Apagarlo devuelve el checkout.
- Verificado con `shopify theme dev` en Chromium a 360 y 1280 px, sin errores de JavaScript:
  - ficha, barra fija, aviso al agregar y encabezado;
  - "Tu pedido": título, sin checkout, botón principal de WhatsApp al 573151897572 y nota.
- Encontrado en la tienda:
  - El descuento de 1 tenis + 1 gorra se llama "1 par + 1 gorra · $199.900" y descuenta $20.000. El total da $199.800, no $199.900. Hay que dejar los 4 descuentos como en `lanzamiento.md`, sección 4.
  - El pie muestra el ícono de PayPal: hay un medio de pago activo en Configuración → Pagos.
- Los 8 productos con nombres de modelos de terceros pasan a Borrador (equipo). Se cargarán productos nuevos.

## Sigue (P0, en orden)

1. ~~Promociones~~ (hecho: 4 promociones en Ajustes del tema > Combos, textos sin nombres propios, 57 pruebas en verde).
2. ~~Flyer~~ (hecho: diálogo con los 6 precios, se abre solo en el inicio, no vuelve en 24 h, el menú lo abre con /#promociones; sin combos en el inicio; barra "Promociones desde $199.900"; 18 comprobaciones en navegador local).
3. ~~Envío por WhatsApp~~ (hecho: la línea va en la ficha, el carrito y el pie; el pie enlaza a las políticas, la guía de tallas y WhatsApp).
4. ~~Guía de lanzamiento~~ (hecho: `docs/operaciones/lanzamiento.md` con tienda real, ramas `test` y `prod`, temas, productos, 4 descuentos, flyer, envío, WhatsApp, correo de confirmación, políticas, menús, dominio, prueba final y quitar la contraseña; guía del flyer en `docs/contenido/flyer-chatgpt.md`).

## Lo que hace el equipo ahora

Seguir `docs/operaciones/lanzamiento.md` en orden, empezando por unir el PR #23. La prueba final (sección 12) la hace el equipo en la vista previa: Claude no tiene acceso al checkout de la tienda.

## Falta decidir o dar (equipo)

- Tarifa de envío. Si no dicen otra cosa: $0, "Envío coordinado por WhatsApp · el flete se paga a la transportadora al recibir".
- Dominio: cuál comprar (opciones en `lanzamiento.md`, sección 13).
- Medios de pago (Wompi): los configura el equipo en el admin. Claude no toca pagos.
- SVG vectoriales del logo y concepto del logo (no bloquean el lanzamiento).
