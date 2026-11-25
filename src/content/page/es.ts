import type { PageCopy } from "./type.ts";

/** The designed page in Spanish (neutral Latin American). */
export const es: PageCopy = {
  site: {
    name: "Rafa Souza",
    role: "Desarrollador backend",
    stack: "Ruby on Rails · PostgreSQL · aplicaciones con LLM",
    title: "Rafa Souza · desarrollador backend",
    description:
      "Desarrollador backend en Belo Horizonte, Brasil: tres años de Rails y PostgreSQL en software de salud pública, y Balcão, un asistente de IA en Rails, en línea.",
  },
  header: {
    skip: "Ir al contenido",
    language: "Idioma",
    cv: "CV",
  },
  opening: {
    sentence:
      "Tres años construyendo software de misión crítica para la salud pública de Brasil y, antes, farmacéutico: estuve de los dos lados del mostrador.",
    facts: [
      {
        text: "3 años de Rails y PostgreSQL en producción, en decenas de municipios",
        lead: "3 años",
      },
      {
        text: "Balcão: un asistente de IA en Rails 8.1, en línea, con código abierto",
        lead: "Balcão",
      },
      {
        text: "Portugués nativo, inglés profesional, español avanzado",
        lead: "Portugués nativo",
      },
    ],
    place: "Belo Horizonte, Brasil · UTC−3",
    availability:
      "Disponible para puestos de backend: remoto, o híbrido en Belo Horizonte, São Paulo o Florianópolis.",
    asOf: "noviembre de 2026",
    actions: {
      cv: "CV (PDF, en inglés)",
      email: "Correo",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    summary: "Resumen y acciones",
  },
  balcao: {
    title: "Balcão",
    sentence:
      "Un asistente de IA para una farmacia de barrio. Ficticia. Funcionando. Con la caja de vidrio abierta.",
    look: "Consulta stock y precios, reserva productos para retirar y se niega a dar orientación clínica. Junto al chat muestra cada llamada al modelo, cada herramienta, los tokens y el costo.",
    note: "La farmacia es ficticia; el sitio es una demostración, en la web y en Telegram.",
    figures: [
      { value: "1400", label: "ejemplos de RSpec" },
      {
        value: "13/13",
        label: "casos en el límite clínico, contra el modelo real",
      },
      { value: "19", label: "decisiones de arquitectura registradas" },
      { value: "6 días", label: "hasta el MVP, la mitad del plazo previsto" },
    ],
    asOf: "al 16 de nov. de 2026",
    stack:
      "Rails 8.1 · PostgreSQL 18 · React + TypeScript · Claude (SDK oficial de Ruby) · Kamal 2 · una VM",
    actions: {
      demo: "Hablar con el asistente",
      code: "Código",
      design: "Documento de diseño",
    },
    alt: "La conversación con el asistente y, al lado, la caja de vidrio: las llamadas al modelo, las herramientas, los tokens y el costo.",
  },
  pendulum: {
    title: "Pendulum",
    sentence:
      "Un péndulo en cadena de 1 a 512 masas, dibujado como luz, para agarrar y lanzar en el navegador.",
    look: "Antes de dibujar nada, las 92 ecuaciones del artículo en que se basa se verificaron una por una, con derivaciones independientes. La física del navegador se prueba contra ese resultado.",
    figures: [
      { value: "92", label: "ecuaciones del artículo verificadas" },
      {
        value: "1e-12",
        label: "tolerancia de la física del navegador frente al oráculo",
      },
      { value: "3", label: "motores de navegador en cada cambio" },
    ],
    asOf: "al 16 de nov. de 2026",
    stack:
      "TypeScript · WebGL2 puro, sin biblioteca gráfica · oráculo en Python",
    actions: {
      open: "Abrir la pieza",
      code: "Código",
      check: "La verificación del artículo",
    },
    alt: "Una cadena de péndulos dibujada como luz sobre un fondo oscuro, con copias de ella abriéndose en abanico.",
    play: "Reproducir la pieza",
    stop: "Detener la grabación",
    close: "Cerrar la pieza",
  },
  method: {
    title: "Cómo trabajo",
    sentence:
      "Yo defino los requisitos y tomo cada decisión de diseño; agentes de código (Claude Code) escriben el código bajo revisión independiente, pruebas y CI que yo exijo.",
    practices: [
      {
        name: "Requisitos escritos",
        line: "Cada requisito tiene número y escenario de aceptación, y cada prueba dice qué requisito demuestra.",
      },
      {
        name: "Decisiones registradas",
        line: "Cada decisión queda escrita con su motivo; cambiar de idea es un registro nuevo, no una edición.",
      },
      {
        name: "Revisión independiente",
        line: "Nada crítico entra sin una revisión independiente de quien lo escribió, y nada entra con el CI en rojo.",
      },
      {
        name: "Medido, no supuesto",
        line: "El rendimiento, el costo y el comportamiento del modelo se miden antes de afirmar nada.",
      },
    ],
  },
  path: {
    title: "Trayectoria",
    sentence:
      "Antes de escribir software para farmacias de la salud pública, trabajé en una.",
    entries: [
      {
        period: "2025–",
        heading: "Proyectos independientes",
        line: "Balcão, Pendulum y tres herramientas para agentes de IA y VMs desechables.",
      },
      {
        period: "2022–2025",
        heading: "Crescer Tecnologia · desarrollador de software",
        line: "Sistema de gestión de las unidades de salud pública en decenas de municipios, en Rails y PostgreSQL. Asumí el módulo de asignación de camas hospitalarias y lo volví confiable, y construí tres integraciones con APIs de laboratorios.",
      },
      { period: "2021–2022", heading: "Trybe · formación en desarrollo web" },
      {
        period: "2011–2014",
        heading: "Hospital das Clínicas de la UFMG · farmacéutico",
        line: "Dispensación de medicamentos y almacén en un ambulatorio de la salud pública.",
      },
      { period: "2005–2011", heading: "UFMG · licenciatura en Farmacia" },
    ],
    open: {
      title: "Código abierto",
      items: [
        "RuboCop: un pull request incorporado (#15451, jul. de 2026). El mensaje de una regla ahora menciona los paréntesis que su propia corrección automática agrega.",
        "sandbox-ai, vmlease y vmseed: tres herramientas para aislar agentes de IA y crear VMs desechables, con CI en verde.",
      ],
    },
  },
  contact: {
    title: "Contacto",
    sentence: "El camino más corto es el correo.",
    email: { copy: "Copiar", copied: "Copiado" },
    cv: {
      own: "CV en inglés (PDF)",
      other: "CV en portugués (PDF)",
    },
    languages: "Portugués (nativo) · inglés (profesional) · español (avanzado)",
    colophon:
      "Este sitio es TypeScript sin framework y sin dependencias en ejecución, escrito por agentes de código (Claude Code) a partir de una especificación escrita, con pruebas y CI. El código es abierto.",
    source: "Ver el código",
    privacy:
      "Sin cookies. El sitio está alojado en GitHub Pages, que registra la dirección IP de cada acceso según la política de GitHub.",
    licence:
      "© 2026 Rafa Souza. Código bajo licencia MIT; textos, CV e identidad visual, todos los derechos reservados.",
  },
  notFound: {
    line: "Esta página no existe.",
    link: "Volver al inicio",
  },
};
