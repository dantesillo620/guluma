// Datos reales de la tienda (Google Maps, la página de Plaza Fiesta Arboledas y la dueña). Cambia aquí y se actualiza toda la página y el chatbot.

export const tienda = {
  // Nombre comercial (así aparece en la plaza); el letrero del local dice «Guluma».
  nombre: 'Guluma Cosmetics',
  marca: 'Guluma',
  giro: 'Venta de cosméticos y accesorios',
  lema: 'Desde hace 15 años brindando belleza y seguridad a todas las mujeres',
  anios: 15,
  plaza: 'Plaza Fiesta Arboledas, local D 6A',
  direccionCorta: 'Av. Paseo de la Arboleda 2500, Bosques de La Victoria, Guadalajara',
  direccion: {
    calle: 'Av. Paseo de la Arboleda 2500, int. 6 zona D',
    colonia: 'Bosques de La Victoria',
    cp: '44530',
    ciudad: 'Guadalajara',
    estado: 'Jal.',
  },
  geo: { lat: 20.647582, lng: -103.385984 },
  mapa: 'https://maps.app.goo.gl/k6CTt7J1tnt51akh9',
  // Horario confirmado (Google Maps). En días festivos, como Nochebuena y Navidad, podría cambiar.
  horario: [
    { dias: 'Lunes a sábado', abre: '11:00', cierra: '20:00', schema: 'Mo-Sa' },
    { dias: 'Domingo', abre: '12:00', cierra: '19:00', schema: 'Su' },
  ],
  pago: ['Efectivo', 'Tarjeta de débito', 'Tarjeta de crédito'],
  pagoNota: 'excepto American Express',
  telefono: '33 1467 0656',
  email: 'marisol_0410@hotmail.com',
  // Pendiente: confirmar si el teléfono tiene WhatsApp.
  whatsapp: null as string | null,
  // Pendiente: nombre completo de la persona o empresa dueña. La ley pide que el aviso de privacidad lo diga.
  responsable: null as string | null,
  google: { calificacion: 4.2, resenas: 20 },
  // true: Google puede indexar la página principal (/propuestas nunca se indexa).
  publicar: true,
  // Código de Google Search Console (método «Etiqueta HTML»: solo el valor de content="…"). null mientras no exista.
  googleVerificacion: null as string | null,
};

/** «Lun a sáb 11:00–20:00 · Dom 12:00–19:00» */
export const horarioCorto = tienda.horario
  .map((h) => `${h.dias.replace('Lunes a sábado', 'Lun a sáb').replace('Domingo', 'Dom')} ${h.abre}–${h.cierra}`)
  .join(' · ');

/** «efectivo, tarjeta de débito y tarjeta de crédito (excepto American Express)» */
export const pagoFrase = `${tienda.pago.map((p) => p.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')} (${tienda.pagoNota})`;

/** Para enlaces tel: */
export const telefonoLink = `tel:+52${tienda.telefono.replace(/\D/g, '')}`;

export const direccionCompleta = `${tienda.direccion.calle}, ${tienda.direccion.colonia}, ${tienda.direccion.cp} ${tienda.direccion.ciudad}, ${tienda.direccion.estado}`;

/** «lunes a sábado de 11:00 a 20:00 y domingo de 12:00 a 19:00» */
export const horarioFrase = tienda.horario
  .map((h) => `${h.dias.toLowerCase()} de ${h.abre} a ${h.cierra}`)
  .join(' y ');

export const resenas = [
  { texto: 'Excelente servicio, muy buena atención, todo muy surtido y con precios accesibles', estrellas: 5 },
  { texto: 'Excelente servicio, la señora Lupita te atiende con una actitud insuperable y sabe demasiado, pocas tienda como estas.', estrellas: 5 },
];
