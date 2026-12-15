/**
 * Catálogo curado de proyectos reales de @Cr1sDEV en GitHub.
 * Cada entrada se vincula dinámicamente con PORTFOLIO_CONFIG.
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: "Whatsapp_Agent",
    repo: "Whatsapp_Agent",
    demoUrl: "https://whatsapp-agent-olive-gamma.vercel.app/",
    title: "Mostrador — Agente de WhatsApp",
    badge: "Demo en vivo",
    featured: true,
    categories: ["ia", "web"],
    summary:
      "Agente de IA para tiendas que consulta precios, variantes y stock en el catálogo de cada negocio.",
    description:
      "Cuando un cliente pregunta por una talla, Mostrador busca el producto y comprueba qué variantes están disponibles antes de responder. Cada tienda configura su catálogo, moneda, horarios, envíos y medios de pago.",
    architecture: "WhatsApp Cloud API → Webhook de Meta → Agente → Catálogo de la tienda",
    highlights: [
      "Simulador de Calzado Sur para probar el agente sin conectar un número de WhatsApp.",
      "Compatible con Gemini y OpenAI, con un modo local que funciona sin claves de IA.",
      "Verificación de la firma de Meta y control de mensajes duplicados.",
    ],
    stack: ["Next.js", "TypeScript", "WhatsApp Cloud API", "Firestore", "Prisma", "Gemini", "OpenAI"],
  },
  {
    id: "PlanifIA_Seller",
    repo: "PlanifIA_Seller",
    demoUrl: "https://planifia.cl/",
    title: "PlanifIA — App Multiplataforma (Play Store)",
    subtitle: "Tus metas, un plan claro y un paso a la vez.",
    badge: "Proyecto principal, Play Store",
    featured: true,
    categories: ["ia", "movil", "web"],
    summary:
      "Aplicación de metas, acciones, hábitos y progreso con el asistente inteligente Lumi. Comparte la misma experiencia entre Android (v2.3.6, publicada para Google Play), Web y Escritorio.",
    description:
      "PlanifIA Seller es una aplicación multiplataforma diseñada para transformar objetivos personales en pasos accionables y hábitos diarios con el acompañamiento de Lumi. Integra Supabase para autenticación, sincronización en tiempo real y Edge Functions, junto a una arquitectura de IA híbrida: procesamiento local privado con Ollama y respaldo en la nube mediante GPT-6 Luna.",
    highlights: [
      "Misma interfaz adaptada para Android (versionCode 20306), Web y Escritorio.",
      "Autenticación con Supabase Auth y acceso rápido «Continuar con Google».",
      "IA híbrida con cola de tareas: Ollama local + GPT-6 Luna como respaldo en la nube.",
      "Seguimiento de metas, hábitos, progreso diario y asistente conversacional Lumi.",
    ],
    stack: ["JavaScript", "Vite", "Android", "Supabase", "Ollama", "IA Híbrida"],
    accent: "amber",
  },
  {
    id: "PlanifIA",
    repo: "PlanifIA",
    title: "PlanifIA Estudio (IA Local)",
    subtitle: "Organizador inteligente de tareas, pruebas y horarios.",
    badge: "IA Local / FastAPI",
    featured: false,
    categories: ["ia", "web"],
    summary:
      "Organizador académico con backend en FastAPI, MySQL y generación automática de planes de estudio 100 % en local mediante Ollama (Qwen 3.8 27B).",
    description:
      "Versión orientada a planificación académica y estudio autónomo. Python calcula la distribución óptima de sesiones según vencimientos, prioridad y disponibilidad semanal, mientras Qwen 3.8 27B ejecutado localmente en GPU redacta los objetivos y el resumen del plan antes de validarlo y guardarlo en MySQL.",
    highlights: [
      "Generación de planes 100 % privada en GPU local sin depender de API keys externas.",
      "Backend robusto en FastAPI con validación estricta antes de persistir en MySQL.",
      "Distribución algorítmica de carga académica según fechas límite y disponibilidad.",
    ],
    stack: ["Python", "FastAPI", "MySQL", "Ollama", "Qwen 3.8", "HTML/CSS/JS"],
    accent: "violet",
  },
  {
    id: "ecored",
    repo: "ecored",
    extraRepo: "ecored-docker",
    extraRepoLabel: "Ver versión Docker",
    title: "EcoRed: Monitoreo Ambiental IoT",
    award: {
      result: "Primer lugar compartido en «Pensando las Tecnologías del Futuro», Talca, 2025.",
      instagram: "https://www.instagram.com/p/DRAmIt6geHC/",
      article: "https://www.liceomanuelmontt.cl/ganadores-en-innovacion-tecnologica-proyecto-eco-red-destaca-en-concurso-regional/",
    },
    photo: {
      src: "assets/ecored-descubre-ciencia.jpg",
      alt: "Estudiantes con sus diplomas en el escenario de la feria científica",
      caption: "Feria «Descubre Ciencia» del Liceo Bicentenario Manuel Montt.",
    },
    subtitle: "Telemetría de sensores en tiempo real vía LoRa y FastAPI.",
    badge: "IoT & Hardware",
    featured: false,
    categories: ["iot", "web"],
    summary:
      "Una red de sensores mide temperatura, humedad, gases y radiación UV. El panel web muestra las lecturas en tiempo real.",
    description:
      "Los nodos ESP32 envían las mediciones por LoRa a un receptor Heltec V3. El receptor las transmite en formato JSON a una API en FastAPI, que valida los datos y los guarda en MySQL para consultarlos desde el panel web.",
    architecture:
      "Sensores → ESP32 → Heltec LoRa → HTTP/JSON (X-API-Key) → FastAPI → MySQL → Panel Ambiental",
    highlights: [
      "Medición de gases con sensores MQ2, MQ135 y MQ9, además de temperatura, humedad y radiación UV.",
      "Autenticación de estación base por X-API-Key y normalización de fechas UTC.",
      "Despliegue reproducible con Docker y Docker Compose en el repositorio ecored-docker.",
    ],
    stack: ["Python", "FastAPI", "MySQL", "ESP32 / LoRa", "Docker", "C++"],
    accent: "mint",
  },
  {
    id: "Gestor-Torneos",
    repo: "Gestor-Torneos",
    hasLiveDemo: true,
    title: "Gestor de Torneos Deportivos",
    subtitle: "Plataforma escolar multideporte en tiempo real.",
    badge: "Web en Vivo",
    featured: false,
    categories: ["web"],
    summary:
      "Aplicación web estática desplegada en GitHub Pages para gestionar 8 disciplinas deportivas del Liceo Bicentenario Manuel Montt con roles de profesor y estudiante.",
    description:
      "Sistema serverless en JavaScript puro conectado directamente a Firebase Authentication y Cloud Firestore (plan Spark), sin servidor backend propio. Permite administrar fixtures, resultados y participantes en disciplinas como fútbol, básquetbol, voleibol y ajedrez con interfaz responsive.",
    highlights: [
      "Arquitectura serverless estática alojada en GitHub Pages con Firebase.",
      "Control de acceso por roles (profesor y estudiante) con Firebase Auth + Firestore.",
      "Identidad institucional personalizable desde configuración JSON.",
    ],
    stack: ["JavaScript", "Firebase Auth", "Cloud Firestore", "GitHub Pages"],
    accent: "amber",
  },
  {
    id: "Prompter",
    repo: "Prompter",
    title: "Prompter (Skill mejorar-preguntas)",
    subtitle: "Ingeniería de prompts técnicos para agentes de código.",
    badge: "AI Dev Tool",
    featured: false,
    categories: ["ia"],
    summary:
      "Skill para Codex y Claude Code que transforma preguntas simples de desarrollo web en prompts técnicos precisos con evidencia y controles de seguridad.",
    description:
      "Herramienta orientada a elevar la calidad de respuestas de agentes de IA en ingeniería de software. Aprovecha el contexto y las versiones reales del proyecto, exige evidencia de causa raíz antes de parchar errores e incorpora verificación defensiva de seguridad en los flujos afectados.",
    highlights: [
      "Empaquetada y documentada para instalación directa en Codex y Claude Code.",
      "Protocolo de verificación de causa raíz para debugging sin adivinanzas.",
      "Revisión de seguridad defensiva integrada por defecto.",
    ],
    stack: ["Prompt Engineering", "AI Skills", "Codex / Claude", "Seguridad Web"],
    accent: "violet",
  },
  {
    id: "Upgrade-remotion-skill",
    repo: "Upgrade-remotion-skill",
    title: "Remotion Dirección Creativa",
    subtitle: "Skill para motion graphics programáticos de alta calidad.",
    badge: "Motion + IA",
    featured: false,
    categories: ["ia"],
    summary:
      "Skill en Python que guía a agentes de IA para crear, editar y auditar videos en Remotion evitando plantillas genéricas.",
    description:
      "Convierte una idea breve en decisiones concretas de encuadre, ritmo, montaje y diseño sonoro para Remotion. Incluye herramientas en Python para inspeccionar fotogramas y comparar el tramo original con el editado en Remotion Studio, asegurando legibilidad y sincronía audiovisual.",
    highlights: [
      "Auditoría de fotogramas, continuidad visual y tiempos de lectura en pantalla.",
      "Estructura narrativa completa: apertura, escena principal y cierre.",
      "Integración práctica con Remotion Studio para revisión comparativa.",
    ],
    stack: ["Python", "Remotion", "Motion Graphics", "AI Skills"],
    accent: "amber",
  },
  {
    id: "trabajo-",
    repo: "trabajo-",
    title: "PixelArt Global: Arquitectura Distribuida",
    subtitle: "Diseño de sistema colaborativo masivo estilo r/place.",
    badge: "Arquitectura Cloud",
    featured: false,
    categories: ["web"],
    summary:
      "Arquitectura cloud de alta disponibilidad (SLO 99,9 %) y baja latencia para soportar miles de usuarios pintando píxeles de forma simultánea.",
    description:
      "Documento técnico completo de diseño de sistemas: desde el boceto por capas hasta las decisiones tecnológicas fundamentadas, estimación de capacidad, réplicas globales, tolerancia a fallos, copias de seguridad y resiliencia ante picos de tráfico concurrente.",
    highlights: [
      "Definición formal de SLOs (99,9 % disponibilidad) y presupuesto de latencia.",
      "Análisis de alternativas tecnológicas, replicación y estrategias de respaldo.",
      "Documentación modular progresiva desde boceto hasta diagrama definitivo.",
    ],
    stack: ["Arquitectura Cloud", "Alta Disponibilidad", "SLOs", "Sistemas Distribuidos"],
    accent: "violet",
  },
  {
    id: "Ticket_Support",
    repo: "Ticket_Support",
    title: "Sistema de Tickets de Soporte TI",
    subtitle: "Mesa de ayuda centralizada con Flet y MySQL.",
    badge: "Escritorio / SQL",
    featured: false,
    categories: ["escritorio"],
    summary:
      "Aplicación de escritorio hecha en Python + Flet y MySQL/MariaDB para centralizar solicitudes de soporte técnico, asignar especialistas y medir tiempos.",
    description:
      "Diseñada para reemplazar peticiones informales por mensajería o correo. Registra solicitantes, clasifica incidencias por especialidad técnica, valida reglas de asignación y mantiene trazabilidad completa del estado y evolución de cada ticket.",
    highlights: [
      "Validación de reglas de negocio al asignar técnicos según especialidad.",
      "Persistencia relacional en MySQL/MariaDB mediante PyMySQL.",
      "Interfaz de escritorio ágil construida con Flet.",
    ],
    stack: ["Python", "Flet", "MySQL / MariaDB", "PyMySQL"],
    accent: "mint",
  },
  {
    id: "gamevault",
    repo: "gamevault",
    title: "GameVault — Catálogo Gamer",
    subtitle: "Base de datos relacional de videojuegos, tips y easter eggs.",
    badge: "Escritorio / DB",
    featured: false,
    categories: ["escritorio"],
    summary:
      "Catálogo interactivo de videojuegos con sus secretos y consejos, construido con Python, Flet y MySQL/MariaDB.",
    description:
      "Proyecto de escritorio orientado a la gestión de catálogo y administración SQL. Incluye scripts de inicialización automática, migración segura de columnas, vistas SQL de resumen y pruebas por consola además de la interfaz visual en Flet.",
    highlights: [
      "Modo CLI para inicializar esquema, migrar datos y validar backend.",
      "Vistas SQL y scripts listos para administración en DBeaver.",
      "Configuración segura por variables de entorno (.env).",
    ],
    stack: ["Python", "Flet", "MySQL / MariaDB", "SQL Views"],
    accent: "amber",
  },
  {
    id: "Trabajo-POO",
    repo: "Trabajo-POO",
    title: "Sistema de Préstamos de Equipos",
    subtitle: "Software orientado a objetos con suite unittest.",
    badge: "POO + Tests",
    featured: false,
    categories: ["escritorio"],
    summary:
      "Sistema en Python para controlar el préstamo y devolución de equipos de laboratorio (notebooks, proyectores y kits Arduino) con Flet y MySQL.",
    description:
      "Arquitectura limpia basada en Programación Orientada a Objetos con clases Equipo, SistemaPrestamos y BaseDatos. Incluye tres modos de ejecución: interfaz gráfica en Flet, demostración automatizada por consola (8 casos) y batería de pruebas unitarias con unittest.",
    highlights: [
      "Separación clara de dominio, persistencia (BaseDatos) e interfaz.",
      "6 pruebas automáticas con unittest y 8 escenarios demostrativos en CLI.",
      "Control de inventario real de laboratorio con MySQL/MariaDB.",
    ],
    stack: ["Python", "POO", "Flet", "MySQL", "unittest"],
    accent: "violet",
  },
  {
    id: "Biblioteca-Flet",
    repo: "Biblioteca-Flet",
    title: "Biblioteca Escolar Full-Stack",
    subtitle: "API REST FastAPI + MySQL con cliente gráfico Flet.",
    badge: "Full-Stack Python",
    featured: false,
    categories: ["escritorio", "web"],
    summary:
      "Solución completa backend + frontend para administrar el inventario de libros de una biblioteca escolar con operaciones CRUD completas.",
    description:
      "Desacopla la lógica de datos en una API REST construida con FastAPI y MySQL, consumida por una aplicación cliente de escritorio en Flet. Permite crear, listar, actualizar y eliminar registros con arquitectura cliente-servidor clara.",
    highlights: [
      "Arquitectura desacoplada Cliente Flet ↔ API REST FastAPI ↔ MySQL.",
      "Operaciones CRUD completas con validación de esquemas.",
      "Evolución completa desde el backend inicial biblioteca-flet-Cristobal-Soto.",
    ],
    stack: ["Python", "FastAPI", "Flet", "MySQL", "REST API"],
    accent: "mint",
  },
  {
    id: "visualizacion-FAST-API",
    repo: "visualizacion-FAST-API",
    title: "Plantilla Base FastAPI + MySQL",
    subtitle: "Starter kit reutilizable para APIs REST en Python.",
    badge: "Backend Template",
    featured: false,
    categories: ["web"],
    summary:
      "Plantilla lista para iniciar servicios backend en Python con FastAPI, conexión a MySQL, documentación Swagger automática y CRUD de ejemplo.",
    description:
      "Repositorio base diseñado para acelerar el arranque de nuevos proyectos web o móviles que necesiten una API REST estructurada, rápida y documentada desde el primer minuto.",
    highlights: [
      "Documentación OpenAPI / Swagger autogenerada lista para pruebas.",
      "Estructura mínima, clara y lista para escalar.",
    ],
    stack: ["Python", "FastAPI", "MySQL", "OpenAPI"],
    accent: "amber",
  },
  {
    id: "Arduino",
    repo: "Arduino",
    title: "Proyectos Arduino & Electrónica",
    subtitle: "Prototipos en C++ para sensado y automatización.",
    badge: "C++ / Hardware",
    featured: false,
    categories: ["iot"],
    summary:
      "Colección de sketches y prototipos en C++ para microcontroladores Arduino enfocados en lectura de sensores y control físico.",
    description:
      "Base experimental de programación embebida en C++ que complementa los proyectos IoT conectados a la nube y APIs como EcoRed.",
    highlights: [
      "Programación directa de microcontroladores en C++.",
      "Base práctica para integración de sensores físicos con software.",
    ],
    stack: ["C++", "Arduino", "Electrónica", "IoT"],
    accent: "mint",
  },
];
