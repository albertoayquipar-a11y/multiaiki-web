# ============================================================
#  MULTIAIKI — acomodar y publicar las fotos de la web
#
#  Agarra lo que haya en la carpeta "fotos", lo endereza, lo
#  achica para que la web cargue rápido y lo sube a internet.
#
#  Hace dos cosas:
#    1. Las fotos sueltas de la web (portada, tienda, categorías
#       y las de cada producto).
#    2. Los MUESTRARIOS de color. Cualquier archivo que se llame
#       "pranna-<color>.webp" se vuelve un color de Pranna, solo.
#       No hay que tocar código: se deja la foto y listo.
#
#  No se usa a mano: se abre con el botón PONER-FOTOS.bat
# ============================================================

param(
  [switch]$SoloRevisar,   # mira y reporta, no toca ni publica
  [switch]$Publicar       # publica sin preguntar
)

$ErrorActionPreference = "Stop"
chcp 65001 > $null
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$raiz    = Split-Path -Parent $MyInvocation.MyCommand.Path
$carpeta = Join-Path $raiz "fotos"
$guarda  = Join-Path $carpeta "originales"

$ANCHO_MAX  = 1600      # px — más que esto no se nota en pantalla
$ANCHO_MINI = 400       # px — el botoncito del muestrario
$PESO_MAX   = 500KB     # arriba de esto la web empieza a arrastrarse
$CALIDAD    = 82

# Las fotos sueltas que la web espera, en el orden en que importan.
$esperadas = @(
  @{ n = "portada";          q = "LA PORTADA"; d = "el estante lleno o los rollos parados" },
  @{ n = "tienda";           q = "LA PORTADA"; d = "la tienda por dentro" },
  @{ n = "espumas";          q = "CATEGORIAS"; d = "planchas de espuma apiladas" },
  @{ n = "telas";            q = "CATEGORIAS"; d = "rollos de tela parados" },
  @{ n = "cueros";           q = "CATEGORIAS"; d = "rollos de cuerina / napa" },
  @{ n = "espuma-d18";       q = "PRODUCTOS";  d = "Espuma D-18" },
  @{ n = "espuma-d25";       q = "PRODUCTOS";  d = "Espuma D-25" },
  @{ n = "espuma-retazos";   q = "PRODUCTOS";  d = "Retazos de espuma" },
  @{ n = "espuma-laminada";  q = "PRODUCTOS";  d = "Espuma laminada" },
  @{ n = "tela-chenille";    q = "PRODUCTOS";  d = "Chenille" },
  @{ n = "tela-gamuza";      q = "PRODUCTOS";  d = "Gamuza" },
  @{ n = "tela-lino";        q = "PRODUCTOS";  d = "Lino" },
  @{ n = "tela-microfibra";  q = "PRODUCTOS";  d = "Microfibra" },
  @{ n = "cuero-vinilook";   q = "PRODUCTOS";  d = "Vinilook" },
  @{ n = "cuero-napa";       q = "PRODUCTOS";  d = "Napa" },
  @{ n = "cuero-automotriz"; q = "PRODUCTOS";  d = "Cuero automotriz" },
  @{ n = "cuero-texturado";  q = "PRODUCTOS";  d = "Cuero texturado" }
)

$EXT = @(".jpg", ".jpeg", ".png", ".bmp", ".webp")

Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase

function Escribir($texto, $color) {
  if ($color) { Write-Host $texto -ForegroundColor $color } else { Write-Host $texto }
}

if (-not (Test-Path -LiteralPath $carpeta)) { New-Item -ItemType Directory -Path $carpeta | Out-Null }

# Se lista la carpeta una sola vez. Importa leer el nombre REAL del archivo:
# si uno pregunta por "telas.jpg", Windows contesta igual aunque en el disco
# diga "TELAS.JPG" — y en internet esas dos no son la misma.
$enLaCarpeta = @(Get-ChildItem -LiteralPath $carpeta -File)

