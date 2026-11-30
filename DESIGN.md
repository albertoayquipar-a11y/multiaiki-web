# Dirección visual — Multi/ATE

Decidido antes de construir. Si algo nuevo no cumple esto, no entra.

## Qué debe transmitir

Una tienda de materiales **de verdad**, con estante lleno y gente que sabe cortar.
No una startup, no una tienda online genérica. El cliente (tapicero, taller,
mueblero) decide por tres cosas: **qué material hay, a qué precio y si lo cortan
hoy**. Todo el diseño empuja a eso y al WhatsApp.

## Referencia de tono

Casas de materiales y tiendas de tela buenas: foto grande del material,
tipografía con carácter, poco color, mucho aire, cero adornos. El material es el
protagonista; la interfaz se hace a un lado.

## Color

Papel cálido de fondo (no blanco puro) + tinta casi negra + un solo acento:
terracota de cuero quemado. Verde solo para WhatsApp, porque la gente lo
reconoce.

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo | `#faf7f2` hueso | `#14110f` |
| Superficie / tarjeta | `#ffffff` | `#1e1a17` |
| Superficie fuerte (franjas) | `#1c1915` | `#0d0b0a` |
| Tinta | `#171310` | `#f4efe8` |
| Tinta suave | `#6b625a` | `#a9a099` |
| Borde | `#e3dbd0` | `#302a25` |
| Acento (cuero) | `#a84a26` | `#e0794f` |
| WhatsApp | `#1f8f5f` | `#2ba66f` |

Reparto 60-30-10: 60 fondo hueso, 30 tinta y fotos, 10 acento. El acento se usa
en el botón principal, en los subrayados y en nada más.

## Tipografía

- Títulos: **Fraunces** 600 — serif con carácter, da oficio. Un solo peso.
- Texto: **Inter** 400/500/600.
- Escala: 13 / 15 / 17 / 20 / 26 / 34 / 48 px. Línea de texto máx. 62 caracteres.
- Títulos con `letter-spacing: -0.02em`. Nada de MAYÚSCULAS salvo etiquetas
  pequeñas con `letter-spacing: .12em`.

## Espacio y forma

- Ritmo de 8 px (4 px solo para detalles). Ancho de contenido 1140 px, gutter 20 px.
- Secciones: 96 px de aire vertical en PC, 56 px en celular.
- Radio 4 px. Industrial, no burbuja.
- Profundidad con **borde**, no con sombra. Sombra solo en la barra pegada arriba.

## Prohibido (es lo que delata una web hecha por IA)

Vidrio esmerilado, degradados morados, botones arcoíris, emojis como iconos,
iconos de caricatura, sombras de colores, animaciones que rebotan, textos tipo
"Impulsa tu negocio al siguiente nivel", testimonios o números inventados.

## Fotos

Mandan ellas. Formato 4:3, esquinas rectas, sin filtro ni marco de color.
Mientras no haya fotos reales, el hueco se ve como hueco marcado — nunca una
foto de banco de imágenes.

## Movimiento

Solo `opacity` y `transform`, 150-200 ms, salida suave. Respeta
`prefers-reduced-motion`. Nada se mueve al hacer scroll.
