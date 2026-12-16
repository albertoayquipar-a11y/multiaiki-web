# MULTIAIKI — la web

Catálogo digital de la marca. **No tiene nada que ver con el POS**: no toca
`pos.db`, no toca ventas, no se instala en las cajas. Es una carpeta aparte con
archivos de texto.

**Sin instalaciones.** No hay `npm install`, no hay `node_modules`, no hay
compilación. Lo que ves en la carpeta es exactamente lo que se sube a internet.

---

## 1. Verla en esta computadora

Doble clic a **VER-LA-WEB.bat**, o desde la consola:

```bash
node servidor.js
```

Y abres `http://localhost:4600`. Para parar: `Ctrl+C`.

---

## 2. Los archivos

| Archivo | Qué es |
|---|---|
| `index.html` | **La página entera.** Todos los textos están aquí adentro. |
| `js/productos.js` | **El catálogo.** Pranna (real) y 12 materiales de demostración. Es el archivo que más vas a tocar. |
| `estilos.css` | Colores, tipografías y acomodo. |
| `js/config.js` | WhatsApp, dirección y los datos de la nube. |
| `js/web.js` | Enlaces, menú del celular, fotos que faltan y textos de la nube. |
| `js/catalogo.js` | Categorías, buscador, filtros y la ficha del producto. |
| `js/asesoria.js` | **Qué material le conviene al cliente.** La tabla de recomendaciones; se edita a mano. |
| `js/contacto.js` | La ventana de contacto y el formulario. |
| `panel.html` | El panel para cambiar textos y fotos sin tocar código. |
| `CONECTAR-NUBE.bat` | Pega los datos de Supabase, los prueba y los guarda. |
| `PROBAR-NUBE.bat` | Revisa que la nube esté bien. No cambia nada. |
| `DESIGN.md` | La guía visual. Quien cambie el diseño, que lea esto primero. |
| `PONER-FOTOS.bat` | **El botón de las fotos.** Abre la carpeta, acomoda lo que pongas y lo sube. |
| `js/colores.js` | **Se escribe solo.** Los colores que el botón encontró en `fotos/`. |
| `fotos/` | Las fotos. Lee `fotos/LEEME.txt`: ahí están los nombres exactos. |
| `logo-multiaiki*.png` | El logo, en dos versiones: la normal y la clara para fondo oscuro. |

---

## 3. Agregar o cambiar un producto

Todo está en `js/productos.js`. Copias un bloque, lo pegas abajo y cambias los
datos. Lo único obligatorio es `codigo`, `nombre` y `familia`
(`espumas`, `telas` o `cueros`).

El buscador busca **en todo**: nombre, código, familia, colores,
características, medidas y para qué sirve. Si un cliente escribe
"cuero para auto", encuentra el automotriz aunque esas tres palabras no estén
juntas en ningún lado.

Hay **dos listas** en ese archivo:

- `PRODUCTOS_REALES` — material de verdad, con fotos del rollo. Hoy: **Pranna**,
  con sus 12 colores.
- `PRODUCTOS_DEMO` — los 12 de relleno. **Hoy NO se muestran** en la web:
  arriba del archivo dice `window.MOSTRAR_DEMO = false;`. Se guardan como
  molde para cargar los productos de verdad (se copia un bloque a
  `PRODUCTOS_REALES` y se le ponen los datos reales). Con `true` vuelven a
  salir, con el aviso "datos de demostración" en su ficha.

Mientras una familia (espumas, telas) no tenga nada en `PRODUCTOS_REALES`,
la web no muestra una lista vacía: su tarjeta de categoría dice
"Pregúntanos qué hay" y abre el WhatsApp con la pregunta escrita, su filtro
no aparece, y al final del catálogo una tarjeta invita a preguntar por lo
que todavía no está en la web.

**Un producto con muchos colores** (como Pranna) no lleva los colores escritos
aquí: lleva `carpetaColores: "pranna"`. Los colores salen SOLOS de la carpeta
de fotos — cada archivo `pranna-<color>.webp` es un color.

