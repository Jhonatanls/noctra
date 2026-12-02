# CLAUDE.md — Noctra, tienda online de tenis y gorras

Este archivo es la memoria del proyecto para Claude Code. Léelo completo al iniciar cada sesión. Si algo aquí contradice una spec, manda la spec aprobada más reciente y se corrige este archivo.

## 0. Actualización del 25 nov 2026 (manda sobre el resto de este archivo)

Fuente: `docs/nuevas instrucciones/prompt-claude-code-noctra-2026-11-25.md` (tareas 1 a 6) y `noctra-contexto-maestro.md`. Se trabaja en la rama `spec/actualizacion-2026-11-25`. Antes de editar cada tarea se muestra un plan (archivos y cambios) y se espera el OK del equipo. Va un commit por tarea, y ninguna tarea se cierra sin Theme Check y `npm test` en verde. Las secciones 1 a 13 se reescriben en la tarea 6. Hasta entonces, donde contradigan este bloque, manda este bloque.

- **Marca:** Noctra Brand; en el logo solo dice NOCTRA. El nombre sale de "trasnochadora", el apodo de Pereira. La hizo un grupo de amigos.
- **Eslogan:** **"Nocturnos por Naturaleza."** reemplaza a "Viste la noche." en todo.
  - Se escribe exactamente "Nocturnos por Naturaleza." (N mayúscula en Naturaleza, decisión del equipo del 1 dic 2026) y con punto final; en la fuente de marca puede ir en mayúsculas.
  - Se guarda en la clave `marca.eslogan`.
  - En la portada va debajo del ornamento, y también en el pie de página, siempre separado del logo.
  - "Nocturnal by Nature." nunca va en la web.
  - "Del desvelo al legado." es el título y el cierre del manifiesto, no el eslogan.
- **Logo (montado el 30 nov 2026):** cambiaron el isotipo, el logotipo y el logo completo. Las piezas aprobadas son PNG generados con ChatGPT y están en `docs/marca/2026-11/` (detalle en `docs/marca/README.md`).
  - **Portada:** la animación se mantiene, pero ahora con las piezas **metálicas** (isotipo y logotipo en WebP). Por eso la portada es siempre una escena oscura (clase `escena-oscura`), también en modo claro.
  - **Encabezado, pie y sellos:** usan las piezas **planas** como máscara y toman el color del texto en ambos modos.
  - **Tipografía:** sigue Pirata One (decisión del equipo del 30 nov 2026). Las letras NOCTRA del logo son un dibujo, no una fuente.
  - **Pendiente:** los SVG vectoriales dibujados por una persona. Cuando lleguen, solo se cambian los archivos del snippet `logo`.
  - Nunca se vectoriza desde un PNG, ni se dibuja o reconstruye el logo.
  - El concepto del logo lo escribe el equipo; Claude no lo redacta.
- **Tienda real (1 dic 2026):** "Noctra", `d1kykj-dy.myshopify.com`, tipo Producción. Es la misma donde se trabajó hasta ahora, no hay otra por crear.
  - Los tres ambientes son temas de esa tienda: "Noctra · Dev" (`dev`), "Noctra · Pre-prod" (`test`) y "Noctra" publicado (`prod`, ID 187182153951).
  - Solo `prod` despliega con `--allow-live`.
  - `noctra-test.myshopify.com` es una tienda de tipo Desarrollo, solo para pruebas aparte.
  - Donde este archivo diga "tienda de desarrollo", entiende el tema "Noctra · Dev" de la tienda real.
- **MVP (30 nov 2026):** la tienda se lanza el 1 dic 2026. Guía: `docs/nuevas instrucciones/prompt-claude-code-noctra-mvp.md` (prioridades P0 y P1). Estado al día en `docs/operaciones/estado.md` y pasos del admin en `docs/operaciones/lanzamiento.md`.
- **Promociones:** precios de lista y promociones de precio fijo, sin nombre, que reemplazan a Luna Nueva, Eclipse y Luna Llena (tabla abajo).
  - Precios de lista definitivos: tenis $169.900 y gorra $49.900.
  - En el checkout se aplican con 4 descuentos nativos "Compra X lleva Y" (`docs/operaciones/lanzamiento.md`).
  - Son elegibles todos los tenis y gorras, salvo los que tengan la etiqueta `sin-promo`.
  - Se aplica la combinación con el menor total para el cliente.
  - Las condiciones son un campo editable, vacío por defecto.
  - **El mecanismo de checkout está por decidir** (ver la sección 13). La sección 1.1 describe lo que hoy está en el código, no lo que se va a construir.
