# SPEC-010: Contenido y páginas legales

- **Estado:** borrador
- **Etapa:** 6
- **Requerimientos:** RF-29, RF-33, RNF-09, RNF-10, RNF-11, RNF-12, RNF-13
- **Responsable:** contenido-copy
- **Revisores:** cumplimiento y el equipo (revisión legal humana obligatoria)

## Objetivo

Que la tienda inspire confianza: reglas claras de envío, cambios y garantía, y cumplimiento de la ley colombiana.

## Páginas

| Página | Contenido mínimo |
| --- | --- |
| Guía de tallas | Tabla, cómo medir, recomendación de la etiqueta EUR (SPEC-004) |
| Envíos | Tiempos por ciudad, costos, envío gratis, contraentrega |
| Cambios y devoluciones | Plazo, condiciones del producto, cambio de talla, **derecho de retracto de 5 días hábiles** y **reversión del pago** (Ley 1480 de 2011) |
| Garantía | Qué cubre, plazos, cómo reclamar |
| Preguntas frecuentes | Pagos, cuotas, tallas, envíos, combos |
| Quiénes somos | El manifiesto "Del desvelo al legado." palabra por palabra (plantilla `page.quienes-somos`, sección `manifiesto`), sin mencionar marcas de terceros. Ver la sección "Quiénes somos" abajo |
| Términos y condiciones | Incluye términos de cada combo y promoción vigente |
| Política de tratamiento de datos | Ley 1581 de 2012: responsable, finalidades, derechos, canal de consultas |
| Contacto (1 dic 2026, pedido del equipo para el lanzamiento) | WhatsApp, correo, horario, ciudad, formulario nativo con autorización de datos no marcada y datos del responsable (art. 50 Ley 1480). Plantilla `page.contacto`, sección `pagina-contacto`. Los datos personales van en Configuración del tema → Contacto, nunca en el código (repositorio público) |

- Registro de clientes (RF-29) con casilla de autorización de tratamiento de datos no marcada por defecto.
- Datos del responsable (razón social, NIT, dirección, correo) en el pie, cuando el equipo los tenga.

## Quiénes somos (actualización del 25 nov 2026, implementada el 30 nov)

Reemplaza a la página que se venía llamando "Sobre la marca".

- **URL y plantilla.** La página vive en `/pages/quienes-somos` con la plantilla `page.quienes-somos` y la sección `manifiesto`.
- **Contenido.** El manifiesto va palabra por palabra, un bloque por párrafo. El texto está en la plantilla y en el preset de la sección, y el equipo solo lo cambia desde el editor si aprueba otra versión.
- **Tipografía.** "Del desvelo al legado." (título y cierre) y "Nacidos del trasnocho." van en la letra de marca. Los demás párrafos van en la letra de texto.
- **Diseño.**
  - Ancho de lectura `--ancho-texto`, con aire entre párrafos.
  - La línea dorada con rombo va antes del cierre.
  - Fondo opcional (foto o video oscuro) con velo `--color-velo-lectura`. Con fondo, la sección es una escena oscura también en modo claro.
- **Movimiento.** Cada párrafo aparece suave al bajar (`--duracion-aparicion`). Sin JavaScript, en el editor o con "reducir movimiento", el texto se ve completo.
- **Lo que no lleva.** No lleva precios, promociones, botones de compra ni el eslogan como firma (ya está dentro del texto).
- **Inicio.** Antes del pie va la sección "Historia (corta)" con el texto aprobado y el botón "Conoce la historia" hacia `/pages/quienes-somos`.
- **Admin.** El menú, el pie y el SEO de la página se configuran en el admin: `docs/operaciones/pagina-quienes-somos.md`.

Criterios:
- [ ] Q1: `/pages/quienes-somos` muestra el manifiesto completo, idéntico al aprobado (signos, mayúsculas y párrafos).
- [ ] Q2: el título, "Nacidos del trasnocho." y el cierre van en Pirata One; los párrafos, en Jost.
- [ ] Q3: al bajar, cada párrafo aparece suave. Con "reducir movimiento" o sin JavaScript, todo se ve desde el inicio.
- [ ] Q4: con imagen de fondo, el texto cumple contraste 4,5:1 sobre el velo en ambos modos.
- [ ] Q5: no hay precios, promociones ni botones de compra en la página.
- [ ] Q6: "Quiénes somos" aparece en el menú principal y en el pie; el título de la pestaña es "Quiénes somos | Noctra" y la meta descripción es la aprobada.
- [ ] Q7: en el inicio, justo antes del pie, está el bloque corto con el botón "Conoce la historia", que lleva a la página.
- [ ] Q8: a 360 px no hay desborde horizontal y el texto se lee sin hacer zoom.

## Reglas

- Los agentes redactan borradores; **un abogado o el equipo revisa todo texto legal antes de publicarlo**.
- Nada de promesas no verificables ("los mejores", "originales garantizados") sin respaldo.

## Criterios de aceptación

- [ ] Todas las páginas existen y están enlazadas en el pie.
- [ ] El registro pide autorización expresa de datos.
- [ ] Cada combo vigente tiene sus términos publicados.
