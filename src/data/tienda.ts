// Datos reales de la tienda (Google Maps y la dueña). Cambia aquí y se actualiza toda la página y el chatbot.

export const tienda = {
  nombre: 'Guluma',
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
  horario: [
    { dias: 'Lunes a sábado', abre: '11:00', cierra: '20:00', schema: 'Mo-Sa' },
    { dias: 'Domingo', abre: '12:00', cierra: '19:00', schema: 'Su' },
  ],
  pago: ['Tarjeta de débito'],
  // Pendiente: la dueña aún no nos da el número.
  whatsapp: null as string | null,
  google: { calificacion: 4.2, resenas: 20 },
  // Cuando la dueña apruebe el sitio, cambia a true para que Google lo indexe.
  publicar: false,
};

export const direccionCompleta = `${tienda.direccion.calle}, ${tienda.direccion.colonia}, ${tienda.direccion.cp} ${tienda.direccion.ciudad}, ${tienda.direccion.estado}`;

/** «lunes a sábado de 11:00 a 20:00 y domingo de 12:00 a 19:00» */
export const horarioFrase = tienda.horario
  .map((h) => `${h.dias.toLowerCase()} de ${h.abre} a ${h.cierra}`)
  .join(' y ');

export const resenas = [
  { texto: 'Excelente servicio, muy buena atención, todo muy surtido y con precios accesibles', estrellas: 5 },
  { texto: 'Excelente servicio, la señora Lupita te atiende con una actitud insuperable y sabe demasiado, pocas tienda como estas.', estrellas: 5 },
];