- **Inicio:** las tarjetas de combos salen del inicio. En su lugar va un flyer modal (`<dialog>`) que se cierra con una X de 44 px, con Escape o con clic afuera, y que no vuelve a abrirse solo en 24 h.
  - El ítem del menú "Combos" pasa a llamarse "Promociones" y abre ese mismo flyer desde cualquier página.
  - La barra de anuncios dice "Promociones desde $199.900".
- **Quiénes somos:** reemplaza a "Sobre la marca". Usa la plantilla `page.quienes-somos` y la sección `manifiesto`.
  - El manifiesto va palabra por palabra, sin precios ni botones de compra.
  - El inicio lleva un bloque corto con el botón "Conoce la historia".
- **Canales:** Shopify, una cuenta propia de Instagram (el usuario objetivo @noctra.brand está por verificar) y WhatsApp.
  - Medios de pago: Mercado Pago, un medio con PSE, y Addi o Sistecrédito (o ambos).
  - El registro de la marca ante la SIC queda en pausa.
- **Regla 1 sin cambios:** el "Supuesto clave" de `docs/contexto/requerimientos.md` y las reglas del agente `cumplimiento` se quedan como están. Así lo decidió el equipo en su revisión del 25 nov 2026.

| Promoción | Precio |
| --- | --- |
| 1 tenis | $169.900 |
| 1 gorra | $49.900 |
| 1 tenis + 1 gorra | $199.900 |
| 2 tenis | $299.900 |
| 2 tenis + 1 gorra | $339.800 (decisión del equipo del 30 nov 2026: la gorra va gratis con 2 tenis; no $329.900 ni $339.900) |
| 3 tenis | $419.900 |

## 1. Qué estamos construyendo

Una tienda online de lujo accesible para Colombia que vende tenis y gorras de marca propia u originales, con el gancho comercial de **combos de precio fijo**: 1 par + 1 gorra por $189.800, 2 pares + 1 gorra por $349.800 y 3 pares por $399.700 con los precios vigentes (detalle en la sección 1.1). Las personas llegan sobre todo desde Instagram y TikTok en el celular, conversan por WhatsApp y pagan con Addi, Sistecrédito, Mercado Pago, transferencia o contraentrega.

La marca se llama **Noctra**: una marca nocturna de lujo urbano. Su identidad es gótica y afilada (isotipo con una N, lanzas y luna creciente, y logotipo NOCTRA en letras metálicas de estilo gótico), en negro, blanco y plata. La prioridad número uno es la **impresión visual**: la página tiene que sentirse oscura, sobria e imponente, como una vitrina de noche donde solo brilla el producto. La prioridad número dos es que **comprar sea muy fácil** desde el celular, incluyendo cerrar la venta por WhatsApp.

El proyecto es de largo plazo. Después vendrán ropa premium, lociones, accesorios y una tienda física. Todo lo que construyamos debe aguantar ese crecimiento sin rehacerse.

### 1.1 Combos (SPEC-005, decisión del equipo del 16 nov 2026)

La tienda se queda en **Shopify Basic, sin Plus y sin Shopify Functions propias**. Los combos son **descuentos automáticos nativos "Compra X lleva Y"** creados en el admin, con hasta 3 usos por pedido (un combo se puede repetir) y sin combinarse entre sí (Shopify aplica el que más ahorra en total).

| Combo | Compra | Lleva | Total |
| --- | --- | --- | --- |
| Luna Nueva | 1 de Tenis en combo | 1 de Gorras en combo con $35.000 de descuento | $189.800 |
| Eclipse | 2 de Tenis en combo | 1 de Gorras en combo gratis | $349.800 |
| Luna Llena | 2 de Tenis en combo | 1 más de Tenis en combo con $125.000 de descuento | $399.700 |