Para agregar uno: deja la foto en `fotos/` con ese nombre y aprieta
**PONER-FOTOS.bat**. El botón le hace la versión chiquita, le mide el color
promedio, los ordena del más claro al más oscuro y escribe `js/colores.js`.
Ese archivo **se genera solo**, no se edita a mano. Para quitar un color,
borra su foto y vuelve a apretar el botón.

> No hay precios a propósito: cambian seguido y una web con precios viejos hace
> perder clientes.

El día que los productos salgan de la nube o de un Google Sheet, se cambia una
sola función: `traerProductos()`, al final de ese archivo. El resto de la página
no se entera.

---

## 4. La asesoría (qué material le conviene al cliente)

El que entra a la web casi nunca sabe qué es un chenille o una napa.
Sabe que va a tapizar los asientos de su auto. Por eso arriba del
catálogo hay una sección que le pregunta dos cosas y le responde.

Todo lo que dice sale de **`js/asesoria.js`**. Ese archivo SÍ se edita a
mano (a diferencia de `js/colores.js`, que se escribe solo).

Está escrito para que se entienda sin saber programar. Cada trabajo es
un bloque así:

```js
{
  id: "asientos",
  nombre: "Asientos",                       // lo que ve el cliente
  frase: "los asientos de mi auto",         // va en el mensaje de WhatsApp
  recomienda: [
    { familia: "cueros", porque: "Es lo que más se usa en asientos..." }
  ]
}
```

- **`familia`** solo puede ser `espumas`, `telas` o `cueros` (las de
  `js/productos.js`). Si se escribe otra cosa, ese renglón sale con el
  nombre crudo.
- **`porque`** es la explicación que lee el cliente. Es lo más
  importante del archivo: tiene que decir lo mismo que dirías tú en el
  mostrador.
- Para **agregar un trabajo nuevo** (carpas, colchones, lo que sea) se
  copia un bloque entero de `proyectos` y se cambia. No hay que tocar
  nada más.

El título y el texto de arriba de esa sección sí se cambian desde el
panel, como todo lo demás.

### Las fotos de los tres botones

Los botones "Mi auto", "Muebles" y "Otro trabajo" llevan foto arriba.
Mientras no estén, sale el rayado de siempre con el nombre que hay que
ponerle. Son estas tres, en la carpeta `fotos`:

| Archivo | Qué se ve |
|---|---|
| `asesoria-auto.webp` | un interior de auto tapizado: asiento y costura |
| `asesoria-muebles.webp` | un sofá o un juego de sala tapizado |
| `asesoria-otro.webp` | el mostrador o los rollos, algo que diga "pregúntanos" |

Se dejan en `fotos` y se aprieta **PONER-FOTOS.bat**, igual que las demás.
Salen apaisadas y recortadas, así que lo importante va al centro.

> Estas tres NO se cambian desde el panel: el panel solo ve las fotos que
> están escritas en `index.html`, y estos botones los arma `js/asesoria.js`
> al vuelo. Van por archivo. Para usar otro nombre, se cambia el renglón
> `foto:` de ese bloque en `js/asesoria.js`.

El botón de WhatsApp manda el trabajo ya escrito: *"Voy a tapizar los
asientos de mi auto y no sé qué material me conviene"*. Así sabes qué
quiere el cliente antes de contestarle.

---

## 5. El banner de arriba (foto y video)

La foto del banner cubre **todo** el ancho y el texto va encima, sobre un
velo oscuro que se encarga de que siempre se lea, venga la foto que venga.

- El archivo es `fotos/portada.webp`. Se puede cambiar desde el panel, o
  dejando otra foto con ese nombre y apretando **PONER-FOTOS.bat**.
- Que sea **apaisada y ancha** (2000 px de ancho o más). Una foto vertical
  se va a recortar por los costados.
- Lo importante que se vea, a la **derecha**: la izquierda la tapa el texto.

### Ponerle un video

En `js/config.js` hay un renglón:

```js
bannerVideo: "",
```

