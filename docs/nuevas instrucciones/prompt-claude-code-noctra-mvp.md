# MVP DE LA TIENDA NOCTRA · PUBLICAR MAÑANA

Tenemos que publicar la tienda mañana. Esto reemplaza el orden de trabajo del mensaje del 25 de noviembre: primero lo que hace falta para vender, y lo demás queda para después del lanzamiento. Si alguna tarea del 25 de noviembre ya está hecha, no la repitas; si quedó a medias, termínala solo si está en la lista P0.

## Cómo trabajar hoy

1. Revisa `git status` y `git log` para ver qué quedó hecho. En 10 líneas máximo, dime qué hay terminado de las tareas del 25 de noviembre y qué falta.
2. Trabaja en la rama `mvp`. Haz un commit por tarea y corre Theme Check y las pruebas de `packages/combos` antes de cada commit.
3. No pidas aprobación por cada tarea: avanza en el orden P0 y párate solo si te falta un archivo, un dato o si algo rompe el checkout.
4. Cada cosa que se configure en el admin y no en código va a `docs/operaciones/lanzamiento.md` como lista de pasos, para que el equipo la haga.
5. No toques nada de medios de pago: eso lo configura el equipo en el admin.

## Límites de uso de Claude: nada puede quedar a medias

La sesión puede cortarse en cualquier momento por los límites de uso, y tú no puedes ver con precisión cuánto queda. Por eso trabaja de forma que un corte nunca deje el tema roto:

1. **Estima antes de empezar.** Al inicio, dame una estimación de cuántas tareas de P0 crees que alcanzan a quedar terminadas en esta sesión, de mayor a menor prioridad. Si la lista completa no alcanza, dilo desde el principio para que el equipo decida qué sacrificar.
2. **Trabaja en pasos pequeños y completos.** Divide cada tarea en pasos que se puedan terminar y probar en pocos minutos. Nunca empieces un paso grande si no estás seguro de poder cerrarlo.
3. **Cada paso termina en un estado que funciona:** Theme Check sin errores, pruebas en verde y commit. No dejes archivos editados sin commit, código comentado "para después", funciones sin terminar ni referencias a archivos que todavía no existen.
4. **Escribe el estado mientras avanzas, no al final.** Después de cada commit, actualiza `docs/operaciones/estado.md` con lo terminado, lo que sigue y lo que falta decidir. Si la sesión se corta, ese archivo es el punto de partida de la siguiente.
5. **Si notas señales de que el límite está cerca** (respuestas que se acortan, avisos de uso, una sesión muy larga), no empieces nada nuevo: cierra el paso actual o reviértelo con `git checkout`, haz commit y actualiza `estado.md`.
6. **Nada a medias llega a la rama publicada.** Solo se hace merge de `mvp` a la rama principal con todas las tareas de P0 terminadas y probadas. Si al final queda una tarea incompleta, va detrás de un ajuste del tema apagado por defecto o no entra.

## P0 · Sin esto no se lanza (en este orden)

### 1. Marca mínima
- Eslogan "Nocturnos por naturaleza." en la portada (debajo de la línea dorada con rombo) y en el pie.
- Si los archivos del logo nuevo están en `docs/marca/2026-11/`, úsalos. Si no, deja el logo actual y anótalo como pendiente. No dibujes ni reconstruyas logos.
- Quita del sitio "Viste la noche.", "Elegancia que impone" y los combos viejos (Luna Nueva, Órbita, Eclipse, Luna Llena, Constelación, $350.000, $420.000).

### 2. Catálogo, ficha y tallas
- Colecciones `tenis` y `gorras` con filtro por talla y orden por precio.
- La ficha de producto funciona con fotos reales: galería, selector de talla EUR con su equivalencia en cm y la talla agotada deshabilitada.
- Guía de tallas visible desde la ficha: tabla EUR ↔ cm, cómo medir el pie y la aclaración de que la talla se toma del número EUR de la etiqueta de un tenis de referencia.
- Todo se ve bien en un celular de 390 px. Ese es el dispositivo principal.

### 3. Promociones aplicadas en el checkout

Precios definitivos (reemplazan los de cualquier mensaje anterior):

| Producto o promoción | Precio |
| --- | --- |
| 1 par de tenis | $169.900 |
| 1 gorra | $49.900 |
| 1 par de tenis + 1 gorra | $199.900 |
| 2 pares de tenis | $299.900 |
| 2 pares de tenis + 1 gorra | $339.900 |
| 3 pares de tenis | $419.900 |

- Precio de lista en Shopify: cada tenis a $169.900 y cada gorra a $49.900.
- Si el mecanismo de los specs de combos (motor de `packages/combos` + descuento en checkout) puede quedar funcionando y probado hoy, úsalo. Actualiza sus pruebas con estos precios; el motor elige la combinación de menor total:

