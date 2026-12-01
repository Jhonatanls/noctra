# Lanzamiento del MVP (1 dic 2026): pasos del admin, en orden

Para el equipo. Todo lo que se hace en el admin de Shopify, en GitHub o con un proveedor, y no con código.
- Cada paso dice cómo comprobar que quedó bien.
- Si un menú de Shopify tiene otro nombre en pantalla, búscalo con la lupa del admin.
- Lo que Claude no hace: configurar medios de pago, publicar el tema ni empujar a `test` o `prod`.

**Antes de todo:** unir el PR #26 a `dev` (aviso de Noctra Premium, políticas ordenadas y página de contacto). Al unir se despliega solo a la tienda de desarrollo: revisa ahí el inicio en el celular antes de seguir.

---

## 1. Tienda real (la que se lanza)

**La tienda real es "Noctra", `d1kykj-dy.myshopify.com`** (tipo Producción, decisión del 1 dic 2026). Es la misma donde se trabajó hasta ahora: ya tiene productos, páginas, menús, políticas y descuentos, así que no hay que crear otra. La tienda `noctra-test` es de tipo Desarrollo: no vende y queda para probar apps o descuentos.

1. **Configuración → Plan:** confirma que tiene el plan **Basic** activo (sin plan pago no se puede quitar la contraseña).
2. **Configuración → General:**
   - nombre de la tienda: `Noctra`;
   - país: Colombia;
   - moneda: Peso colombiano (COP);
   - zona horaria: Bogotá;
   - correo de contacto del equipo.
3. **Configuración → Idiomas:** español como idioma predeterminado.
4. **Theme Access:** ya está instalada y su contraseña es la que usa GitHub para desplegar. Sirve para los tres temas. Si la necesitas otra vez, en Theme Access → Detalles se puede reenviar el correo; no la pegues en ningún archivo del repositorio.
5. **Configuración → Organización → Entidades comerciales:** completa la entidad de la tienda (nombre del responsable, documento y dirección). El admin la marca con un aviso rojo mientras falte.

Comprueba: la tienda abre con la página de contraseña.

## 2. Ramas `test` y `prod` y despliegue automático

Detalle completo: `docs/operaciones/ramas-y-despliegue.md`. Para el lanzamiento:

### 2.1 Crear las ramas desde `dev`

Con el PR #26 ya unido, en una terminal del equipo:

```bash
git checkout dev && git pull
git checkout -b test && git push -u origin test
git checkout -b prod && git push -u origin prod
```

### 2.2 Proteger las ramas

En GitHub, **Settings → Branches → Add rule**, para `prod`, `test` y `dev`:
- pedir PR con 1 aprobación en `prod` y `test`;
- exigir que pasen los checks **Pruebas y Theme Check** y **Regla de ramas**;
- bloquear force push y borrado.

### 2.3 Crear los temas de pre-producción y desarrollo

El tema publicado "Noctra" (ID 187182153951) será el de producción. Las otras dos copias se hacen desde el admin, para que lleven lo configurado en el editor:

1. **Tienda online → Temas →** en "Noctra" (publicado), **⋯ → Duplicar**. Renombra la copia: **Noctra · Pre-prod**.
2. Repite y renombra la segunda copia: **Noctra · Dev**.
3. El ID de cada tema aparece en la dirección del navegador al tocar **Personalizar** (`/themes/ID/editor`), o Claude lo consulta con `shopify theme list`.

### 2.4 Ambientes en GitHub

**Settings → Environments.** Crea `test` y `prod`. En cada uno:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| Secret | `SHOPIFY_CLI_THEME_TOKEN` | La contraseña de Theme Access de la tienda real (la misma que ya tiene `dev`) |
| Variable | `SHOPIFY_STORE` | `d1kykj-dy.myshopify.com` |
| Variable | `SHOPIFY_THEME_ID` | ID de "Noctra · Pre-prod" (en `test`) o `187182153951`, el de "Noctra" (en `prod`) |

En `prod`, activa **Required reviewers** con una persona del equipo y limita el ambiente a la rama `prod`.

