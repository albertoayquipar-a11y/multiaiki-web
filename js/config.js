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

  // --- La nube (Supabase) -----------------------------------
  // Mientras estén vacíos, la web funciona igual con los textos
  // que trae el archivo index.html. Cuando pegues estos dos datos,
  // los textos y fotos pasan a venir del panel.
  // Están en Supabase > Project Settings > API.
  // La "clave" es la anon/public: es pública a propósito, no es secreta.
  nube: {
    url:   "",
    clave: ""
  }
};
