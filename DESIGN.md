# Dirección visual — MULTIAIKI

Decidido antes de construir. Si algo nuevo no cumple esto, no entra.

## Qué debe transmitir

Una tienda de materiales **de verdad**, con estante lleno y gente que sabe cortar.
No una startup, no una tienda online genérica. El cliente (tapicero, taller,
mueblero) decide por tres cosas: **qué material hay, a qué precio y si lo cortan
hoy**. Todo el diseño empuja a eso y al WhatsApp.

## Color — los corporativos, sacados del logo

Los tres salen del logo de MULTIAIKI, muestreados pixel por pixel:
**MULTI #283030**, **AIKI #b85038**, fondo #fffff8. El "negro" del logo no es
negro puro: tiene un punto de verde. El "rojo" es un ladrillo terracota.
Se usan tal cual.

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo | `#ffffff` | `#101313` |
| Superficie / tarjeta | `#ffffff` | `#191d1d` |
| Sección alterna | `#f6f5f2` | `#161a1a` |
| Franja fuerte | `#283030` | `#0a0c0c` |
| Tinta | `#283030` | `#f1f0ec` |
| Tinta suave | `#5c6462` | `#a3a8a6` |
| Borde | `#e1e0db` | `#2c3130` |
| Acento (ladrillo) | `#b85038` | `#d9714f` |

Contrastes medidos: texto sobre fondo 13.5:1, blanco sobre el ladrillo 4.95:1,
gris suave 6.1:1. En modo oscuro el ladrillo se aclara a #d9714f (5.7:1), porque
el del logo sobre negro no se lee.

Reparto 60-30-10: 60 blanco, 30 el oscuro del logo y fotos, 10 ladrillo. El
acento va en el botón principal, las etiquetas chicas y el AIKI de la marca.
Nada más: un color que está en todos lados deja de llamar la atención.

**El botón de WhatsApp va en el ladrillo, no en verde.** La paleta manda; el
icono y la palabra ya dicen de qué se trata.

## El logo

Va en archivo, no dibujado con tipografía:

- `logo-multiaiki.png` (556×86, 4,7 KB) para fondo claro.
- `logo-multiaiki-claro.png` para fondo oscuro: el #283030 ahí no se vería.

Salieron de la imagen que mandó el usuario, quitándole el fondo crema pixel por
pixel y recortando al borde de la tinta. **Si algún día aparece el original en
SVG, reemplazarlos**: estos son del tamaño justo para la web, no para imprimir.

## Tipografía

- Títulos: **Archivo** 700 — grotesca ancha y firme, de la misma familia visual
  que el logo.
- La marca va en **Archivo 900** con `letter-spacing: -0.035em`: gorditas y bien
  juntas, como en el logo. Ese peso es solo para la marca.
- Texto: **Inter** 400/500/600.
- Se escribe `MULTI` en #283030 y `AIKI` en #b85038, sin itálica.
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
