# Video del banner — MULTIAIKI

Guía para generar el video de fondo del banner con una herramienta de video
por IA (Sora, Veo, Kling, Runway, la que uses).

> El concepto, las escenas y las restricciones son los que escribiste tú.
> Lo que agrego acá son **las reglas que impone nuestro banner** y el prompt
> partido en pedazos, porque ninguna herramienta hace 18 segundos de una vez.

---

## 1. Lo que el banner le exige al video

Esto no es gusto mío: sale del código de la web. Si el video no lo cumple,
se va a ver mal por más bonito que salga.

**a) El lado izquierdo tiene que estar vacío y oscuro.**
Ahí van el título "Espumas, telas y cueros" y los dos botones, encima de un
velo negro. Lo que pongas en el tercio izquierdo no se va a ver. **Lo bonito
va a la derecha.**

**b) En el celular se recorta muchísimo.**
El banner en una computadora es una tira ancha; en un celular es casi un
cuadrado. El video se recorta solo, quedándose con una **franja vertical del
centro-derecha** (el 68% del ancho). Si el material está en una esquina, en el
celular desaparece. **El material tiene que estar en el centro-derecha y
llenar el alto.**

**c) Va mudo.**
El navegador no deja que un video arranque con sonido. Nuestro video es mudo
a propósito. No pierdas tiempo ni peso en audio: se borra.

**d) Tiene que cerrar donde empieza.**
Se repite en bucle sin parar. Si el último cuadro no se parece al primero, se
ve un salto cada 18 segundos. Por eso la escena 6 vuelve a la textura de la 1.

**e) Menos de 5 MB.**
GitHub Pages manda el archivo completo cada vez que alguien entra. Un video de
40 MB hace que la página tarde en abrir con datos del celular y la gente se va
antes de ver nada. Genéralo en 4K y después se comprime (paso 4).

---

## 2. Los seis pedidos, uno por uno

Las herramientas de video hacen clips de 5 a 10 segundos. Son **seis clips
que después se pegan**, no un pedido de 18 segundos.

Van en inglés: todas estas herramientas entienden español, pero obedecen
bastante mejor en inglés. Copia y pega tal cual, uno por vez.

### Clip 1 — La textura de la tela (3 s)

```
Extreme macro shot of premium upholstery fabric, slow lateral camera
drift across the weave. Visible thread structure, subtle relief, fine
fibers catching the light. Professional studio lighting from the right,
soft falloff into deep shadow on the left third of the frame. Shallow
depth of field, cinematic commercial photography, hyperrealistic, warm
neutral tones with a deep red accent. 21:9, no text, no logos.
```

### Clip 2 — Los rollos de cuero sintético (3 s)

```
Slow dolly move past a row of synthetic leather rolls standing upright,
different colors, neatly arranged. Elegant directional studio lighting,
strong depth of field falloff so the far rolls blur. The subject sits in
the right two thirds of the frame; the left third falls into darkness.
Cinematic commercial product photography, hyperrealistic materials, red,
black and off-white palette. 21:9, no text, no logos.
```

### Clip 3 — La espuma (3 s)

```
Macro shot of upholstery foam, camera slowly pushing in. Open cell
structure clearly visible, several thicknesses stacked, clean cut edges.
Soft top light raking across the surface to reveal density and texture.
Shallow depth of field, hyperrealistic, neutral grey and off-white tones.
Subject placed right of center, left third in shadow. 21:9, no text,
no logos.
```

### Clip 4 — El asiento de auto (3 s)

```
Close-up tracking shot along a car seat upholstered in synthetic leather.
Camera glides slowly over the stitching line, showing seam detail, grain
and perforation. Warm interior light from the right, dark cabin falling
away to the left. Shallow depth of field, cinematic automotive commercial
look, hyperrealistic, black leather with red stitching. 21:9, no text,
no logos, no people.
```

### Clip 5 — El mueble (3 s)

```
Slow orbit around a corner of a modern upholstered sofa, fabric texture
in sharp focus. Clean contemporary interior, softly blurred background.
Natural window light from the right, the left side of the frame falling
into shadow. Shallow depth of field, cinematic interior commercial
photography, hyperrealistic textile, warm neutral palette. 21:9, no text,
no logos, no people.
```