- Precios vigentes (16 nov 2026): todo tenis de la colección `tenis-en-combo` a $174.900 y toda gorra de `gorras-en-combo` a $49.900, un solo precio por colección. Los modelos premium no entran a esas colecciones.
- **Precios calculados, no escritos**: el snippet `combos-precio` calcula precio, precio sin combo y ahorro de cada combo con los precios reales de las colecciones. Nunca escribas el precio de un combo a mano en código ni en textos; en los ajustes usa `{precio}` y `{ahorro}`.
- **Manda Shopify**: el precio real lo ponen los descuentos del admin. `packages/combos` (copiado a `theme/assets/combos.js`) solo calcula para mostrar mensajes en carrito y ficha ("qué falta", "Elige tu gorra de regalo").
- **Dos lugares que deben coincidir**: cada combo existe como descuento en el admin (Descuentos) y como combo en Ajustes del tema > Combos. El título del descuento debe ser idéntico al nombre del combo en el tema; si se cambia un combo, se cambia en los dos. Paso a paso: `docs/operaciones/combos-nativos.md`. Textos: `docs/contenido/combos.md`.
- La gorra de regalo de Eclipse no se agrega sola: el carrito ofrece "Elige tu gorra de regalo".
- La contraentrega por municipio se hace con la app pública "Control Contraentrega Colombia" (Moship), sin Function (SPEC-007).

Contexto completo, requerimientos funcionales (RF-01 a RF-36) y no funcionales (RNF-01 a RNF-18): `docs/contexto/requerimientos.md`.

## 2. Reglas no negociables

1. **Catálogo legítimo.** Solo productos de marca propia u originales. Nunca escribas en código, contenido, metadatos, nombres de archivo, alt de imágenes ni datos de prueba nombres o logos de marcas de terceros (Nike, Adidas, New Era, etc.), ni palabras como "réplica", "AAA", "1.1" o "inspirado en". Las pasarelas, Meta y TikTok bloquean cuentas por esto (RNF-13). Claude tampoco prepara fichas, descripciones, fotos ni textos de productos con marcas de terceros, ni nada pensado para evitar la detección de las plataformas. Si una tarea lo pide, detente y avisa al equipo.
2. **Nada llega a producción sin aprobación humana.** Trabaja en local con `shopify theme dev -e desarrollo` y en ramas `spec/*` o `fix/*`. Nunca empujes a `test` ni a `prod`, nunca uses force push, `shopify theme publish`, `--live` ni `--allow-live`: los despliegues los hace GitHub Actions cuando el equipo une y aprueba.
3. **Cero secretos en el repositorio.** Tokens, claves de API, contraseñas de tienda y datos de clientes van en variables de entorno o en el admin de Shopify, nunca en archivos versionados, tienes permiso de revisar el archivo .env, solo para probar y temas de código.
4. **Spec primero.** No se escribe código de una funcionalidad sin una spec en estado `aprobada` (ver sección 7). Los cambios menores de estilo o correcciones de bugs pueden ir con una nota en la spec existente.
5. **Tokens, no valores sueltos.** Ningún color, fuente, tamaño de texto, espaciado ni radio va escrito a mano en un componente. Todo sale de `theme/assets/tokens.css` (RNF-04). El logo sale del snippet `logo` (archivos `theme/assets/noctra-*.webp`) y el nombre de `settings.nombre_marca`; nunca se escribe ni se dibuja a mano.
6. **Español de Colombia** en todo lo que ve el cliente: tuteo cercano, pesos con punto de miles (`$350.000`), sin anglicismos innecesarios. Los botones dicen exactamente lo que hacen ("Agregar al carrito", "Pedir por WhatsApp").
7. **Celular primero.** Todo se diseña y prueba primero a 360 px de ancho (RNF-03) y cumple los presupuestos de rendimiento de RNF-01.
8. **Accesibilidad mínima AA**: contraste 4,5:1, foco visible, objetivos táctiles de 44 px, `prefers-reduced-motion` respetado, formularios con etiquetas (RNF-05).

## 3. Quién hace qué