En `dev`, cambia `SHOPIFY_THEME_ID` por el ID de "Noctra · Dev". Desde este cambio, `dev` ya no toca el tema publicado: solo `prod` puede hacerlo.

### 2.5 Primer despliegue

1. Abre un PR de `dev` a `test` y únelo. GitHub Actions sube el tema a "Noctra · Pre-prod".
2. Prueba en la vista previa: **Tienda online → Temas → Noctra · Pre-prod → Vista previa**. Haz aquí la prueba final de la sección 12.
3. Abre un PR de `test` a `prod`, únelo y aprueba el despliegue en GitHub (Actions → el flujo → Review deployments). El tema "Noctra" queda actualizado.
4. **Publicar** (lo hace una persona): **Tienda online → Temas → Noctra → Publicar**.

Ojo: el despliegue nunca sube `config/settings_data.json`. Lo que se cambie en el editor del tema de la tienda real se queda ahí.

## 3. Productos y colecciones

Guía de carga: `docs/operaciones/cargar-productos.md`.

- **Precios de lista:** todo tenis a **$169.900** y toda gorra a **$49.900**.
- **Colecciones automáticas.** Los identificadores (handles) deben quedar exactos:

| Colección | Identificador | Condiciones (todas) |
| --- | --- | --- |
| Tenis | `tenis` | Tipo de producto es igual a Tenis |
| Gorras | `gorras` | Tipo de producto es igual a Gorras |
| Tenis en promoción | `tenis-en-combo` | Tipo de producto es igual a Tenis **y** Etiqueta no incluye `sin-promo` |
| Gorras en promoción | `gorras-en-combo` | Tipo de producto es igual a Gorras **y** Etiqueta no incluye `sin-promo` |

- **Productos que no entran en promoción:** llevan la etiqueta `sin-promo`. **Todos los Noctra Premium la llevan** (además de Gama = `Noctra Premium`); si no, el descuento se les aplicaría en el checkout aunque la tienda diga que no participan.
- **Aviso en la tienda:** los productos con Gama = `Noctra Premium` o con la etiqueta `sin-promo` muestran "No aplica en promociones" en la tarjeta y en el carrito, y junto al precio de la ficha "Los modelos Noctra Premium no participan en las promociones: se venden a su precio." El flyer también lo dice (se apaga en el editor: Encabezado → Flyer de promociones → "Avisar que los modelos de gama alta no participan").
- **Filtros de talla y orden por precio:** `docs/operaciones/filtros-y-metacampos.md` (app Search & Discovery).

Comprueba: `/collections/tenis` muestra todos los tenis y deja filtrar por talla y ordenar por precio.

## 4. Promociones: 4 descuentos automáticos

En **Descuentos**, primero **borra o desactiva** los descuentos viejos (Luna Nueva, Eclipse, Luna Llena). Luego crea estos cuatro con **Crear descuento → Compra X lleva Y → Automático**. El **título debe ser idéntico**, porque el tema lo usa para los mensajes del carrito.

| Título exacto | El cliente compra (cantidad mínima, colección) | El cliente lleva (cantidad, colección) | Valor del descuento |
| --- | --- | --- | --- |
| `Promo 1 tenis + 1 gorra` | 1 de Tenis en promoción | 1 de Gorras en promoción | Monto de descuento por artículo: $19.900 |
| `Promo 2 tenis` | 1 de Tenis en promoción | 1 de Tenis en promoción | Monto de descuento por artículo: $39.900 |
| `Promo 2 tenis + 1 gorra` | 2 de Tenis en promoción | 1 de Gorras en promoción | Gratis |
| `Promo 3 tenis` | 2 de Tenis en promoción | 1 de Tenis en promoción | Monto de descuento por artículo: $89.800 |

En los cuatro:
- **Máximo de usos por pedido:** 3.
- **Combinaciones:** ninguna marcada.
- **Fecha de inicio:** hoy, sin fecha de fin.

Hazlo también en la tienda de desarrollo para probar allá primero.

