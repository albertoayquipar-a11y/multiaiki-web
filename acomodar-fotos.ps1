# ============================================================
#  MULTIAIKI — acomodar y publicar las fotos de la web
#
#  Agarra lo que haya en la carpeta "fotos", lo endereza, lo
#  achica para que la web cargue rápido y lo sube a internet.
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

$ANCHO_MAX = 1600       # px — más que esto no se nota en pantalla
$PESO_MAX  = 500KB      # arriba de esto la web empieza a arrastrarse
$CALIDAD   = 82

# Las fotos que la web espera, en el orden en que importan.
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

function Escribir($texto, $color) {
  if ($color) { Write-Host $texto -ForegroundColor $color } else { Write-Host $texto }
}

# Se lista la carpeta una sola vez. Importa leer el nombre REAL del archivo:
# si uno pregunta por "telas.jpg", Windows contesta igual aunque en el disco
# diga "TELAS.JPG" — y en internet esas dos no son la misma.
$enLaCarpeta = @()
if (Test-Path -LiteralPath $carpeta) {
  $enLaCarpeta = @(Get-ChildItem -LiteralPath $carpeta -File)
}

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

Escribir ""
Escribir "  ================================================" "Cyan"
Escribir "   FOTOS DE LA WEB MULTIAIKI" "Cyan"
Escribir "  ================================================" "Cyan"
Escribir ""
Escribir "  Carpeta: $carpeta"
Escribir ""

if (-not (Test-Path -LiteralPath $carpeta)) { New-Item -ItemType Directory -Path $carpeta | Out-Null }

$listas   = @()
$faltan   = @()
$tocadas  = @()
$avisos   = @()
$grupo    = ""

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

  # ¿Hay dos con el mismo nombre y distinta extensión?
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

  # ¿Hace falta acomodarla? (pesada, grandota, o no es .jpg)
  $medidas = $null
  try {
    $probe = [System.Drawing.Image]::FromFile($archivo.FullName)
    $medidas = @{ w = $probe.Width; h = $probe.Height }
    $probe.Dispose()
  } catch {
    $avisos += "No pude abrir '$($archivo.Name)'. ¿Está dañada o es un formato raro (webp)? La web la va a mostrar igual, pero sin achicar."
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

  # El original se guarda, nunca se pierde.
  Move-Item -LiteralPath $archivo.FullName -Destination (Join-Path $guarda $archivo.Name) -Force
  Move-Item -LiteralPath $r.temporal -Destination $destino -Force

  $nuevo = Get-Item -LiteralPath $destino
  $listas  += $f
  $tocadas += $f.n
  Escribir ("  [x]  {0,-20} acomodada: {1}x{2}, {3} KB (antes {4} KB)" -f `
            $f.n, $r.ancho, $r.alto, [int]($nuevo.Length/1KB), [int]($archivo.Length/1KB)) "Green"
}

Escribir ""
Escribir "  ------------------------------------------------"
Escribir ("   Listas: {0} de {1}" -f $listas.Count, $esperadas.Count) "Cyan"
if ($tocadas.Count -gt 0) {
  Escribir ("   Acomodadas ahora: {0}" -f ($tocadas -join ", "))
  Escribir "   Los originales quedaron en fotos\originales\"
}
if ($faltan.Count -gt 0) {
  Escribir ("   Faltan {0}:" -f $faltan.Count) "Yellow"
  foreach ($f in $faltan) { Escribir ("     - {0}.jpg   {1}" -f $f.n, $f.d) "Yellow" }
}
foreach ($a in $avisos) { Escribir "   OJO: $a" "Magenta" }
Escribir "  ------------------------------------------------"
Escribir ""

if ($SoloRevisar) { exit 0 }

if ($listas.Count -eq 0) {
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
  git add fotos
  $hay = git diff --cached --name-only
  if ([string]::IsNullOrWhiteSpace($hay)) {
    Escribir "  No hay fotos nuevas que subir: la web ya tiene estas." "Yellow"
  } else {
    git -c user.name="Alberto Ayquipar" -c user.email="albertoayquipar@gmail.com" commit -q -m "Fotos de la web"
    git push -q origin main
    Escribir ""
    Escribir "  LISTO. En uno o dos minutos se ven en:" "Green"
    Escribir "  https://albertoayquipar-a11y.github.io/multiaiki-web/" "Green"
  }
}
catch {
  Escribir ""
  Escribir "  No se pudo subir: $($_.Exception.Message)" "Red"
  Escribir "  Las fotos están guardadas igual; se puede reintentar."
}
finally { Pop-Location }

Escribir ""