| Actor | Responsabilidades | Lo que NO hace |
| --- | --- | --- |
| **Equipo (dueños del negocio)** | Nombre y marca final; proveedores, costos y precios; definición de combos y su vigencia; fotos y videos; aprobar specs y cada publicación; configurar el admin de Shopify (pagos, envíos, apps, impuestos); atender WhatsApp; trámites legales (SAS, SIC, DIAN) | Editar código del tema directamente en producción |
| **Claude Code + subagentes** | Escribir y refinar specs; código del tema (Liquid, CSS, JS); lógica de combos para los mensajes del tema; pruebas automáticas; revisiones de calidad, accesibilidad, rendimiento y cumplimiento; runbooks paso a paso para lo que se configura en el admin | Publicar el tema, tocar pagos o datos reales de clientes, aprobar sus propias specs, inventar datos (tallas, precios, políticas) |
| **Shopify (plataforma)** | Hosting, CDN y disponibilidad; checkout y seguridad PCI; catálogo, variantes e inventario; pedidos y clientes; descuentos automáticos nativos (aplican los combos); canales de Instagram, Facebook y TikTok; POS para la tienda física (fase 2) | Diseño de la marca, reglas de combos propias, mensajes de WhatsApp |
| **Apps y servicios externos** | Addi y Sistecrédito (cuotas), Mercado Pago (pagos), transportadora (guías y contraentrega), Control Contraentrega Colombia de Moship (contraentrega por municipio), Alegra o Siigo (factura electrónica DIAN), Meta/WhatsApp Business (catálogo y mensajes) | Se configuran en el admin; el tema solo les deja espacio (bloques de app) |

Regla práctica: si algo se puede resolver con una función nativa de Shopify o una app oficial, no lo programamos. Programamos solo lo que nos diferencia: el diseño, la experiencia de tallas, los combos y el flujo con WhatsApp.

## 4. Stack y estructura del repositorio

- **Shopify** (plan Basic al lanzar) con **tema propio Online Store 2.0** en Liquid, sin frameworks de CSS ni de JS. JavaScript con Web Components nativos, sin dependencias en el navegador.
- **Shopify CLI** para desarrollo del tema. No hay app privada ni Functions propias (plan Basic, sección 1.1).
- **Node.js 22+** solo para pruebas y scripts de apoyo (`packages/`).
- Git con tres ramas de ambiente: `dev` (tienda de desarrollo), `test` (pre-producción, tema no publicado en la tienda real) y `prod` (tema publicado, dominio propio). El trabajo se hace en ramas `spec/SPEC-00X-nombre-corto` o `fix/...` que salen de `dev`. CI/CD con GitHub Actions: `docs/operaciones/ramas-y-despliegue.md`.

```
.
├── CLAUDE.md                  ← este archivo
├── .mcp.json                  ← servidores MCP del proyecto
├── .github/                   ← CI, despliegue y sincronización con el editor de Shopify
├── .claude/
│   ├── settings.json          ← permisos (bloquea publicar el tema)
│   └── agents/                ← subagentes especializados
├── docs/
│   ├── contexto/              ← requerimientos y contexto de negocio
│   ├── decisiones/            ← ADRs (decisiones de arquitectura)
│   └── operaciones/           ← runbooks para configurar el admin
├── specs/                     ← specs ASDD (una por funcionalidad)
├── packages/
│   └── combos/                ← lógica de combos para mensajes del tema + pruebas (fuente única)
├── theme/                     ← tema de Shopify (raíz que se sube con la CLI)
│   ├── layout/ templates/ sections/ snippets/
│   ├── assets/                ← tokens.css, base.css, theme.js, combos.js
│   ├── config/ locales/
└── shopify.theme.toml         ← entornos de la CLI (sin secretos)
```

## 5. Comandos

```bash
npm test                         # pruebas de packages/ (node --test)
npm run sync:combos              # copia la lógica de combos a theme/assets/combos.js
shopify theme dev --path theme   # servidor local contra la tienda de desarrollo
shopify theme check --path theme # Theme Check (debe quedar sin errores)
shopify theme push --path theme --unpublished   # solo con aprobación, nunca --live
```

Antes de dar por terminada cualquier tarea de tema: `shopify theme check` sin errores, `npm test` en verde y revisión del subagente `qa-calidad`.

## 6. Sistema de diseño (resumen)

Paleta **Noir y plata**, derivada del logo. La tienda **siempre inicia en modo oscuro** (decisión de marca aprobada el 13 nov 2026); el interruptor permite pasar a claro y recuerda la preferencia (RF-34).