Pones ahí el archivo —por ejemplo `"fotos/portada.mp4"`— y ese video se
reproduce solo, **sin sonido** y en bucle, encima del banner. Vacío, el
banner se queda con la foto. El video no aparece de golpe: entra con un
fundido sobre la foto, así no se nota el cambio.

**La foto va primero.** El renglón de abajo dice cuántos segundos se queda
ella sola antes de que entre el video:

```js
bannerVideoEspera: 15,
```

Quince segundos es lo que está puesto. Súbelo o bájalo a gusto; con `0` el
video entra apenas puede. El archivo se empieza a bajar ocho segundos antes
de que le toque, para que arranque sin trabarse. Si la conexión del cliente
es lenta y no alcanza, la foto simplemente se queda más rato: nunca se ve un
video trabado.

> Por eso el video tiene que ser **liviano de verdad**. El que está puesto
> pesa 0.8 MB. Midiendo desde esta computadora, GitHub lo entrega a unos
> 100 KB por segundo: 0.8 MB son 8 segundos, pero 2.4 MB eran 26 y no
> llegaba nunca a tiempo.

**Ahora mismo hay uno puesto**: `fotos/portada.mp4`, 16 segundos, 0.8 MB.
Está armado con **tus propias fotos de Pranna** en acercamiento —camel,
vino tinto, rojo intenso, grafito, negro, verde esmeralda y marfil— con un
movimiento lento sobre el cuero y fundidos entre color y color. Cierra
exactamente donde empieza, así que el bucle no da ningún salto. Todo lo
que se ve es mercadería que sí tienes.

Para rehacerlo con otros colores, el comando está en
`PROMPT-VIDEO-BANNER.md`. Para quitarlo, deja `bannerVideo: ""`.

> El video son 0.8 MB que también se descargan en el celular. Si algún día
> te parece mucho para tus clientes con datos, se puede dejar solo en
> computadoras: es un renglón en `js/web.js`.

Tres reglas para que no te juegue en contra:

1. **Corto**: 6 a 12 segundos, en bucle. Nadie se queda mirando más.
2. **Liviano**: menos de 5 MB. Si pesa, la página tarda y el cliente se va
   antes de verla.
3. **Nunca con sonido.** Una página que suena sola espanta, y además los
   navegadores no la dejan arrancar.

Si el video no carga (datos, celular viejo, ahorro de batería), se quita
solo y queda la foto. Y a quien tenga activado "menos movimiento" en su
teléfono no se le muestra.

---

## 6. Los textos y las fotos (el panel)

Entras a `tudominio.com/panel.html` con tu correo y clave de Supabase. Cambias
lo que quieras y tocas **Guardar cambios**: la web pública lo muestra al
refrescar, sin volver a publicar nada.

El panel **lee el propio `index.html`** y toma todo lo que tenga `data-t` (un
texto) o `data-img` (una foto). Si agregas un párrafo nuevo con
`data-t="algo" data-etiqueta="Mi párrafo"`, aparece solo en el panel. No hay dos
listas que se puedan desincronizar.

Ojo: desde el primer **Guardar cambios**, manda la nube. Si después cambias un
texto en `index.html` no se va a ver, porque el de la nube lo pisa. Para volver
atrás, borra esa clave de la tabla `contenido` en Supabase.

### Qué hay y qué es por encargo

Arriba del todo, el panel tiene **"Qué hay en tienda"**: un interruptor por
color. Marcas los que HOY no tienes y en la web salen como **"Por encargo"**:
el cliente los sigue viendo, el botón le dice *Preguntar cuándo llega* y el
WhatsApp te llega diciendo qué color quiere y que sabe que no hay.

A propósito no dice "agotado": el que lee "agotado" se va, el que lee
"por encargo" escribe. Y los que sí hay no llevan ningún cartel — poner
"hay stock" en todo no dice nada y envejece mal.

Se guarda en la nube, así que se cambia desde el celular y al instante.

La **tira roja de aviso** (debajo de la portada) sirve para promociones: si la
dejas vacía en el panel, desaparece sola.

---

## 7. La web publicada

**Ya está en internet, gratis:**

