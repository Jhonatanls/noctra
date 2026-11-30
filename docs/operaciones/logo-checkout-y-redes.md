# Logo nuevo en el checkout, al compartir y en redes

Para el equipo. El tema ya trae el logo nuevo (portada, encabezado, pie, ícono del navegador). Lo que sigue se configura a mano en el admin y en las apps, porque no depende del código. Todos los archivos están en `docs/marca/2026-11/`.

Si un menú de Shopify cambió de nombre, busca la opción con la lupa del admin.

## 1. Logo del checkout

El editor del checkout está disponible en el plan Basic.

1. En el admin, ve a **Configuración → Pantalla de pago** (Settings → Checkout).
2. En la configuración activa, toca **Personalizar**.
3. En el panel de la izquierda, abre **Configuración → Logotipo**.
4. Sube **`logotipo-negro.png`**, porque el checkout tiene fondo claro.
   - Si cambian el fondo del encabezado del checkout a negro (#0E0F11), suban `logotipo-blanco.png`.
5. Ajusta el **Ancho** (entre 160 y 200 px va bien) y la **Alineación** (centro).
6. Guarda. El mismo logo aparece en las páginas de cuenta y de inicio de sesión de los clientes.

Comprueba: abre el carrito de la tienda de desarrollo, toca "Finalizar compra" y revisa el logo en celular y computador.

## 2. Imagen al compartir la tienda (WhatsApp, Instagram, Facebook)

1. Ve a **Tienda online → Preferencias**.
2. En **Imagen para compartir en redes sociales**, sube **`og-1200x630.jpg`**.
3. Guarda.

Comprueba: pega el enlace de la tienda en un chat de WhatsApp contigo mismo y mira la vista previa. WhatsApp guarda en memoria las vistas previas por un tiempo, así que el cambio puede tardar.

## 3. Ícono del navegador (favicon)

El tema ya trae el ícono nuevo, así que no hay que hacer nada. Si alguien subió un favicon en **Tienda online → Temas → Personalizar → Configuración del tema → Marca**, ese manda sobre el del tema: bórrenlo para que se vea el nuevo.

## 4. Foto de perfil en redes

Usen **`perfil-redes-1080.jpg`** en todas las redes. El emblema ya está dentro del círculo que recortan las apps.

| Red | Dónde se cambia |
| --- | --- |
| Instagram | Perfil → Editar perfil → Cambiar foto |
| TikTok | Perfil → Editar perfil → Cambiar foto |
| WhatsApp Business | Configuración → Herramientas para la empresa → Perfil de empresa → foto |
| Facebook (página) | Página → Editar foto del perfil |

Comprueba: mira la foto en la lista de chats de WhatsApp (se ve muy pequeña) y confirma que la N se reconoce.

## 5. Marca en Shopify (opcional)

En **Configuración → Marca** se pueden subir el logo y los colores que usan algunas apps y canales de Shopify:
- **Logo:** `logo-completo-metalico.png`.
- **Logo cuadrado:** `perfil-redes-1080.png`.
- **Colores:** #0E0F11 y #C9CCD1.

## Cuando lleguen los SVG vectoriales

En el admin no hay que cambiar nada. Claude cambia los archivos del tema y, si hace falta, genera de nuevo estos PNG a partir de los vectores.