| Carrito | Total esperado |
| --- | --- |
| 1 tenis | $169.900 |
| 1 gorra | $49.900 |
| 2 gorras | $99.800 |
| 1 tenis + 1 gorra | $199.900 |
| 1 tenis + 2 gorras | $249.800 |
| 2 tenis | $299.900 |
| 2 tenis + 1 gorra | $339.900 |
| 2 tenis + 2 gorras | $389.800 |
| 3 tenis | $419.900 |
| 3 tenis + 1 gorra | $469.800 |
| 4 tenis | $589.800 |
| 4 tenis + 1 gorra | $619.800 |
| 6 tenis | $839.800 |

- Si no alcanza, usa descuentos automáticos nativos de Shopify como plan B para el lanzamiento. Los descuentos fijos por pedido son:
  - 1 tenis + 1 gorra: $19.900;
  - 2 tenis: $39.900;
  - 2 tenis + 1 gorra: $49.800;
  - 3 tenis: $89.800.

  Consulta la documentación actual de Shopify para ver cómo se combinan y cuál se aplica cuando varios cumplen. Prueba cada caso en el checkout y anota en `lanzamiento.md` los carritos donde el plan B no da el precio exacto (por ejemplo, 4 tenis o más).
- El precio que el cliente ve en el checkout debe coincidir con el del flyer. Si en algún caso no coincide, avísame antes de publicar.

### 4. Flyer de promociones en el inicio
- `<dialog>` con los seis precios de la tabla de la tarea 3, como texto real, botón "Ver tenis" y X de cierre de al menos 44 px. Se cierra con la X, con Escape y con clic fuera. Cuando el cliente lo cierra, no vuelve a abrirse en 24 h (guardado en `localStorage` dentro de try/catch).
- En el inicio no van tarjetas ni tablas de combos.
- La animación de entrada y la imagen de fondo son opcionales. Si quitan tiempo, van sin ellas.

### 5. Envíos coordinados por WhatsApp
- En `lanzamiento.md`, deja los pasos para crear en el admin una sola tarifa de envío nacional, con nombre y valor exactos según lo que defina el equipo (ver "Datos que faltan").
- En la ficha, en el carrito y en el pie, una línea clara: "Después de tu compra coordinamos el envío contigo por WhatsApp."
- Botón flotante de WhatsApp en todo el sitio, con mensaje precargado.
- En la notificación de confirmación de pedido (plantilla del admin) y en la página de agradecimiento, si el plan lo permite sin apps de pago, un botón "Coordinar mi envío por WhatsApp" que abra `https://wa.me/57NUMERO?text=` con el número del pedido, por ejemplo: "Hola, acabo de comprar el pedido #1001 en Noctra y quiero coordinar el envío". Revisa en la documentación actual qué se puede editar en la página de agradecimiento en este plan. Si no se puede, déjalo solo en la notificación y anótalo.
- El número de WhatsApp va en un ajuste del tema, no escrito a mano en el código.

### 6. Páginas obligatorias y pie
- Pie de página con enlaces a: Políticas de envío, Cambios y devoluciones, Términos del servicio y Política de privacidad (las páginas de políticas del admin de Shopify), más Guía de tallas y WhatsApp.
- Deja en `lanzamiento.md` el recordatorio de que esas políticas deben estar llenas antes de publicar.

### 7. Prueba final antes de publicar
- Haz con el tema de vista previa un pedido de prueba con cada uno de los cinco casos de promoción y un pedido de 1 gorra sola.
- Revisa en el celular: inicio con el flyer, colección, ficha con guía de tallas, carrito, checkout y el botón de WhatsApp de la confirmación.
- Lighthouse en celular para el inicio y la ficha: anota los puntajes y corrige solo lo que sea rápido.

## P1 · Si sobra tiempo hoy
- Página "Quiénes somos" con el manifiesto completo, palabra por palabra, tal como está en el mensaje del 25 de noviembre. Va al menú y al pie.
- Barra de anuncios: "Promociones desde $169.900" · "Envíos a toda Colombia".

## Después del lanzamiento (no hoy)
Animación de la portada, carrito lateral, botón "Avísame" de tallas agotadas, video en la galería, bloque corto del manifiesto en el inicio, motor de combos completo si se usó el plan B, ajustes finos de rendimiento.

## Datos que faltan (el equipo los da; no los inventes)
- Número de WhatsApp Business.
- Tarifa de envío: nombre y valor. Propuesta por defecto: una sola tarifa nacional de $0 llamada "Envío coordinado por WhatsApp · el flete se paga a la transportadora al recibir". Si el equipo define otra, usa la suya.
- Archivos del logo nuevo, si cambia para el lanzamiento.

## ENTREGA
Al terminar, dame:
- qué quedó listo de P0 y P1;
- `docs/operaciones/lanzamiento.md` con todos los pasos del admin en orden;
- capturas en celular del inicio con el flyer, la ficha, el carrito y el checkout con una promoción aplicada;
- la lista de lo que queda pendiente y por qué.