| Token CSS | Modo oscuro (base) | Modo claro | Uso |
| --- | --- | --- | --- |
| `--color-fondo` | #0E0F11 | #F3F3F1 | Fondo de página |
| `--color-superficie` | #17181B | #FFFFFF | Tarjetas, diálogos, carrito |
| `--color-borde` | #2A2C30 | #D6D8DB | Líneas y divisores |
| `--color-texto` | #F2F3F5 | #0E0F11 | Texto principal y logotipo |
| `--color-texto-2` | #9EA2A9 | #575B62 | Texto secundario |
| `--color-acento` | #C9CCD1 (plata) | #4A4E55 (plata oscura) | Isotipo |
| `--color-metal` | #BFC3C9 | #5A5F67 | Acabados en plata metalizada: filos de botones, ornamentos, marcos, precios, sello de promoción, foco |
| `--color-metal-suave` | metal al 35 % | metal al 35 % | Filos finos: encabezado, tarjetas, divisores |
| `--metal-brillo` | degradado plata | degradado plata oscura | Brillo metálico solo en líneas decorativas (ornamento, pie), nunca bajo texto |
| `--color-boton-fondo` / `--color-boton-texto` | #F2F3F5 / #0E0F11 | #0E0F11 / #F3F3F1 | Botón principal |
| `--color-exito` / `--color-error` | #6FA37F / #E07A6E | #3E7350 / #A4443A | Estados |

- **Logo:** el snippet `logo` tiene cuatro variantes.
  - `wordmark` e `isotipo`: planas, pintadas con máscara CSS en el color del texto. Sirven en ambos modos.
  - `wordmark-metalico` e `isotipo-metalico`: imágenes plateadas, solo sobre fondo oscuro.

  Los archivos maestros están en `docs/marca/2026-11/` y las reglas de uso en `docs/marca/README.md`.
- **Tipografía:** **Pirata One** (gótica, solo títulos de sección, nombre del producto en la ficha y eslogan, nunca en párrafos) y **Jost** (todo lo demás). Ambas autoalojadas en `assets/`.
- **Forma:** aristas afiladas como el isotipo (radio 0 en botones, 2 px en tarjetas). Sin sombras ni degradados decorativos.
- **Metales (2 dic 2026, decisión del equipo: los detalles pasan de oro a plata metalizada):** la plata del isotipo es `--color-acento`; el **acabado es plata metalizada** (`--color-metal`): filos de 1 px, el ornamento de línea con rombo, esquinas de marco, precios, sello de promoción y anillo de foco. Nunca rellenos grandes, salvo el sello de promoción y el botón al pasar el mouse. El brillo metálico (`--metal-brillo`) va solo en líneas sin texto encima. El blanco del logotipo y del botón principal es lo que más brilla. Ya no se usa oro.
- **Portada animada:** al hacer scroll, el isotipo crece y el logotipo sube hasta superponerse y formar el logo completo (SPEC-002). Sin JS o con "reducir movimiento" se muestra el logo completo directamente.
- **Lo memorable es una sola cosa:** el logotipo gótico grande en la portada y, en cada ficha, el producto sobre fondo oscuro. Todo lo demás guarda silencio.
- Detalle completo: `specs/SPEC-001-sistema-de-diseno.md`.

## 7. Cómo trabajamos: ASDD (desarrollo guiado por specs y agentes)

Cada funcionalidad vive en una spec en `specs/`. El ciclo es:

1. **Especificar** — `arquitecto-specs` redacta la spec desde los RF/RNF, con criterios de aceptación verificables. Estado: `borrador`.
2. **Aprobar** — el equipo la revisa y cambia el estado a `aprobada`. Claude nunca aprueba.
3. **Planear** — el agente responsable descompone la spec en tareas pequeñas dentro de la misma spec (sección "Plan").
4. **Implementar** — el agente de la especialidad crea una rama `spec/...` desde `dev`, escribe el código y abre un PR hacia `dev`. Estado: `en-progreso`.
5. **Verificar** — `qa-calidad` corre Theme Check, pruebas, revisión a 360 px en modo claro y oscuro, accesibilidad y rendimiento; `cumplimiento` revisa textos y datos. Estado: `en-revision`.
6. **Aceptar** — el equipo une el PR a `dev`; en la siguiente release la cambian a `test` (pre-producción) y, tras probar, a `prod` aprobando el despliegue en GitHub. Estado: `hecha` cuando llega a `prod`.

**Definición de terminado:** todos los criterios de aceptación marcados, Theme Check sin errores, pruebas en verde, verificado a 360 px y 1280 px en ambos modos, sin valores fuera de los tokens, textos revisados y la spec actualizada con lo que cambió.

## 8. Etapas

