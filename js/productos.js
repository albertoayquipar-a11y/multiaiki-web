/* ===========================================================
   MULTIAIKI — los productos del catálogo

   Hay DOS listas:
     PRODUCTOS_REALES  — material de verdad, con fotos del rollo.
     PRODUCTOS_DEMO    — relleno mientras llegan los datos buenos.
                         Sale con un aviso de "datos de demostración"
                         en su ficha. Se borra cuando ya no haga falta.

   Ninguno lleva precio a propósito: los precios cambian y una web
   con precios viejos hace perder clientes.

   Esta lista vive aparte del resto del código justamente para que
   mañana salga de otro lado sin tocar la página: ver traerProductos()
   al final del archivo.

   Cada producto:
     codigo        el que uses en tienda (sirve para buscar)
     nombre
     familia       espumas | telas | cueros
     descripcion   una o dos líneas, en criollo
     caracteristicas  lista corta
     colores       o bien nombres sueltos:  ["Negro", "Blanco"]
                   o bien colores CON FOTO, y entonces la ficha
                   arma el muestrario para tocar y cambiar:
                     { nombre, tono, foto, mini }
                   tono = el color promedio, se ve mientras carga
                   mini = la misma foto chiquita, para el botoncito
     medidas       ancho, espesor, presentación...
     aplicaciones  para qué se usa (también se busca por aquí)
     foto          ruta dentro de fotos/  (si no existe, sale el hueco marcado)
     destacado     true para que salga primero
   =========================================================== */

window.FAMILIAS = [
  { id: "espumas", nombre: "Espumas",             descripcion: "Planchas y retazos para asientos, respaldares y cojines." },
  { id: "telas",   nombre: "Telas para tapicería", descripcion: "Telas para forrar y tapizar, por metro o en rollo completo." },
  { id: "cueros",  nombre: "Cueros sintéticos",    descripcion: "Cuerinas y napa para muebles y tapicería automotriz." }
];

window.PRODUCTOS_REALES = [
  {
    codigo: "PRANNA",
    nombre: "Pranna",
    familia: "cueros",
    descripcion: "Doce colores. Las fotos son del material real, tomadas de cerca: toca un color y lo ves en grande.",
    colores: [
      { nombre: "Blanco puro", tono: "#c7bfb9", foto: "fotos/pranna-blanco-puro.webp", mini: "fotos/pranna-blanco-puro-mini.jpg" },
      { nombre: "Blanco nieve", tono: "#aba1a4", foto: "fotos/pranna-blanco-nieve.webp", mini: "fotos/pranna-blanco-nieve-mini.jpg" },
      { nombre: "Almendra", tono: "#aead99", foto: "fotos/pranna-almendra.webp", mini: "fotos/pranna-almendra-mini.jpg" },
      { nombre: "Alaska", tono: "#929aa3", foto: "fotos/pranna-alaska.webp", mini: "fotos/pranna-alaska-mini.jpg" },
      { nombre: "Beige", tono: "#9f7e62", foto: "fotos/pranna-beige.webp", mini: "fotos/pranna-beige-mini.jpg" },
      { nombre: "Camel", tono: "#5f3c19", foto: "fotos/pranna-camel.webp", mini: "fotos/pranna-camel-mini.jpg" },
      { nombre: "Caramelo", tono: "#664b32", foto: "fotos/pranna-caramelo.webp", mini: "fotos/pranna-caramelo-mini.jpg" },
      { nombre: "Capuchino", tono: "#4d3c2c", foto: "fotos/pranna-capuchino.webp", mini: "fotos/pranna-capuchino-mini.jpg" },
      { nombre: "Bronce", tono: "#432e25", foto: "fotos/pranna-bronce.webp", mini: "fotos/pranna-bronce-mini.jpg" },
      { nombre: "Azul rey", tono: "#042957", foto: "fotos/pranna-azul-rey.webp", mini: "fotos/pranna-azul-rey-mini.jpg" },
      { nombre: "Azul", tono: "#1d2b3c", foto: "fotos/pranna-azul.webp", mini: "fotos/pranna-azul-mini.jpg" },
      { nombre: "Azul oscuro", tono: "#1e262e", foto: "fotos/pranna-azul-oscuro.webp", mini: "fotos/pranna-azul-oscuro-mini.jpg" }
    ],
    foto: "fotos/pranna-camel.webp",
    destacado: true
  }
];