function Buscar-Foto($nombre) {
  foreach ($e in $EXT) {
    foreach ($a in $enLaCarpeta) {
      if ($a.Name -eq ($nombre + $e)) { return $a }
    }
  }
  return $null
}

# Endereza (según lo que grabó el celular), achica y guarda como .jpg liviano.
function Acomodar($archivo, $destino) {
  $img = [System.Drawing.Image]::FromFile($archivo.FullName)
  try {
    # 274 = orientación EXIF. Si no la respetamos, las fotos del celular
    # salen de costado o de cabeza.
    if ($img.PropertyIdList -contains 274) {
      $o = $img.GetPropertyItem(274).Value[0]
      if ($o -eq 3) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
      if ($o -eq 6) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
      if ($o -eq 8) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
    }

    # Se achica por el lado más largo, así una foto parada no queda gigante.
    $w = $img.Width
    $h = $img.Height
    $largo = [math]::Max($w, $h)
    if ($largo -gt $ANCHO_MAX) {
      $escala = $ANCHO_MAX / $largo
      $w = [int]([math]::Round($w * $escala))
      $h = [int]([math]::Round($h * $escala))
    }

    $lienzo = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($lienzo)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode   = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.DrawImage($img, 0, 0, $w, $h)
    $g.Dispose()

    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
             Where-Object { $_.MimeType -eq "image/jpeg" }
    $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
                     [System.Drawing.Imaging.Encoder]::Quality, [int64]$CALIDAD)

    $temporal = "$destino.nuevo"
    $lienzo.Save($temporal, $codec, $ep)
    $lienzo.Dispose()
    $ep.Dispose()
    return @{ ok = $true; temporal = $temporal; ancho = $w; alto = $h }
  }
  finally { $img.Dispose() }
}

# Hace el botoncito del muestrario y saca el color promedio.
# Usa el decodificador de Windows, que sí entiende .webp.
function Hacer-Mini($archivo, $destinoMini) {
  $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create(
            (New-Object System.Uri($archivo.FullName)), 'None', 'OnLoad')
  $fr = $dec.Frames[0]

  $e = $ANCHO_MINI / $fr.PixelWidth
  if ($e -gt 1) { $e = 1 }
  $tr = New-Object System.Windows.Media.ScaleTransform $e, $e
  $chico = New-Object System.Windows.Media.Imaging.TransformedBitmap $fr, $tr

  $enc = New-Object System.Windows.Media.Imaging.JpegBitmapEncoder
  $enc.QualityLevel = $CALIDAD
  $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($chico))
  $fs = [System.IO.File]::Create($destinoMini)
  $enc.Save($fs)
  $fs.Close()

  # 16x9 pixeles para el color promedio
  $sx = 16 / $fr.PixelWidth
  $sy = 9  / $fr.PixelHeight
  $tr2 = New-Object System.Windows.Media.ScaleTransform $sx, $sy
  $tiny = New-Object System.Windows.Media.Imaging.TransformedBitmap $fr, $tr2
  $conv = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap $tiny, ([System.Windows.Media.PixelFormats]::Bgra32), $null, 0
  $stride = $conv.PixelWidth * 4
  $px = New-Object byte[] ($stride * $conv.PixelHeight)
  $conv.CopyPixels($px, $stride, 0)
  $r = 0; $g = 0; $b = 0
  for ($i = 0; $i -lt $px.Length; $i += 4) { $b += $px[$i]; $g += $px[$i+1]; $r += $px[$i+2] }
  $n = $px.Length / 4
  $rr = [int]($r/$n); $gg = [int]($g/$n); $bb = [int]($b/$n)

  return @{
    tono = "#" + ("{0:x2}" -f $rr) + ("{0:x2}" -f $gg) + ("{0:x2}" -f $bb)
    luz  = 0.2126*$rr + 0.7152*$gg + 0.0722*$bb
  }
}