| Etapa | Objetivo | Specs | Criterio de salida |
| --- | --- | --- | --- |
| 0. Fundaciones | Repo, agentes, MCP, tienda de desarrollo | — | `shopify theme dev` levanta el tema base |
| 1. Sistema de diseño y esqueleto | Tokens, modos, encabezado, pie, inicio | SPEC-001, SPEC-002 | Inicio navegable en ambos modos, Lighthouse móvil ≥ 85 |
| 2. Catálogo y producto | Colecciones, filtros, ficha, tallas, WhatsApp | SPEC-003, SPEC-004 | Se puede elegir talla con guía y pedir por WhatsApp |
| 3. Motor de combos | Descuentos nativos en el admin + mensajes en carrito y ficha | SPEC-005, SPEC-006 | Combos se aplican solos y el carrito dice qué falta |
| 4. Pagos y checkout | Configurar pasarelas, envíos, contraentrega | SPEC-007 | Compra de prueba aprobada con cada medio de pago |
| 5. Canales y analítica | Catálogo en redes, notificaciones, píxeles | SPEC-008, SPEC-009 | Ventas atribuidas por canal y por combo |
| 6. Contenido, legal y lanzamiento | Páginas, políticas, SEO, QA final | SPEC-010, SPEC-011 | Checklist de lanzamiento completo |
| 7. Fase 2 | Precio Club, reseñas, lista de deseos, POS | Por escribir | Según plan de crecimiento |

**Etapa activa: 3.** Las etapas 1 y 2 están implementadas y probadas en la tienda de desarrollo; los criterios que faltan están en cada spec. Los combos (SPEC-005 y SPEC-006) están implementados y los tres descuentos creados en la tienda de desarrollo.

**Estado verificado del código:** Theme Check sin errores ni avisos, fuentes autoalojadas, 43 pruebas de combos en verde (`npm test`). El tema Noctra va publicado en la tienda de desarrollo (con contraseña) y se probó allí a 360 y 1280 px en ambos modos.

## 9. Subagentes

Están en `.claude/agents/`. Delega en ellos en vez de hacerlo todo en la conversación principal.

| Agente | Úsalo para |
| --- | --- |
| `arquitecto-specs` | Escribir o refinar specs, descomponer etapas en tareas, mantener la trazabilidad RF/RNF → spec → código |
| `disenador-ui` | Tokens, CSS, composición visual, revisión de pantallas con capturas en ambos modos |
| `dev-tema-liquid` | Secciones, snippets, plantillas, JavaScript del tema, configuración del editor |
| `dev-funciones` | Lógica de combos en `packages/combos` (mensajes del tema) y sus pruebas |
| `contenido-copy` | Textos de la tienda, fichas, páginas de ayuda, mensajes de WhatsApp, en español colombiano |
| `cumplimiento` | Revisión legal y de políticas: datos personales, consumidor, catálogo legítimo, términos de combos |
| `qa-calidad` | Theme Check, pruebas, accesibilidad, rendimiento y revisión visual antes de pedir aprobación |
| `operaciones-shopify` | Runbooks paso a paso para que el equipo configure el admin (pagos, envíos, apps, metaobjetos) |

## 10. Servidores MCP

Configurados en `.mcp.json`:

- **shopify-dev** (`@shopify/dev-mcp`): documentación actual de shopify.dev, esquema GraphQL y validación de Liquid. Úsalo antes de escribir cualquier Liquid, objeto, filtro o API de Functions que no hayas verificado: la plataforma cambia y la memoria del modelo se desactualiza. No lee ni modifica la tienda.
- **playwright**: abrir el tema de desarrollo en un navegador, tomar capturas a 360 px y 1280 px en ambos modos, y probar flujos (elegir talla, agregar al carrito, pedir por WhatsApp).
- **notion** (opcional): leer el tablero de decisiones y la tabla de estrategia de ventas del equipo. Solo lectura salvo que el equipo pida lo contrario.

Las versiones de los MCP van fijas en `.mcp.json` y en `devDependencies` (`npm install` una vez al clonar). Con `@latest`, `npx` consulta el registro en cada arranque, tarda más de 30 s y Claude Code da el servidor por caído. Para actualizarlos, cambia la versión en los dos lugares.

No agregues un MCP con acceso de escritura a la tienda (Admin API) sin una spec aprobada que lo justifique y un token de alcance mínimo.