**Si cambian un precio:** cambia el descuento en el admin, escribe el mismo valor en **Tienda online → Temas → Personalizar → Configuración del tema → Combos**, y cambia el texto del flyer (sección 5).

**Carritos donde el total no es el menor posible.** Shopify aplica un solo descuento por pedido, el que más ahorra:

| Carrito | Cobra Shopify | Lo ideal |
| --- | --- | --- |
| 4 tenis + 1 gorra | $639.700 | $619.800 |
| 5 tenis | $759.700 | $719.800 |

Prueba opcional: marca en los cuatro descuentos "Combina con: descuentos de productos" y repite esos dos carritos. Si dan $619.800 y $719.800, y los demás casos de la sección 12 siguen iguales, déjalo así. Si algo cambia raro, desmárcalo.

## 5. Flyer de promociones

- Ya viene con los seis precios. Se edita en **Personalizar → (cualquier página) → Encabezado → Flyer de promociones**: título, precios, condiciones, imagen de fondo opcional y las horas antes de volver a abrirse.
- La imagen de fondo debe ser **sin texto**. Los precios van como texto de la página. Prompt para ChatGPT: `docs/contenido/flyer-chatgpt.md`.

## 6. Envío coordinado por WhatsApp

1. **Configuración → Envíos y entregas → Envío general → zona Colombia → Agregar tarifa.**
2. Precio: **$0** (el envío se coordina por WhatsApp). El nombre depende de quién pague el envío, **decisión pendiente del equipo**:
   - si lo paga Noctra: `Envío gratis · lo coordinamos por WhatsApp`;
   - si lo paga el cliente: `Envío coordinado por WhatsApp · el flete se paga a la transportadora al recibir`.

   La política de envío y los términos ("Precios") deben decir lo mismo. La barra de anuncios dice "Envío coordinado por WhatsApp", que sirve en los dos casos; si deciden envío gratis, se puede cambiar a "Envío gratis".
3. Borra las demás tarifas de esa zona.

El tema ya dice en la ficha, el carrito y el pie: "Después de tu compra coordinamos el envío contigo por WhatsApp."

## 7. Número de WhatsApp

- Número correcto (1 dic 2026): **312 560 2552**. Viene como valor por defecto del tema: **573125602552**.
- **El valor guardado en el editor manda sobre el del código.** En cada tema (**Noctra**, **Noctra · Pre-prod** y **Noctra · Dev**), entra a **Personalizar → Configuración del tema → WhatsApp** y escribe `573125602552` (solo números, con el 57 adelante). Guarda.
- El mismo número va en las 5 políticas, en el botón del correo de confirmación (sección 8) y en el flyer de redes.

Comprueba: el botón flotante abre un chat con el 312 560 2552.

## 8. Botón "Coordinar mi envío por WhatsApp" en el correo de confirmación

**En modo catálogo (sección 15) este paso es opcional:** el correo solo sale cuando registran un pedido borrador y eligen enviarlo. Hacerlo deja todo listo para cuando activen la pasarela.

En el plan Basic, la página de agradecimiento no admite un botón propio sin una app. Por eso va en el correo de confirmación.

1. **Configuración → Notificaciones → Notificaciones a clientes → Confirmación del pedido → Editar código.**
2. Busca la línea que tiene `{{ email_title }}` (el título del correo).
3. Justo debajo del párrafo que la contiene, pega:

```html
<p style="margin: 24px 0;">
  <a href="https://wa.me/573125602552?text=Hola%2C%20acabo%20de%20comprar%20el%20pedido%20{{ order_name | url_encode }}%20en%20Noctra%20y%20quiero%20coordinar%20el%20env%C3%ADo"
     style="display: inline-block; padding: 14px 24px; background: #0E0F11; color: #F2F3F5; text-decoration: none; border: 1px solid #B8975A;">
    Coordinar mi envío por WhatsApp
  </a>
</p>
```

4. Toca **Vista previa**, revisa que el botón diga el número de pedido y **Guarda**.
5. Envíate un correo de prueba ("Enviar correo de prueba").

## 9. Políticas (obligatorio antes de publicar)