> ### https://albertoayquipar-a11y.github.io/multiaiki-web/

La publica **GitHub Pages** desde la rama `main` del repositorio
`albertoayquipar-a11y/multiaiki-web`, que para esto tuvo que quedar **público**:
Pages gratis solo funciona con repositorios públicos. No hay nada que compilar,
lo que está en la carpeta es lo que se ve.

**Para actualizarla**, un `git push` y listo — en uno o dos minutos se ve sola:

```bash
git add -A
git commit -m "lo que cambiaste"
git push
```

Ojo: los textos y las fotos del **panel** no necesitan push. Esos salen de
Supabase y cambian al instante.

### Ponerle multiaiki.com

Cuando compres el dominio:

1. Crea un archivo llamado **`CNAME`** (sin extensión) en esta carpeta, con una
   sola línea adentro: `multiaiki.com`. Haz `git push`.
2. Donde compraste el dominio, en la zona DNS, pon:
   - cuatro registros **A** para `@` apuntando a `185.199.108.153`,
     `185.199.109.153`, `185.199.110.153` y `185.199.111.153`;
   - un **CNAME** para `www` apuntando a `albertoayquipar-a11y.github.io`.
3. En GitHub → Settings → Pages escribe el dominio y espera a que se pueda
   marcar **Enforce HTTPS** (tarda hasta una hora, es normal).

La dirección vieja sigue funcionando y redirige sola a la nueva.

---

## 8. La nube (Supabase) — ya está conectada

Proyecto `multiate-web`. En `js/config.js` está la URL y la clave
**publishable**, que es pública a propósito: lo que protege los datos son las
reglas de `supabase/esquema.sql` (cualquiera lee, solo con sesión se escribe).
La clave **secret** nunca va en estos archivos.

Para revisar que todo siga bien: **PROBAR-NUBE.bat**.

**Registros cerrados** (2026-11-29): *Allow new users to sign up* está apagado,
así que nadie puede crearse una cuenta por su cuenta y entrar al panel. Si algún
día necesitas sumar a alguien, créalo tú en Authentication → Users → Add user.

---

## 9. Lo que falta

- **Las fotos.** Es lo que más cambia el resultado. Doble clic a
  **PONER-FOTOS.bat** y el resto va solo. Detalle en `fotos/LEEME.txt`.
  Mientras falte una foto, el cliente ve un hueco liso con trama de tela,
  sin textos. **Para ver qué fotos faltan y con qué nombre van**, abre la
  web con `?revisar` al final:
  `https://albertoayquipar-a11y.github.io/multiaiki-web/?revisar`

### La vista previa al compartir el enlace

Cuando alguien pasa la web por WhatsApp o Facebook, sale
`fotos/compartir.jpg` (1200×630, la foto del banner con el logo). Está
hecha a mano y no la toca PONER-FOTOS.bat. El día que se use
multiaiki.com, hay que cambiar la dirección en las líneas `og:url` y
`og:image` de `index.html`: WhatsApp necesita la dirección completa.
- **Confirmar los datos de los 12 productos** (medidas y colores).
- **El horario** está puesto como suposición: Lun-Sáb 8:00 a. m. a 7:00 p. m.
  Por eso NO está en la ficha para Google (el bloque `application/ld+json`
  de `index.html`). Cuando esté confirmado, se agrega ahí
  `"openingHours": "Mo-Sa 08:00-19:00"` con el horario real.
- **La ficha para Google** repite la dirección y el teléfono. Si cambian
  desde el panel, hay que cambiarlos también en ese bloque de `index.html`.
- Para que la tienda salga en **Google Maps** con fotos, horario y reseñas,
  lo que de verdad sirve es crear el **Perfil de Empresa de Google**
  (business.google.com) y poner ahí el enlace de esta web.
- **El formulario de datos** hoy abre WhatsApp con los datos ya escritos, porque
  no hay servidor que los reciba. No dice "guardado" cuando no guardó nada.
  Cuando haya base de datos o Google Sheets, se agrega en `js/contacto.js`.