### Clip 6 — El cierre, que vuelve al principio (3 s)

```
Overhead composition of upholstery materials laid out together: folded
fabric, a roll of synthetic leather, a block of foam. Camera drifts
slowly to the left and settles, ending on a close framing of the fabric
weave. The left half of the frame is empty dark surface. Professional
studio lighting, shallow depth of field, cinematic commercial still life,
hyperrealistic, red, black and off-white. 21:9, no text, no logos.
```

> El final de este clip tiene que parecerse al principio del clip 1 (la
> textura de la tela). Así el bucle no se nota.

---

## 3. Lo que NO quieres (pégalo en "negative prompt")

Si la herramienta tiene casilla de *negative prompt*, va esto:

```
text, letters, watermark, logo, brand names, subtitles, captions, people,
faces, hands, talking, generic factory footage, assembly line, warped or
melting fabric, plastic-looking artificial texture, oversaturated colors,
heavy glow, lens flares, fast cuts, spinning transitions, decorative
particles, clutter
```

---

## 4. Juntar los seis clips y dejarlos en menos de 5 MB

Guarda los seis clips en una carpeta como `clip1.mp4` … `clip6.mp4` y manda
estos dos comandos desde esa carpeta.

Primero, la lista:

```powershell
1..6 | ForEach-Object { "file 'clip$_.mp4'" } | Out-File -Encoding ascii lista.txt
```

Después, juntar y comprimir de una sola vez:

```powershell
ffmpeg -f concat -safe 0 -i lista.txt -vf "scale=1920:-2" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -an -movflags +faststart portada.mp4
```

Eso deja un `portada.mp4` sin audio, listo para la web. Mira cuánto pesó:

```powershell
"{0:N1} MB" -f ((Get-Item portada.mp4).Length / 1MB)
```

Si pasó de 5 MB, sube el `-crf 28` a `-crf 32` (se comprime más) o baja el
`scale=1920` a `scale=1600`. Como es un video borroso de texturas, casi no se
nota.

Si el comando se queja de que los clips "no coinciden" (pasa cuando salieron
de herramientas distintas, con tamaños o cuadros por segundo diferentes), hay
que emparejarlos primero. Ahí mejor mándamelos.

**Lo más fácil: mándame los seis clips y yo los junto, los comprimo y los
dejo instalados.**

---

## 5. Ponerlo en la web

Dos pasos, nada más:

1. Deja el archivo en `C:\MULTIATE-WEB\fotos\portada.mp4`
2. Abre `C:\MULTIATE-WEB\js\config.js` y en la línea `bannerVideo: "",`
   escribe adentro de las comillas: `fotos/portada.mp4`

Y sube los cambios como siempre. Si el archivo no está o el celular no lo deja
arrancar, el video se borra solo y queda tu foto: nunca va a quedar un cuadro
negro.

---

## 6. Un aviso, y una alternativa

**El aviso.** Tu pedido dice "NO inventar productos", y tienes razón en
pedirlo — pero una IA de video **siempre** inventa el material: esas telas y
esos cueros no existen, no los vendes, y nadie te los puede pedir.

Para un fondo de banner eso es aceptable: es ambiente, no catálogo. Donde sí
hay riesgo es en las escenas 4 y 5 (el auto y el mueble terminados): pueden
hacer creer que **tú haces el trabajo de tapicería**, cuando lo que vendes es
el material. Si te llegan clientes pidiendo que les tapices el carro, ya sabes
de dónde salieron. Se arregla fácil: deja esas dos escenas más cerradas (solo
la costura, solo la tela del sofá) y nunca el mueble o el auto completo.

**La alternativa.** Tienes 57 fotos reales de Pranna en 2000 px. Con eso puedo
armarte un video de material **de verdad** —movimientos lentos sobre tus
propias fotos, color por color— sin IA, sin inventar nada y sin pagar nada.
No va a tener la profundidad de campo de una producción, pero todo lo que se
ve es mercadería que sí tienes. Dime si lo quieres ver y lo armo.
