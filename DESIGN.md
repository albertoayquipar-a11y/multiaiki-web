# Dirección visual — MULTIAIKI

Decidido antes de construir. Si algo nuevo no cumple esto, no entra.

## Qué debe transmitir

Una tienda de materiales **de verdad**, con estante lleno y gente que sabe cortar.
No una startup, no una tienda online genérica. El cliente (tapicero, taller,
mueblero) decide por tres cosas: **qué material hay, a qué precio y si lo cortan
hoy**. Todo el diseño empuja a eso y al WhatsApp.

## Color — los corporativos: rojo, negro y blanco

El rojo no se eligió a gusto: es el **#9c0000** del propio logo
(`src/logo.png` del POS), sacado pixel por pixel. Negro y blanco completan.

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo | `#ffffff` | `#0e0e0e` |
| Superficie / tarjeta | `#ffffff` | `#161616` |
| Sección alterna | `#f5f5f5` | `#141414` |
| Franja fuerte | `#111111` | `#000000` |
| Tinta | `#111111` | `#f2f2f2` |
| Tinta suave | `#5e5e5e` | `#a6a6a6` |
| Borde | `#e2e2e2` | `#2b2b2b` |
| Acento | `#9c0000` | `#e0453a` |

El `#9c0000` sobre negro no se lee: queda por debajo del contraste mínimo. Por
eso en modo oscuro el acento se aclara a `#e0453a`. Es el mismo rojo, no otro
color.

Reparto 60-30-10: 60 blanco, 30 negro y fotos, 10 rojo. El rojo se usa en el
botón principal, en las etiquetas chicas, en el "Multi" de la marca y en nada
más. Un rojo que está en todos lados deja de llamar la atención.

**El botón de WhatsApp va rojo, no verde.** La paleta corporativa manda; el
icono y la palabra ya dicen de qué se trata.

## Tipografía

- Títulos: **Archivo** 700 — grotesca ancha y firme, de la misma familia visual
  que el logo.
- Texto: **Inter** 400/500/600.
- La marca se escribe `MULTI` en negro y `AIKI` en rojo, sin itálica.
- Escala: 13 / 15 / 17 / 20 / 26 / 34 / 48 px. Línea de texto máx. 62 caracteres.
- Títulos con `letter-spacing: -0.02em`. Nada de MAYÚSCULAS salvo etiquetas
  pequeñas con `letter-spacing: .14em`.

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

## Accesibilidad (manda sobre el resto)

La web la van a usar tapiceros de 25 y de 65 años. Dos reglas duras:

- **Texto base 18 px**, no 16. Los textos secundarios no bajan de 15 px.
- **Todo lo que se toca mide 48 px de alto como mínimo** — botones, filtros,
  campos del buscador, tarjetas de contacto. Verificado: 37 de 37 cumplen.
- Foco visible de 3 px en rojo, con `Escape` para cerrar cualquier ventana.
- Las ventanas (ficha y contacto) se abren **dentro de la misma página**: nadie
  pierde dónde estaba.