**Configuración → Políticas.** Llena las cuatro:
- **Reembolso** (cambios y devoluciones): plazo, condiciones, derecho de retracto de 5 días hábiles y reversión del pago (Ley 1480 de 2011).
- **Privacidad:** Ley 1581 de 2012, con el responsable, las finalidades, los derechos y el canal de consultas.
- **Términos del servicio:** incluye las promociones (las de la sección 4, sin acumularse y hasta 3 veces por pedido).
- **Envío:** coordinado por WhatsApp después de la compra, y el flete se paga a la transportadora al recibir.
- **En modo catálogo (sección 15):** los términos y la política de reembolso deben decir que el pedido se confirma y se paga por WhatsApp (transferencia o contraentrega). El retracto de 5 días hábiles aplica igual: es venta a distancia.

El pie de la tienda las enlaza solas, junto con la guía de tallas y WhatsApp. `cumplimiento` puede revisar los textos antes de publicar.

## 10. Páginas y menús

1. **Guía de tallas:**
   - Tienda online → Páginas → Agregar página. Título "Guía de tallas", identificador `guia-de-tallas`, plantilla `guia-tallas`.
   - Llena los datos en Configuración del tema → Guía de tallas.
2. **Quiénes somos:** sigue `docs/operaciones/pagina-quienes-somos.md`.
3. **Menú principal** (Tienda online → Menús):
   - Tenis → colección Tenis;
   - Gorras → colección Gorras;
   - **Promociones** → dirección web `/#promociones` (abre el flyer desde cualquier página);
   - Quiénes somos → página.
4. **Menú del pie:** Guía de tallas, Quiénes somos, Promociones (`/#promociones`).
5. **Contacto:**
   - Tienda online → Páginas → Agregar página. Título "Contacto", identificador `contacto`, plantilla `contacto`. El pie la enlaza sola.
   - Personalizar → Configuración del tema → **Contacto**: correo de atención, horario, ciudad y **datos del responsable** (nombre, cédula o NIT y, cuando la tengan, dirección para notificaciones). La ley los exige a quien vende en línea (Ley 1480 de 2011, art. 50). No van en el código porque el repositorio es público.
   - Los mensajes del formulario llegan al correo de la tienda (Configuración → General → Correo del remitente o de contacto).
   - Pie de página → **Texto legal**: los mismos datos del responsable en una línea.

## 11. Logo, imagen para compartir y dominio

- Logo del checkout, imagen para compartir y foto de perfil: `docs/operaciones/logo-checkout-y-redes.md`.
- Dominio: sección 13.

## 12. Prueba final (en la vista previa de "Noctra · Pre-prod" y luego en el tema publicado)

**En modo catálogo** no hay checkout: compara con esta tabla el **total del carrito ("Tu pedido")** y el total del mensaje de WhatsApp. Con pasarela activa, compara el total del checkout (pedidos de prueba con el modo de prueba del medio de pago; después se cancelan y archivan).

| Carrito | Total esperado | Descuento que aparece |
| --- | --- | --- |
| 1 gorra | $49.900 | ninguno |
| 1 tenis | $169.900 | ninguno |
| 1 tenis + 1 gorra | $199.900 | Promo 1 tenis + 1 gorra |
| 2 tenis | $299.900 | Promo 2 tenis |
| 2 tenis + 1 gorra | $339.800 | Promo 2 tenis + 1 gorra |
| 3 tenis | $419.900 | Promo 3 tenis |
| 2 tenis + 2 gorras | $389.700 | Promo 2 tenis + 1 gorra |
| 3 tenis + 1 gorra | $469.800 | Promo 3 tenis |
| 4 tenis | $589.800 | Promo 3 tenis |

Si algún total no coincide con el flyer, **no publiquen**: avísenle a Claude con una captura.