# Deja el nombre como lo necesita internet: minúsculas, sin tildes,
# sin espacios. "Pranna Celeste.WEBP" -> "pranna-celeste.webp"
function LimpiarNombre($nombre) {
  $ext  = [System.IO.Path]::GetExtension($nombre).ToLower()
  $base = [System.IO.Path]::GetFileNameWithoutExtension($nombre)

  # separar las tildes de su letra y botarlas (á -> a, ñ -> n)
  $base = $base.Normalize([System.Text.NormalizationForm]::FormD)
  $sb = New-Object System.Text.StringBuilder
  foreach ($ch in $base.ToCharArray()) {
    $cat = [System.Globalization.CharUnicodeInfo]::GetUnicodeCategory($ch)
    if ($cat -ne [System.Globalization.UnicodeCategory]::NonSpacingMark) {
      [void]$sb.Append($ch)
    }
  }

  $base = $sb.ToString().ToLower()
  $base = $base -replace '[^a-z0-9]+', '-'
  $base = $base -replace '^-+|-+$', ''
  return $base + $ext
}

# El NOMBRE DE ARCHIVO va sin tildes ni ñ, porque internet se atora con
# ellas. Pero el nombre que LEE EL CLIENTE sí las lleva: nadie vende un
# cuero "Champana". Esta tabla se las devuelve.
# Si falta alguna palabra, se agrega aquí y listo.
$TILDES = @{
  'champana'  = 'champaña';  'nacar'     = 'nácar'
  'marron'    = 'marrón';    'petroleo'  = 'petróleo'
  'zafran'    = 'zafrán';    'azafran'   = 'azafrán'
  'cafe'      = 'café';      'limon'     = 'limón'
  'salmon'    = 'salmón';    'carmin'    = 'carmín'
  'jazmin'    = 'jazmín';    'ambar'     = 'ámbar'
  'purpura'   = 'púrpura';   'anis'      = 'anís'
  'rubi'      = 'rubí';      'bambu'     = 'bambú'
  'indigo'    = 'índigo';    'melon'     = 'melón'
  'verdin'    = 'verdín';    'turqui'    = 'turquí'
  'orquidea'  = 'orquídea';  'almibar'   = 'almíbar'
  'pistache'  = 'pistacho';  'borgona'   = 'borgoña'
  'castano'   = 'castaño';   'otono'     = 'otoño'
  'cana'      = 'caña';      'vicuna'    = 'vicuña'
}

function Bonito($texto) {
  $t = $texto -replace '-', ' '
  if ($t.Length -eq 0) { return $t }

  # palabra por palabra, por si el nombre tiene dos ("verde limon")
  $palabras = $t.Split(' ')
  for ($i = 0; $i -lt $palabras.Count; $i++) {
    $p = $palabras[$i].ToLower()
    if ($TILDES.ContainsKey($p)) { $palabras[$i] = $TILDES[$p] }
  }
  $t = ($palabras -join ' ')

  return $t.Substring(0,1).ToUpper() + $t.Substring(1)
}

Escribir ""
Escribir "  ================================================" "Cyan"
Escribir "   FOTOS DE LA WEB MULTIAIKI" "Cyan"
Escribir "  ================================================" "Cyan"
Escribir ""
Escribir "  Carpeta: $carpeta"

# =============================================================
#  PARTE 1 — las fotos sueltas
# =============================================================

$listas   = @()
$faltan   = @()
$tocadas  = @()
$avisos   = @()
$grupo    = ""

# --- Antes que nada: arreglar los nombres ---
# Nadie tiene por qué saber que en internet "Pranna Celeste.webp" y
# "pranna-celeste.webp" no son lo mismo. Aquí se arregla solo.
$renombradas = @()
foreach ($a in @(Get-ChildItem -LiteralPath $carpeta -File)) {
  if ($EXT -notcontains $a.Extension.ToLower()) { continue }

  $limpio = LimpiarNombre $a.Name
  if ($limpio -ceq $a.Name) { continue }

  $yaHay = @(Get-ChildItem -LiteralPath $carpeta -File |
             Where-Object { $_.Name -eq $limpio -and $_.FullName -ne $a.FullName })
  if ($yaHay.Count -gt 0) {
    $avisos += "No pude renombrar '$($a.Name)' a '$limpio' porque ese ya existe. Borra el que no sirva."
    continue
  }

  # en dos pasos, porque Windows no distingue mayúsculas de minúsculas
  $paso = Join-Path $carpeta ($limpio + ".renombrando")
  Rename-Item -LiteralPath $a.FullName -NewName ($limpio + ".renombrando")
  Rename-Item -LiteralPath $paso -NewName $limpio
  $renombradas += "$($a.Name)  ->  $limpio"
}

