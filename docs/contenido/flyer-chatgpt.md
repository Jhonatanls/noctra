# Flyer de promociones con ChatGPT: guía

Para el equipo. El flyer tiene dos usos distintos y cada uno se hace de una forma:

| Uso | Qué se pide a ChatGPT | Dónde van los precios |
| --- | --- | --- |
| **Web** (fondo del flyer de la tienda) | Solo la imagen de fondo, **sin ningún texto** | Ya están en la página como texto real. Se editan en Personalizar → Flyer de promociones |
| **Redes** (publicación e historia de Instagram, estado de WhatsApp) | La imagen de fondo | Se escriben encima en Canva u otro editor, **no en ChatGPT** |

**Por qué no pedirle los precios a ChatGPT:**
- Las imágenes generadas suelen cambiar números y letras ("$169.900" puede salir como "$196.900").
- En la web, el texto dentro de una imagen no lo leen Google ni los lectores de pantalla, y no se puede editar.

**Logo:** no se le pide a ChatGPT. Se pone encima en el editor con los archivos de `docs/marca/2026-11/`. Así no lo redibuja.

## Paso 1. Fondo para la web (sin texto)

Copia y pega en ChatGPT (con generación de imágenes):

```text
Crea una imagen de fondo vertical, proporción 4:5, 1600 × 2000 px, para una tienda online de lujo urbano y nocturno llamada NOCTRA (tenis y gorras).

Escena: un par de tenis genéricos y una gorra negra lisa sobre una superficie de piedra oscura o concreto pulido, de noche, con una sola luz fría plateada que recorta los bordes. Mucho espacio negro y vacío en el centro y en la mitad de abajo, porque encima irá una lista de precios en texto.

Estilo: fotografía de producto editorial, contraste alto, negro profundo (#0E0F11), brillos plateados (#C9CCD1) y, solo en un detalle pequeño, un reflejo dorado tenue (#B8975A). Grano fino de película. Sin degradados de colores, sin neón.

Reglas estrictas:
- NINGÚN texto, letra, número, precio, marca de agua ni logo en la imagen.
- Los tenis son de diseño genérico: sin logos, sin franjas, sin siluetas ni detalles reconocibles de ninguna marca existente.
- La gorra es lisa, sin bordados ni logos.
- Que el centro de la imagen quede oscuro y limpio para poner texto blanco encima.
```

Si sale con letras o logos, responde: "Repite la misma imagen sin ningún texto ni logo, y con el centro más oscuro y vacío."

**Subirla a la tienda:**
1. Tienda online → Temas → Personalizar.
2. Abre la sección **Encabezado → Flyer de promociones**.
3. Sube la imagen en **Imagen de fondo**.

El tema le pone un velo oscuro para que los precios se lean.

## Paso 2. Versión para redes

1. Pídele a ChatGPT el mismo fondo, en dos tamaños:
   - **publicación:** 1080 × 1350 (4:5);
   - **historia:** 1080 × 1920 (9:16).

   Escribe: "La misma imagen, ahora en 1080 × 1920 con más espacio vacío arriba y abajo."
2. En Canva, sobre el fondo, agrega:
   - El logo NOCTRA, con `docs/marca/2026-11/logotipo-metalico.png` o `logo-completo-metalico.png`.
   - El título **Promociones**, en una letra gótica parecida al tema; en Canva sirve "Pirata One".
   - La lista de precios, copiada **exacta**, en letra limpia (Jost u otra sin adornos) y en color blanco. Los precios pueden ir en dorado #B8975A.

| Promoción | Precio |
| --- | --- |
| 1 par de tenis | $169.900 |
| 1 gorra | $49.900 |
| 1 par + 1 gorra | $199.900 |
| 2 pares | $299.900 |
| 2 pares + 1 gorra | $339.800 |
| 3 pares | $419.900 |

   - Cierre opcional: **Nocturnos por Naturaleza.** (así: N mayúscula en Naturaleza y punto final).
   - Una línea de contacto: "Pide por WhatsApp 312 560 2552".
3. Antes de publicar, revisa número por número contra esta tabla y contra los descuentos del admin.

## Lo que nunca va en el flyer

- Nombres o logos de otras marcas, ni las palabras "réplica", "AAA", "1.1" o "inspirado en".
- Precios distintos a los de los descuentos del admin.
- El eslogan en inglés.
