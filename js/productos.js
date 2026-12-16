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
     colores       nombres sueltos:  ["Negro", "Blanco"]
     carpetaColores  para los que tienen muchos colores con foto.
                   Dices el prefijo ("pranna") y los colores salen
                   SOLOS de la carpeta de fotos: cada archivo
                   "pranna-<color>.webp" se vuelve un color del
                   muestrario. Los arma PONER-FOTOS.bat y los deja
                   escritos en js/colores.js (ese no se toca a mano).
     medidas       ancho, espesor, presentación...
     aplicaciones  para qué se usa (también se busca por aquí)
     foto          ruta dentro de fotos/  (si no existe, sale el hueco marcado)
     destacado     true para que salga primero
   =========================================================== */

/* ¿Se muestran los productos de demostración en la web?
     false = NO (así está hoy): el catálogo muestra solo lo real.
     true  = sí, con el aviso de "datos de demostración" en su ficha.
   La lista PRODUCTOS_DEMO de abajo se guarda igual, para usarla de
   molde cuando se carguen los datos de verdad. */
window.MOSTRAR_DEMO = false;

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
    descripcion: "Las fotos son del material real, tomadas de cerca. Toca un color y lo ves en grande.",
    // Los colores NO se escriben aquí: salen solos de la carpeta de fotos.
    // Basta con dejar ahí "pranna-<color>.webp" y apretar PONER-FOTOS.bat.
    carpetaColores: "pranna",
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
    foto: "fotos/espuma-d18.jpg"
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
    foto: "fotos/tela-chenille.jpg"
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
    foto: "fotos/cuero-vinilook.jpg"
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

// A los productos con "carpetaColores" se les pegan los colores que el
// botón encontró en la carpeta de fotos (js/colores.js). Si ese archivo
// no está, el producto sale igual, nomás sin muestrario.
function pegarColoresDeLaCarpeta(lista) {
  var hallados = window.COLORES_ENCONTRADOS || {};
  lista.forEach(function (p) {
    if (!p.carpetaColores) return;
    var cs = hallados[p.carpetaColores];
    if (cs && cs.length) {
      p.colores = cs;
      // Si no se eligió una foto a mano, manda el primer color.
      if (!p.foto) p.foto = cs[0].foto;
    }
  });
  return lista;
}

// Qué colores están "por encargo" lo decide el panel y vive en la nube:
// una fila por producto, con los colores separados por coma.
//     clave: "encargo.pranna"     valor: "azul-rey,ceniza"
// Si no hay nube, o falla, no se marca nada y la web sale igual.
async function traerPorEncargo() {
  var n = (window.CONFIG || {}).nube || {};
  if (!n.url || !n.clave) return {};
  try {
    var r = await fetch(
      n.url.replace(/\/+$/, "") + "/rest/v1/contenido?select=clave,valor&clave=like.encargo.*",
      { headers: { apikey: n.clave, Authorization: "Bearer " + n.clave } }
    );
    if (!r.ok) return {};
    var mapa = {};
    (await r.json()).forEach(function (f) {
      mapa[f.clave.slice("encargo.".length)] =
        String(f.valor || "").split(",").map(function (s) { return s.trim(); })
                             .filter(function (s) { return s !== ""; });
    });
    return mapa;
  } catch (e) {
    return {};
  }
}

function marcarPorEncargo(lista, mapa) {
  lista.forEach(function (prod) {
    var ids = mapa[prod.carpetaColores] || [];
    var cs  = prod.colores || [];
    var cuantos = 0;
    cs.forEach(function (c) {
      if (!c || typeof c !== "object") return;
      c.encargo = ids.indexOf(c.id) !== -1;
      if (c.encargo) cuantos++;
    });
    prod.cuantosPorEncargo = cuantos;
    prod.todoPorEncargo = cs.length > 0 && cuantos === cs.length;
  });
  return lista;
}

window.traerProductos = async function () {
  var lista = pegarColoresDeLaCarpeta(
    window.PRODUCTOS_REALES.concat(window.MOSTRAR_DEMO ? window.PRODUCTOS_DEMO : [])
  );
  return marcarPorEncargo(lista, await traerPorEncargo());
};