## 11. Convenciones de código

- **Liquid**: una sección por bloque de página, snippets para piezas reutilizables, nombres de archivo en español y kebab-case (`ficha-producto`, `tarjeta-producto`). Esquemas de secciones con etiquetas en español. Usa `image_url` + `image_tag` con `widths` y `sizes` para todas las imágenes, con `loading: 'lazy'` salvo la primera visible.
- **CSS**: un archivo de tokens, un `base.css` global y un archivo por componente (`componente-*.css`) cargado solo donde se usa. Nombres de clase en español con BEM ligero (`.ficha__precio`, `.boton--secundario`). Sin `!important`, salvo en utilidades de accesibilidad (`.oculto-visual`, reducir movimiento). Propiedades lógicas (`inline`, `block`) cuando sea práctico.
- **JavaScript**: Web Components nativos (`customElements.define('ficha-producto', ...)`), `defer`, sin librerías externas. Todo funciona primero sin JS cuando es posible (formularios con `method="get"`/`post` reales).
- **Precios**: Shopify trabaja en centavos. En Liquid usa `| money`; en JS formatea con `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.
- **Datos editables por el equipo** (guía de tallas, combos, textos) van en configuraciones del tema, metaobjetos o metacampos, nunca en el código. Los productos, precios y fotos se cargan en el admin (`docs/operaciones/cargar-productos.md`).
- **JSON del editor**: `templates/*.json`, `sections/*.json` y `config/settings_data.json` también los cambia el equipo en producción. Antes de tocarlos, trae la última versión de `prod` (flujo de sincronización) para no pisar su trabajo.
- **Commits** en español, en imperativo, con el ID de la spec: `SPEC-004: agrega selector de talla con equivalencia en cm`.

## 12. Glosario

- **Eslogan**: "Nocturnos por Naturaleza." (desde el 22 nov 2026). Úsalo como cierre, no en cada frase. "Viste la noche." y #VisteLaNoche quedan retirados.
- **Manifiesto**: "Del desvelo al legado." Va en "Quiénes somos" y donde la gente conoce la marca, nunca en piezas de venta.

- **Combo**: promoción de precio fijo por un conjunto de productos, hecha con un descuento automático nativo. Hoy son tres: Luna Nueva (1 par + 1 gorra = $189.800), Eclipse (2 pares + 1 gorra = $349.800) y Luna Llena (3 pares = $399.700), con los precios vigentes. Ver sección 1.1.
- **Precio Club**: precio especial para clientes registrados (fase 2).
- **Talla EUR**: la talla del tenis se elige por el número europeo de la etiqueta de un tenis que le quede bien al cliente; la guía muestra la equivalencia en centímetros de pie.
- **Contraentrega**: el cliente paga en efectivo al recibir; requiere confirmación por WhatsApp antes de despachar.
- **Tienda de desarrollo**: tienda o tema no publicado donde se prueba todo antes de aprobar.

## 13. Decisiones pendientes que afectan el código

- **Verificar en la tienda de desarrollo los descuentos nativos de las promociones.** El 30 nov 2026 el equipo subió "2 tenis + 1 gorra" a $339.800 para que todo quepa en "Compra X lleva Y" (2 tenis + gorra gratis). Falta comprobar que Shopify combine dos de estos descuentos sobre productos distintos. Sin eso, carritos como 4 tenis + 1 gorra o 5 tenis no llegan al menor total. El descuento de "1 tenis + 1 gorra" depende del precio de la gorra: es el precio de la gorra menos $30.000 (hoy $19.900).
- Condiciones de las promociones (el campo queda vacío por defecto).
- Nombres de las promociones (por ahora no tienen).
- Concepto del logo nuevo (lo escribe el equipo).
- SVG vectoriales del logo: isotipo, logotipo, logo completo y simplificado, dibujados por una persona. Hoy el tema usa los PNG aprobados convertidos a WebP.
- Número de WhatsApp: 315 189 7572 (dado por el equipo el 30 nov 2026; está como valor por defecto del ajuste del tema).
- Dominio y usuario de Instagram (@noctra.brand por verificar).
- Registro ante la SIC: en pausa por decisión del equipo.
- Medidas reales por horma para la guía de tallas (hoy hay una tabla de referencia general marcada como provisional).
- Umbral de envío gratis (hoy $150.000 de ejemplo).
