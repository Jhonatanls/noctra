# Estado del MVP (lanzamiento del 1 dic 2026)

Este archivo se actualiza después de cada commit. Si la sesión se corta, aquí se retoma. Guía: `docs/nuevas instrucciones/prompt-claude-code-noctra-mvp.md`. Todo va en el PR #23 (rama `spec/SPEC-002-eslogan`), por pedido del equipo de usar un solo PR.

## Terminado

- [x] Logo nuevo metálico, portada animada, favicon y piezas para redes (PR #22, unido).
- [x] Eslogan "Nocturnos por naturaleza." en la portada y el pie, con la clave `marca.eslogan` (PR #23).
- [x] Página "Quiénes somos" con el manifiesto y bloque corto en el inicio (PR #23, P1 adelantado).
- [x] Precios definitivos en CLAUDE.md y número de WhatsApp (573151897572) como valor por defecto del tema.

## Sigue (P0, en orden)

1. ~~Promociones~~ (hecho: 4 promociones en Ajustes del tema > Combos, textos sin nombres propios, 57 pruebas en verde).
2. ~~Flyer~~ (hecho: diálogo con los 6 precios, se abre solo en el inicio, no vuelve en 24 h, el menú lo abre con /#promociones; sin combos en el inicio; barra "Promociones desde $169.900"; 18 comprobaciones en navegador local).
3. ~~Envío por WhatsApp~~ (hecho: la línea va en la ficha, el carrito y el pie; el pie enlaza a las políticas, la guía de tallas y WhatsApp).
4. ~~Guía de lanzamiento~~ (hecho: `docs/operaciones/lanzamiento.md` con tienda real, ramas `test` y `prod`, temas, productos, 4 descuentos, flyer, envío, WhatsApp, correo de confirmación, políticas, menús, dominio, prueba final y quitar la contraseña; guía del flyer en `docs/contenido/flyer-chatgpt.md`).

## Lo que hace el equipo ahora

Seguir `docs/operaciones/lanzamiento.md` en orden, empezando por unir el PR #23. La prueba final (sección 12) la hace el equipo en la vista previa: Claude no tiene acceso al checkout de la tienda.

## Falta decidir o dar (equipo)

- Tarifa de envío. Si no dicen otra cosa: $0, "Envío coordinado por WhatsApp · el flete se paga a la transportadora al recibir".
- Dominio: cuál comprar (opciones en `lanzamiento.md`, sección 13).
- Medios de pago (Wompi): los configura el equipo en el admin. Claude no toca pagos.
- SVG vectoriales del logo y concepto del logo (no bloquean el lanzamiento).
