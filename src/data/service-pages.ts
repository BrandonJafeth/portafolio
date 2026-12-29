/**
 * Páginas de servicio (/servicios/<slug>). Solo en español.
 * Todo sale de datos que ya están en /servicios y en los casos; los montos, de `prices.ts`.
 */
import { servicePages } from '../i18n/routes.ts';
import { colones, prices } from './prices.ts';
import type { WaKey } from './site.ts';

export interface ServicePage {
  key: keyof typeof servicePages;
  path: string;
  /** Nombre corto para las migas y los datos estructurados */
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  wa: WaKey;
  projectsTitle: string;
  /** `shot`: captura de la galería del proyecto; sin ella, la portada */
  projects: { slug: string; shot?: string }[];
  includesTitle: string;
  includes: [string, string][];
  /** Grupos de `prices.ts`. Vacío = el servicio no tiene precio publicado */
  priceGroups: number[];
  priceNote?: string;
  faq: [string, string][];
  cta: string;
}

const from = (group: number) => colones(prices[group][0], 'es');

export const serviceDetails: ServicePage[] = [
  {
    key: 'web',
    path: servicePages.web,
    name: 'Páginas web',
    title: 'Páginas web para negocios en Guanacaste | Brandon Carrillo',
    description: 'Páginas web para negocios en Guanacaste y todo Costa Rica. Ejemplos reales, precios de partida y contacto directo por WhatsApp.',
    h1: 'Páginas web para negocios en Guanacaste y todo Costa Rica',
    intro: 'Hago páginas para que la gente encuentre tu negocio, entienda qué ofreces y te escriba. Trabajo desde Nicoya con negocios de todo el país.',
    wa: 'web',
    projectsTitle: 'Páginas que ya están en línea',
    projects: [{ slug: 'jessica-ramirez-psicologa' }, { slug: 'em-y-asociados' }, { slug: 'carrera-pueblo-viejo' }],
    includesTitle: 'Qué incluye',
    includes: [
      ['Diseño a la medida', 'Hecho para tu negocio, con los textos ordenados.'],
      ['SEO local', 'Títulos, datos estructurados y enlaces internos para que Google entienda qué haces y dónde.'],
      ['WhatsApp directo', 'La persona te escribe desde cualquier parte del sitio, sin páginas intermedias.'],
      ['Google Maps', 'Para que sepan cómo llegar.'],
      ['Carga rápida', 'Pensada primero para el celular.'],
      ['Formulario de contacto', 'Sencillo, para quien prefiere dejar el mensaje escrito.'],
    ],
    priceGroups: [0, 1, 2],
    faq: [
      ['¿Cuánto cuesta una página web en Costa Rica?', `Una landing page cuesta desde ${from(1)}. Un sitio completo, desde ${from(0)}, y una tienda en línea, desde ${from(2)}. El dominio lo pagas tú aparte.`],
      ['¿El dominio y el sitio quedan a mi nombre?', 'Sí, los dos quedan a tu nombre. El costo del dominio corre por tu cuenta.'],
      ['¿Puedo cambiar los textos y las fotos yo mismo?', 'Al publicar te enseño a usar el sitio. Si quieres cambiar textos e imágenes desde un panel, es el nivel «Administrable».'],
      ['¿Cuánto tarda un sitio?', 'Depende de la web que quieras y de sus requerimientos. En la propuesta te doy los tiempos por escrito.'],
    ],
    cta: '¿Quieres que te encuentren?',
  },
  {
    key: 'systems',
    path: servicePages.systems,
    name: 'Sistemas a la medida',
    title: 'Sistemas a la medida para negocios | Brandon Carrillo',
    description: 'Sistemas a la medida en Costa Rica: paneles, CRM, inventario y apps internas, incluso sin internet. Ejemplos reales y precios de partida.',
    h1: 'Sistemas hechos para la forma en que trabaja tu negocio',
    intro: 'Cuando el cuaderno, el Excel y los mensajes de WhatsApp ya no alcanzan, hago un sistema con lo que tu negocio ocupa y sin lo que no.',
    wa: 'systems',
    projectsTitle: 'Sistemas que ya construí',
    projects: [
      { slug: 'caja-eventos-photographic-chagui' },
      { slug: 'libreria-bazar-chagui', shot: 'libreria-bazar-chagui/portal.webp' },
      { slug: 'roca-business', shot: 'roca-business/panel-propiedades.webp' },
    ],
    includesTitle: 'Qué puede llevar tu sistema',
    includes: [
      ['Panel, CRM o catálogo', 'Clientes, productos e inventario en un solo lugar.'],
      ['Usuarios con roles', 'Cada persona entra con su cuenta y ve solo lo que le toca.'],
      ['Trabajo sin internet', 'Cuando hace falta, lo que se registra se guarda y se sincroniza al volver la señal.'],
      ['Reportes', 'Ventas, gastos y ganancia, para decidir con números.'],
      ['Seguimiento', 'En qué va cada cliente, sin buscar en chats.'],
      ['Capacitación', 'Lo entrego explicado y quedo disponible para cambios.'],
    ],
    priceGroups: [3, 6],
    faq: [
      ['¿Y si no tengo claro qué necesito?', 'Conversamos. Me cuentas cómo trabajas hoy y después te envío alcance, precio y tiempos por escrito.'],
      ['¿Puedo ver cómo va antes de que esté listo?', 'Sí. Te muestro avances y ajustamos antes de publicar.'],
      ['¿Puede funcionar sin internet?', 'Sí, si tu trabajo lo pide. La caja para eventos guarda las ventas en el teléfono y las sincroniza sola cuando vuelve la señal.'],
      ['¿Qué pasa después de entregarlo?', 'Te enseño a usarlo y quedo disponible para cambios. También hay mantenimiento con cuota mensual.'],
    ],
    cta: '¿Cómo trabajas hoy?',
  },
  {
    key: 'pos',
    path: servicePages.pos,
    name: 'Punto de venta',
    title: 'Punto de venta sin internet en Costa Rica | Brandon Carrillo',
    description: 'GuanaPOS es un punto de venta para Windows que vende, controla el inventario y cierra caja sin internet. En uso diario en una librería.',
    h1: 'Un punto de venta que sigue cobrando sin internet',
    intro: 'GuanaPOS es un punto de venta para Windows que hice para una librería y que ella usa todos los días. Vende, controla el inventario y cierra caja aunque se vaya el internet.',
    wa: 'pos',
    projectsTitle: 'Así se ve',
    projects: [{ slug: 'guanapos' }],
    includesTitle: 'Qué hace',
    includes: [
      ['Vender', 'Con teclado y lector de código de barras. Ventas en espera, apartados con abonos y proformas.'],
      ['Cobrar', 'Efectivo, tarjeta, SINPE Móvil y transferencia, también mezclados en una misma venta.'],
      ['Cuidar la caja', 'Conteo ciego al abrir y cerrar, gaveta controlada y un cierre que separa lo vendido del dinero recibido.'],
      ['Llevar el inventario', 'Entradas de mercadería, ajustes con motivo, historial y conteo físico.'],
      ['Ver cómo va el negocio', 'Reportes que comparan períodos, en PDF o para abrir en Excel.'],
      ['Proteger la información', 'Permisos que define el dueño, bitácora, respaldos automáticos cifrados y protección de datos según la Ley 8968.'],
    ],
    priceGroups: [],
    priceNote: 'El precio depende de tu negocio. Escríbeme y te lo doy por escrito.',
    faq: [
      ['¿Qué pasa si se va el internet?', 'Sigue vendiendo. Funciona sin conexión y guarda todo en una base de datos local cifrada.'],
      ['¿En qué computadora funciona?', 'Es un programa de escritorio para Windows.'],
      ['¿Hay que pagar mensualidad?', 'La librería que lo usa no paga mensualidad: hizo un pago único y pide soporte cuando lo necesita.'],
      ['¿Hace respaldos?', 'Sí, automáticos y cifrados.'],
    ],
    cta: '¿Vemos tu caja?',
  },
];