Revisión en el celular:
- [ ] Inicio: el flyer se abre solo, se cierra con la X y no vuelve al recargar. La portada arma el logo al bajar.
- [ ] Menú "Promociones" abre el flyer desde una colección.
- [ ] Colección Tenis: filtro por talla y orden por precio.
- [ ] Ficha: fotos, talla EUR con su equivalencia en cm, talla agotada deshabilitada, guía de tallas, "Agregar al pedido" sin salir de la ficha y la línea de envío por WhatsApp.
- [ ] "Tu pedido": + y −, mensaje de la promoción aplicada y de lo que falta, total correcto, sin "Finalizar compra" y con "Enviar pedido por WhatsApp", que abre el chat con productos, tallas, promoción y total.
- [ ] Un pedido borrador de prueba (sección 15) con 2 tenis + 1 gorra da $339.800; después se borra.
- [ ] Solo con pasarela activa: checkout con el logo y la tarifa de envío de $0, y correo de confirmación con el botón "Coordinar mi envío por WhatsApp".
- [ ] Lighthouse móvil del inicio y de una ficha: anotar los puntajes en `docs/operaciones/estado.md`.

## 13. Dominio propio

**Opción recomendada: comprarlo en Shopify.** Shopify configura los DNS y el certificado solo, y la renovación va en la factura de Shopify.
1. **Configuración → Dominios → Comprar dominio nuevo.**
2. Busca en este orden de preferencia: `noctra.co`, `noctra.com.co`, `noctrabrand.com`, `noctrabrand.co`. Shopify muestra cuáles están libres y el precio anual.
3. Compra uno, márcalo como **principal** y activa la redirección desde `myshopify.com`.

**Si lo compran en otro proveedor** (por ejemplo, un registrador colombiano para `.com.co`):
- Conéctenlo en **Configuración → Dominios → Conectar dominio existente**, con los registros que muestra Shopify.
- Pasos completos: `docs/operaciones/ramas-y-despliegue.md`, sección "Dominio".
- La propagación tarda de minutos a 48 horas.

**Riesgo a considerar:** "NOCTA" es una marca registrada de otra empresa del mismo sector, a una letra de diferencia. Un dominio con "noctrabrand" se diferencia más que "noctra" solo.

## 14. Quitar la contraseña (el momento del lanzamiento)

**Tienda online → Preferencias → Protección con contraseña:** desactívala. Solo se puede con un plan pago activo.

Hazlo cuando la prueba final esté completa, las políticas llenas y **solo con productos de marca Noctra u originales con factura** (SPEC-012, condición previa).

## 15. Modo catálogo: pedidos por WhatsApp (SPEC-012, decisión del 1 dic 2026)

La tienda se lanza **sin pago en línea**. El cliente arma "Tu pedido" y lo envía por WhatsApp; el equipo confirma disponibilidad, envío y forma de pago en el chat.

- **Ajuste:** Personalizar → Configuración del tema → Ventas → **"Modo catálogo: pedidos por WhatsApp"** (activado por defecto). Con él activo, el carrito se llama "Tu pedido", no tiene "Finalizar compra" y su botón principal es "Enviar pedido por WhatsApp". Necesita el número de WhatsApp: sin número, el carrito vuelve al checkout normal.
- **Registrar cada venta (Pedidos borradores, nativo y gratis):**
  1. **Pedidos → Borradores → Crear pedido borrador.**
  2. Agrega los productos y tallas del mensaje de WhatsApp. Shopify aplica solo los descuentos automáticos de las promociones: revisa que el total coincida con el del mensaje.
  3. Agrega o crea el cliente (nombre, celular, dirección) con su autorización de datos.
  4. Al recibir la transferencia: **Cobrar el pago → Marcar como pagado**. Si es contraentrega: **Pago pendiente**, y se marca pagado cuando la transportadora entregue el dinero.
  5. Así se descuenta el inventario y la venta aparece en Pedidos e Informes.
- **Pagos en el chat:** transferencia, Nequi/Daviplata o contraentrega. Nunca pidan datos de tarjeta por WhatsApp.
- **Cuando activen una pasarela (por ejemplo, Wompi):** la configura el equipo en **Configuración → Pagos**, siguiendo la guía del proveedor (Claude no prepara este paso). Después apaguen el ajuste "Modo catálogo" y hagan la prueba de checkout de la sección 12. No hay que cambiar código.