window.PRODUCTOS_DEMO = [
  {
    codigo: "ESP-D18",
    nombre: "Espuma D-18",
    familia: "espumas",
    descripcion: "La de uso general para asientos de sala y comedor. Densidad media, aguanta el día a día.",
    caracteristicas: ["Densidad 18", "Corte a medida", "Plancha entera o retazo"],
    colores: ["Celeste"],
    medidas: "Plancha de 2 m × 1,90 m · espesores de 1 a 4 pulgadas",
    aplicaciones: ["Asientos", "Respaldares", "Cojines"],
    foto: "fotos/espuma-d18.jpg",
    destacado: true
  },
  {
    codigo: "ESP-D25",
    nombre: "Espuma D-25",
    familia: "espumas",
    descripcion: "Más firme que la D-18. Para muebles que se usan mucho o para gente de más peso.",
    caracteristicas: ["Densidad 25", "Más firme", "Corte a medida"],
    colores: ["Amarilla"],
    medidas: "Plancha de 2 m × 1,90 m · espesores de 1 a 4 pulgadas",
    aplicaciones: ["Asientos de uso diario", "Muebles de oficina"],
    foto: "fotos/espuma-d25.jpg"
  },
  {
    codigo: "ESP-RET",
    nombre: "Retazos de espuma",
    familia: "espumas",
    descripcion: "Pedazos sueltos a precio de retazo. Sirven para rellenos, pruebas y trabajos chicos.",
    caracteristicas: ["Medidas variadas", "Precio de retazo"],
    colores: ["Según lo que haya"],
    medidas: "Variable, se vende por pieza o por kilo",
    aplicaciones: ["Relleno", "Trabajos chicos", "Pruebas"],
    foto: "fotos/espuma-retazos.jpg"
  },
  {
    codigo: "ESP-LAM",
    nombre: "Espuma laminada",
    familia: "espumas",
    descripcion: "Lámina delgada para forrar antes de la tela. Da el acabado parejo que se ve en un mueble bien hecho.",
    caracteristicas: ["Lámina delgada", "Por metro", "Pegable"],
    colores: ["Blanca", "Gris"],
    medidas: "Rollo de 1,50 m de ancho · 3, 5 y 10 mm",
    aplicaciones: ["Forrar antes de tapizar", "Acabados"],
    foto: "fotos/espuma-laminada.jpg"
  },

  {
    codigo: "TEL-CHE",
    nombre: "Chenille",
    familia: "telas",
    descripcion: "Tela gruesa y suave al tacto, de las más pedidas para juegos de sala.",
    caracteristicas: ["Gruesa", "Suave", "Buena caída"],
    colores: ["Plomo", "Beige", "Azul", "Vino", "Chocolate"],
    medidas: "1,40 m de ancho · por metro o rollo completo",
    aplicaciones: ["Juegos de sala", "Sillas", "Cabeceras"],
    foto: "fotos/tela-chenille.jpg",
    destacado: true
  },
  {
    codigo: "TEL-GAM",
    nombre: "Gamuza",
    familia: "telas",
    descripcion: "Acabado tipo ante, mate y elegante. Queda bien en respaldares y cabeceras.",
    caracteristicas: ["Acabado mate", "Fácil de cortar"],
    colores: ["Negro", "Plomo", "Beige", "Vino"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Cabeceras", "Respaldares", "Decoración"],
    foto: "fotos/tela-gamuza.jpg"
  },
  {
    codigo: "TEL-LIN",
    nombre: "Lino sintético",
    familia: "telas",
    descripcion: "Trama visible, aire natural. Para quien busca que el mueble se vea sobrio.",
    caracteristicas: ["Trama visible", "Tonos neutros"],
    colores: ["Crudo", "Arena", "Gris", "Verde seco"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Sofás", "Sillas de comedor", "Cojines"],
    foto: "fotos/tela-lino.jpg"
  },
  {
    codigo: "TEL-MIC",
    nombre: "Microfibra",
    familia: "telas",
    descripcion: "Resistente y fácil de limpiar. La que conviene cuando hay chicos o mascotas en la casa.",
    caracteristicas: ["Resistente", "Se limpia con paño húmedo"],
    colores: ["Negro", "Plomo", "Azul", "Beige"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Muebles de uso diario", "Casas con niños o mascotas"],
    foto: "fotos/tela-microfibra.jpg"
  },

  {
    codigo: "CUE-VIN",
    nombre: "Vinilook",
    familia: "cueros",
    descripcion: "El clásico de la tapicería: aguanta, se limpia con un paño y hay color para todo.",
    caracteristicas: ["Resistente al uso", "Se limpia fácil", "Varios colores de línea"],
    colores: ["Negro", "Blanco", "Marrón", "Plomo", "Vino"],
    medidas: "1,40 m de ancho · por metro o rollo",
    aplicaciones: ["Muebles", "Sillas de restaurante", "Tapizado en general"],
    foto: "fotos/cuero-vinilook.jpg",
    destacado: true
  },
  {
    codigo: "CUE-NAP",
    nombre: "Napa",
    familia: "cueros",
    descripcion: "Más flexible y con mejor caída que el vinilook. Para trabajos de acabado fino.",
    caracteristicas: ["Flexible", "Buena caída", "Tacto suave"],
    colores: ["Moca", "Capuchino", "Azul marino", "Negro"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Muebles finos", "Cabeceras", "Detalles"],
    foto: "fotos/cuero-napa.jpg"
  },
  {
    codigo: "CUE-AUT",
    nombre: "Cuero automotriz",
    familia: "cueros",
    descripcion: "Pensado para el carro: aguanta el sol y el roce de todos los días.",
    caracteristicas: ["Resiste el sol", "Alta resistencia al roce", "Perforado o liso"],
    colores: ["Negro", "Potro plomo", "Beige"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Asientos de auto", "Timones", "Tableros"],
    foto: "fotos/cuero-automotriz.jpg"
  },
  {
    codigo: "CUE-TEX",
    nombre: "Cuero texturado",
    familia: "cueros",
    descripcion: "Con relieve tipo piel. Levanta el acabado sin subir mucho el costo.",
    caracteristicas: ["Relieve tipo piel", "Resistente"],
    colores: ["Negro", "Marrón", "Camel"],
    medidas: "1,40 m de ancho · por metro",
    aplicaciones: ["Muebles", "Puertas de auto", "Decoración"],
    foto: "fotos/cuero-texturado.jpg"
  }
];

/* -----------------------------------------------------------
   El único lugar que hay que tocar el día que los productos
   salgan de otro lado.

   Hoy devuelve la lista de demostración de arriba. Mañana, para
   que salgan de la nube, basta con cambiar el cuerpo de esta
   función — por ejemplo:

     const r = await fetch(CONFIG.nube.url + '/rest/v1/productos?select=*',
                           { headers: { apikey: CONFIG.nube.clave } });
     return await r.json();

   o leer un Google Sheet publicado. El resto de la página no se
   entera: solo pide la lista y la dibuja.
   ----------------------------------------------------------- */
// Lo de demostración queda marcado, para que su ficha lo avise.
window.PRODUCTOS_DEMO.forEach(function (p) { p.demo = true; });

window.traerProductos = async function () {
  return window.PRODUCTOS_REALES.concat(window.PRODUCTOS_DEMO);
};
