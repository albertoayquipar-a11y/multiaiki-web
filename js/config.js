/* ===========================================================
   Multi/ATE — configuración
   Este es el ÚNICO archivo que necesitas tocar a mano.
   =========================================================== */

window.CONFIG = {

  // Número de WhatsApp en formato internacional, sin + ni espacios.
  // 51 = Perú.
  whatsapp: "51987548044",

  // El mensaje con el que se abre el chat cuando alguien toca el botón.
  mensaje: "Hola, los vi en su página web. Quisiera consultar por un material.",

  // Dirección tal cual para el botón "Cómo llegar".
  mapa: "Calle Los Jazmines Mz N Lt 19B, Ate, Lima",

  // --- El video del banner ----------------------------------
  // Vacío = el banner se queda con la foto, y punto.
  // Si pones aquí un archivo (por ejemplo "fotos/portada.mp4"), ese
  // video se reproduce solo, sin sonido y en bucle, encima del banner.
  // La foto sigue siendo lo primero que se ve mientras el video carga,
  // y es lo único que ven los celulares que ahorran datos.
  // Hazlo corto (6-12 segundos) y liviano (menos de 5 MB): si pesa, la
  // página tarda y el cliente se va antes de verla.
  bannerVideo: "fotos/portada.mp4",

  // Segundos que la FOTO se queda sola antes de que entre el video.
  // La foto es lo primero que ve el cliente y merece su tiempo en
  // pantalla; recién después aparece el video, con un fundido.
  // 0 = el video entra apenas puede.
  bannerVideoEspera: 15,

  // --- La nube (Supabase) -----------------------------------
  // Mientras estén vacíos, la web funciona igual con los textos
  // que trae el archivo index.html. Cuando pegues estos dos datos,
  // los textos y fotos pasan a venir del panel.
  // Están en Supabase > Project Settings > API Keys.
  // La "clave" es la PUBLISHABLE: es pública a propósito y va dentro de la
  // web. Lo que protege los datos son las reglas del esquema.sql (cualquiera
  // lee, solo con sesión se escribe). La SECRET nunca se copia aquí.
  nube: {
    url:   "https://mffzisbhymshoxktloit.supabase.co",
    clave: "sb_publishable_VrePRZZoy8v8MYBqfbWNXQ_gwIStDfQ"
  }
};