if ($renombradas.Count -gt 0) {
  Escribir ""
  Escribir "  --- NOMBRES ARREGLADOS ---" "DarkGray"
  foreach ($r in $renombradas) { Escribir "  $r" "Green" }
  $enLaCarpeta = @(Get-ChildItem -LiteralPath $carpeta -File)
}

foreach ($f in $esperadas) {
  if ($f.q -ne $grupo) {
    $grupo = $f.q
    Escribir ""
    Escribir "  --- $grupo ---" "DarkGray"
  }

  $archivo = Buscar-Foto $f.n

  if ($null -eq $archivo) {
    $faltan += $f
    Escribir ("  [ ]  {0,-20} falta  ({1})" -f $f.n, $f.d) "Yellow"
    continue
  }

  $repetidas = @()
  foreach ($e in $EXT) {
    foreach ($a in $enLaCarpeta) {
      if ($a.Name -eq ($f.n + $e)) { $repetidas += $a.Name }
    }
  }
  if ($repetidas.Count -gt 1) {
    $avisos += "Hay más de una '$($f.n)': $($repetidas -join ', '). La web usa $($archivo.Name); borra las otras."
  }

  $destino = Join-Path $carpeta ($f.n + ".jpg")

  if ($SoloRevisar) {
    $listas += $f
    Escribir ("  [x]  {0,-20} {1}" -f $f.n, $archivo.Name) "Green"
    continue
  }

  $medidas = $null
  try {
    $probe = [System.Drawing.Image]::FromFile($archivo.FullName)
    $medidas = @{ w = $probe.Width; h = $probe.Height }
    $probe.Dispose()
  } catch {
    $avisos += "No pude abrir '$($archivo.Name)' para achicarla. La web la va a mostrar igual."
    $listas += $f
    Escribir ("  [x]  {0,-20} {1}  (no la pude achicar)" -f $f.n, $archivo.Name) "Green"
    continue
  }

  $pesada  = $archivo.Length -gt $PESO_MAX
  $grandota= ([math]::Max($medidas.w, $medidas.h)) -gt $ANCHO_MAX
  $noEsJpg = $archivo.Extension.ToLower() -ne ".jpg"
  # "FOTO.JPG" en internet NO es lo mismo que "foto.jpg": hay que pasarla
  # a minúsculas o el servidor no la encuentra.
  $malEscrita = $archivo.Name -cne ($f.n + ".jpg")

  if (-not ($pesada -or $grandota -or $noEsJpg -or $malEscrita)) {
    $listas += $f
    Escribir ("  [x]  {0,-20} {1}  ({2}x{3}, {4} KB)" -f $f.n, $archivo.Name, $medidas.w, $medidas.h, [int]($archivo.Length/1KB)) "Green"
    continue
  }

  $r = Acomodar $archivo $destino
  if (-not (Test-Path -LiteralPath $guarda)) { New-Item -ItemType Directory -Path $guarda | Out-Null }
  Move-Item -LiteralPath $archivo.FullName -Destination (Join-Path $guarda $archivo.Name) -Force
  Move-Item -LiteralPath $r.temporal -Destination $destino -Force

  $nuevo = Get-Item -LiteralPath $destino
  $listas  += $f
  $tocadas += $f.n
  Escribir ("  [x]  {0,-20} acomodada: {1}x{2}, {3} KB (antes {4} KB)" -f `
            $f.n, $r.ancho, $r.alto, [int]($nuevo.Length/1KB), [int]($archivo.Length/1KB)) "Green"
}

# =============================================================
#  PARTE 2 — los muestrarios de color
# =============================================================

$jsProductos = Join-Path $raiz "js\productos.js"
$prefijos = @()
if (Test-Path -LiteralPath $jsProductos) {
  $txt = Get-Content -Raw -LiteralPath $jsProductos
  $prefijos = @([regex]::Matches($txt, 'carpetaColores:\s*"([a-z0-9\-]+)"') |
                ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
}

$nombresSueltos = $esperadas | ForEach-Object { $_.n }
$grupos = @{}
$huerfanas = @()

# Se vuelve a listar: la parte 1 pudo renombrar archivos.
$enLaCarpeta = @(Get-ChildItem -LiteralPath $carpeta -File |
                 Where-Object { $EXT -contains $_.Extension.ToLower() -and $_.BaseName -notlike "*-mini" })

foreach ($a in $enLaCarpeta) {
  $base = $a.BaseName.ToLower()
  if ($nombresSueltos -contains $base) { continue }

  $mio = $null
  foreach ($p in $prefijos) {
    if ($base.StartsWith("$p-")) { $mio = $p; break }
  }
  if ($null -eq $mio) { $huerfanas += $a.Name; continue }

  if (-not $grupos.ContainsKey($mio)) { $grupos[$mio] = @() }
  $grupos[$mio] += $a
}

$lineasJs = @()
$nuevosColores = @()

foreach ($p in ($grupos.Keys | Sort-Object)) {
  Escribir ""
  Escribir "  --- MUESTRARIO: $p ---" "DarkGray"

  $colores = @()
  foreach ($a in ($grupos[$p] | Sort-Object Name)) {
    $base = $a.BaseName.ToLower()
    $mini = Join-Path $carpeta "$base-mini.jpg"
    $hayQueHacerlo = (-not (Test-Path -LiteralPath $mini)) -or
                     ((Get-Item -LiteralPath $mini).LastWriteTime -lt $a.LastWriteTime)

    if ($SoloRevisar) { $hayQueHacerlo = $false }

    try {
      if ($hayQueHacerlo) {
        $info = Hacer-Mini $a $mini
        $nuevosColores += $base
      } else {
        $info = Hacer-Mini $a ($mini + ".tmp")   # solo para el tono
        Remove-Item -LiteralPath ($mini + ".tmp") -Force -ErrorAction SilentlyContinue
      }
    } catch {
      $avisos += "No pude leer '$($a.Name)': $($_.Exception.Message)"
      continue
    }

    $nombre = Bonito ($base.Substring($p.Length + 1))
    $colores += [pscustomobject]@{
      id     = $base.Substring($p.Length + 1)
      nombre = $nombre
      tono   = $info.tono
      luz    = $info.luz
      foto   = "fotos/$($a.Name)"
      mini   = "fotos/$base-mini.jpg"
    }

    $marca = if ($hayQueHacerlo) { "nuevo" } else { "ya estaba" }
    Escribir ("  [x]  {0,-18} {1}  ({2})" -f $nombre, $info.tono, $marca) "Green"
  }

  if ($colores.Count -eq 0) { continue }

  # Del más claro al más oscuro: queda ordenado sin que nadie lo ordene.
  $colores = $colores | Sort-Object -Property luz -Descending

  $items = $colores | ForEach-Object {
    '    { id: "' + $_.id + '", nombre: "' + $_.nombre + '", tono: "' + $_.tono +
    '", foto: "' + $_.foto + '", mini: "' + $_.mini + '" }'
  }
  $lineasJs += '  "' + $p + '": [' + "`r`n" + ($items -join ",`r`n") + "`r`n  ]"
}

if (-not $SoloRevisar) {
  $js = @"
/* ===========================================================
   MULTIAIKI — los colores que hay en la carpeta de fotos

   ¡ESTE ARCHIVO SE ESCRIBE SOLO! Lo genera PONER-FOTOS.bat
   mirando la carpeta "fotos". No lo edites a mano: en la
   próxima corrida se pierde lo que escribas.

   ¿Quieres un color nuevo? Deja la foto en fotos\ con el
   nombre "<producto>-<color>.webp" y aprieta el botón.
   =========================================================== */

window.COLORES_ENCONTRADOS = {
$($lineasJs -join ",`r`n")
};
"@
  [System.IO.File]::WriteAllText((Join-Path $raiz "js\colores.js"), $js,
                                 (New-Object System.Text.UTF8Encoding($false)))
}

# =============================================================
#  Resumen
# =============================================================

Escribir ""
Escribir "  ------------------------------------------------"
Escribir ("   Fotos sueltas: {0} de {1}" -f $listas.Count, $esperadas.Count) "Cyan"
foreach ($p in ($grupos.Keys | Sort-Object)) {
  Escribir ("   Muestrario {0}: {1} colores" -f $p, $grupos[$p].Count) "Cyan"
}
if ($tocadas.Count -gt 0) {
  Escribir ("   Acomodadas ahora: {0}" -f ($tocadas -join ", "))
  Escribir "   Los originales quedaron en fotos\originales\"
}
if ($nuevosColores.Count -gt 0) {
  Escribir ("   Colores nuevos: {0}" -f ($nuevosColores -join ", ")) "Green"
}
if ($faltan.Count -gt 0) {
  Escribir ("   Faltan {0} fotos sueltas:" -f $faltan.Count) "Yellow"
  foreach ($f in $faltan) { Escribir ("     - {0}.jpg   {1}" -f $f.n, $f.d) "Yellow" }
}
if ($huerfanas.Count -gt 0) {
  Escribir ""
  Escribir "   No sé de qué producto son estas fotos:" "Magenta"
  foreach ($h in $huerfanas) { Escribir "     - $h" "Magenta" }
  Escribir "   Para que entren a un muestrario, el nombre tiene que empezar" "Magenta"
  Escribir "   con el prefijo del producto. Hoy existen: $($prefijos -join ', ')" "Magenta"
}
foreach ($a in $avisos) { Escribir "   OJO: $a" "Magenta" }
Escribir "  ------------------------------------------------"
Escribir ""

if ($SoloRevisar) { exit 0 }

if ($listas.Count -eq 0 -and $grupos.Count -eq 0) {
  Escribir "  Todavía no hay ninguna foto en la carpeta." "Yellow"
  Escribir "  Copia tus fotos ahí con los nombres de arriba y vuelve a correr esto."
  Escribir ""
  exit 0
}

# ---------- Publicar ----------
$subir = $Publicar
if (-not $subir) {
  Escribir "  ¿Subo las fotos a la web ahora?  (S / N)" "White"
  $resp = Read-Host "  "
  $subir = ($resp -match '^[sSyY]')
}

if (-not $subir) {
  Escribir ""
  Escribir "  Ya están acomodadas, pero NO subidas. Cuando quieras, vuelve a"
  Escribir "  correr este botón y responde S."
  Escribir ""
  exit 0
}

Escribir ""
Escribir "  Subiendo..." "Cyan"
Push-Location $raiz
try {
  git add fotos js/colores.js
  $hay = git diff --cached --name-only
  if ([string]::IsNullOrWhiteSpace($hay)) {
    Escribir "  No hay fotos nuevas que subir: la web ya tiene estas." "Yellow"
  } else {
    git -c user.name="Alberto Ayquipar" -c user.email="albertoayquipar@gmail.com" commit -q -m "Fotos de la web"
    git push -q origin main
    Escribir ""
    Escribir "  LISTO. En uno o dos minutos se ven en:" "Green"
    Escribir "  https://albertoayquipar-a11y.github.io/multiaiki-web/" "Green"
    Escribir ""
    Escribir "  Si entras y lo ves igual que antes, el navegador te guardó la"
    Escribir "  pagina vieja: recarga con Ctrl+F5 y ya."
  }
}
catch {
  Escribir ""
  Escribir "  No se pudo subir: $($_.Exception.Message)" "Red"
  Escribir "  Las fotos están guardadas igual; se puede reintentar."
}
finally { Pop-Location }

Escribir ""
