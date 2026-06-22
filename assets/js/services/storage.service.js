/**
 * Servicio de almacenamiento local.
 * Gestiona casos, servicios y datos persistentes.
 */
const StorageService = (function () {
  'use strict';

  const KEYS = {
    CASES: 'fpqrs_cases',
    SERVICES: 'fpqrs_services',
    CASES_INIT: 'fpqrs_cases_initialized',
    SERVICES_INIT: 'fpqrs_services_initialized',
    SERVICES_VERSION: 'fpqrs_services_version',
    ADMIN_CATEGORIES: 'fpqrs_admin_categories',
    ADMIN_CATEGORIES_INIT: 'fpqrs_admin_categories_initialized',
    ADMIN_CATEGORIES_VERSION: 'fpqrs_admin_categories_version',
    ADMIN_SUBCATEGORIES: 'fpqrs_admin_subcategories',
    ADMIN_SUBCATEGORIES_INIT: 'fpqrs_admin_subcategories_initialized',
    ADMIN_SUBCATEGORIES_VERSION: 'fpqrs_admin_subcategories_version',
    ADMIN_ASSIGNEES: 'fpqrs_admin_assignees',
    ADMIN_ASSIGNEES_INIT: 'fpqrs_admin_assignees_initialized',
    ADMIN_ASSIGNEES_VERSION: 'fpqrs_admin_assignees_version',
    ADMIN_CASE_TYPES: 'fpqrs_admin_case_types',
    ADMIN_CASE_TYPES_INIT: 'fpqrs_admin_case_types_initialized',
    ADMIN_CASE_TYPES_VERSION: 'fpqrs_admin_case_types_version',
    ADMIN_ID_TYPES: 'fpqrs_admin_id_types',
    ADMIN_ID_TYPES_INIT: 'fpqrs_admin_id_types_initialized',
    ADMIN_ID_TYPES_VERSION: 'fpqrs_admin_id_types_version',
    ADMIN_CASE_STATES: 'fpqrs_admin_case_states',
    ADMIN_CASE_STATES_INIT: 'fpqrs_admin_case_states_initialized',
    ADMIN_CASE_STATES_VERSION: 'fpqrs_admin_case_states_version',
    ADMIN_PRIORITIES: 'fpqrs_admin_priorities',
    ADMIN_PRIORITIES_INIT: 'fpqrs_admin_priorities_initialized',
    ADMIN_PRIORITIES_VERSION: 'fpqrs_admin_priorities_version',
    ADMIN_CATEGORY_PRIORITIES: 'fpqrs_admin_category_priorities',
    ADMIN_CATEGORY_PRIORITIES_INIT: 'fpqrs_admin_category_priorities_initialized',
    ADMIN_CATEGORY_PRIORITIES_VERSION: 'fpqrs_admin_category_priorities_version',
    ADMIN_CAUSE_TYPES: 'fpqrs_admin_cause_types',
    ADMIN_CAUSE_TYPES_INIT: 'fpqrs_admin_cause_types_initialized',
    ADMIN_CAUSE_TYPES_VERSION: 'fpqrs_admin_cause_types_version',
    ADMIN_SOLUTION_TYPES: 'fpqrs_admin_solution_types',
    ADMIN_SOLUTION_TYPES_INIT: 'fpqrs_admin_solution_types_initialized',
    ADMIN_SOLUTION_TYPES_VERSION: 'fpqrs_admin_solution_types_version',
    ADMIN_SYSTEM_USERS: 'fpqrs_admin_system_users',
    ADMIN_SYSTEM_USERS_INIT: 'fpqrs_admin_system_users_initialized',
    ADMIN_SYSTEM_USERS_VERSION: 'fpqrs_admin_system_users_version'
  };

  const SERVICES_DATA_VERSION = '3';
  const ADMIN_CATEGORIES_DATA_VERSION = '2';
  const ADMIN_SUBCATEGORIES_DATA_VERSION = '3';
  const ADMIN_SUBCATEGORIES_MIN_COUNT = 125;
  const ADMIN_ASSIGNEES_DATA_VERSION = '2';
  const ADMIN_ASSIGNEES_MIN_COUNT = 32;
  const ADMIN_CASE_TYPES_DATA_VERSION = '2';
  const ADMIN_CASE_TYPES_MIN_COUNT = 5;
  const ADMIN_ID_TYPES_DATA_VERSION = '1';
  const ADMIN_ID_TYPES_MIN_COUNT = 4;
  const ADMIN_CASE_STATES_DATA_VERSION = '1';
  const ADMIN_CASE_STATES_MIN_COUNT = 8;
  const ADMIN_PRIORITIES_DATA_VERSION = '1';
  const ADMIN_PRIORITIES_MIN_COUNT = 4;
  const ADMIN_CATEGORY_PRIORITIES_DATA_VERSION = '2';
  const ADMIN_CATEGORY_PRIORITIES_MIN_COUNT = 97;
  const ADMIN_CAUSE_TYPES_DATA_VERSION = '1';
  const ADMIN_CAUSE_TYPES_MIN_COUNT = 60;
  const ADMIN_SOLUTION_TYPES_DATA_VERSION = '1';
  const ADMIN_SOLUTION_TYPES_MIN_COUNT = 58;
  const ADMIN_SYSTEM_USERS_DATA_VERSION = '1';
  const ADMIN_SYSTEM_USERS_MIN_COUNT = 12;

  const FALLBACK_ADMIN_SYSTEM_USERS = [
    { id: 'usr-sys-001', iniciales: 'VO', nombre: 'Valentina Ospina Ríos', correo: 'v.ospina@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-002', iniciales: 'CM', nombre: 'Carlos Andrés Moreno', correo: 'c.moreno@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-003', iniciales: 'LV', nombre: 'Luisa Fernanda Vargas', correo: 'l.vargas@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-004', iniciales: 'SM', nombre: 'Sofía Martínez Torres', correo: 's.martinez@cooperativa.com.co', rol: 'administrador', estado: 'activo' },
    { id: 'usr-sys-005', iniciales: 'RP', nombre: 'Ricardo Peña Montoya', correo: 'r.pena@cooperativa.com.co', rol: 'supervisor', estado: 'activo' },
    { id: 'usr-sys-006', iniciales: 'JC', nombre: 'Jorge Iván Castillo', correo: 'j.castillo@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-007', iniciales: 'MS', nombre: 'Marcela Suárez Peña', correo: 'm.suarez@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-008', iniciales: 'AG', nombre: 'Andrés Felipe Gómez', correo: 'a.gomez@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-009', iniciales: 'DR', nombre: 'Diana Carolina Ríos', correo: 'd.rios@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-010', iniciales: 'RM', nombre: 'Rodrigo Esteban Muñoz', correo: 'r.munoz@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-011', iniciales: 'CN', nombre: 'Claudia Esperanza Niño', correo: 'c.nino@cooperativa.com.co', rol: 'operador', estado: 'activo' },
    { id: 'usr-sys-012', iniciales: 'NB', nombre: 'Nohora Cecilia Bernal', correo: 'n.bernal@cooperativa.com.co', rol: 'operador', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_PRIORITIES = [
    { id: 'prt-001', nombre: 'Baja', descripcion: 'Casos sin urgencia inmediata', color_badge: 'green', estado: 'activo' },
    { id: 'prt-002', nombre: 'Normal', descripcion: 'Casos estándar de atención', color_badge: 'blue', estado: 'activo' },
    { id: 'prt-003', nombre: 'Alta', descripcion: 'Casos que requieren atención prioritaria', color_badge: 'orange', estado: 'activo' },
    { id: 'prt-004', nombre: 'Crítica', descripcion: 'Casos de máxima urgencia con impacto financiero', color_badge: 'red', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_CASE_STATES = [
    { id: 'cst-001', nombre: 'Radicado', es_estado_final: false, color_badge: 'blue', estado: 'activo' },
    { id: 'cst-002', nombre: 'Asignado', es_estado_final: false, color_badge: 'purple', estado: 'activo' },
    { id: 'cst-003', nombre: 'En Gestión', es_estado_final: false, color_badge: 'orange', estado: 'activo' },
    { id: 'cst-004', nombre: 'Pendiente de Información', es_estado_final: false, color_badge: 'yellow', estado: 'activo' },
    { id: 'cst-005', nombre: 'Respondido', es_estado_final: false, color_badge: 'teal', estado: 'activo' },
    { id: 'cst-006', nombre: 'Cerrado', es_estado_final: true, color_badge: 'slate', estado: 'activo' },
    { id: 'cst-007', nombre: 'Reabierto', es_estado_final: false, color_badge: 'pink', estado: 'activo' },
    { id: 'cst-008', nombre: 'Anulado', es_estado_final: true, color_badge: 'slate', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_ID_TYPES = [
    { id: 'tid-001', codigo: 'CC', nombre: 'Cédula de Ciudadanía', estado: 'activo' },
    { id: 'tid-002', codigo: 'CE', nombre: 'Cédula de Extranjería', estado: 'activo' },
    { id: 'tid-003', codigo: 'NIT', nombre: 'NIT', estado: 'activo' },
    { id: 'tid-004', codigo: 'PA', nombre: 'Pasaporte', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_CASE_TYPES = [
    { id: 'ct-001', nombre: 'Felicitación', estado: 'activo' },
    { id: 'ct-002', nombre: 'Petición', estado: 'activo' },
    { id: 'ct-003', nombre: 'Queja', estado: 'activo' },
    { id: 'ct-004', nombre: 'Reclamo', estado: 'activo' },
    { id: 'ct-005', nombre: 'Sugerencia', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_CATEGORIES = [
    { id: 'cat-adm-001', nombre: 'Crédito de Consumo', servicio: 'Crédito', responsable: 'Sin asignar', notificados: '2 usuarios', estado: 'activo' },
    { id: 'cat-adm-002', nombre: 'Crédito de Vivienda', servicio: 'Crédito', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-003', nombre: 'Crédito Empresarial', servicio: 'Crédito', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-004', nombre: 'Crédito Educativo', servicio: 'Crédito', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-005', nombre: 'Cuenta de Ahorro', servicio: 'Ahorro y Captación', responsable: 'Sin asignar', notificados: '1 usuario', estado: 'activo' },
    { id: 'cat-adm-006', nombre: 'CDT', servicio: 'Ahorro y Captación', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-007', nombre: 'Ahorro Programado', servicio: 'Ahorro y Captación', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-008', nombre: 'Cuenta Corriente', servicio: 'Ahorro y Captación', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-009', nombre: 'App Móvil', servicio: 'Canales Digitales', responsable: 'Sin asignar', notificados: '2 usuarios', estado: 'activo' },
    { id: 'cat-adm-010', nombre: 'Portal Web', servicio: 'Canales Digitales', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-011', nombre: 'Cajero Automático', servicio: 'Canales Digitales', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-012', nombre: 'Banca Telefónica', servicio: 'Canales Digitales', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-013', nombre: 'Atención Presencial', servicio: 'Atención al Asociado', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-014', nombre: 'Atención Telefónica', servicio: 'Atención al Asociado', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-015', nombre: 'Atención Virtual', servicio: 'Atención al Asociado', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-016', nombre: 'Pago PSE', servicio: 'Pagos y Transferencias', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-017', nombre: 'Transferencias Nacionales', servicio: 'Pagos y Transferencias', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-018', nombre: 'Pago de Servicios Públicos', servicio: 'Pagos y Transferencias', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-019', nombre: 'Débito Automático', servicio: 'Pagos y Transferencias', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-020', nombre: 'Seguro de Vida', servicio: 'Seguros y Protección', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-021', nombre: 'Seguro de Desempleo', servicio: 'Seguros y Protección', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-022', nombre: 'Seguro de Hogar', servicio: 'Seguros y Protección', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-023', nombre: 'Seguro Deudor', servicio: 'Seguros y Protección', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-024', nombre: 'Fondo de Inversión', servicio: 'Inversiones', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-025', nombre: 'Portafolio Personal', servicio: 'Inversiones', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-026', nombre: 'Reporte en DataCrédito', servicio: 'Centrales de Riesgo', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-027', nombre: 'Reporte en TransUnion', servicio: 'Centrales de Riesgo', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-028', nombre: 'Consulta de Historia Crediticia', servicio: 'Centrales de Riesgo', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-029', nombre: 'Talleres Financieros', servicio: 'Educación Cooperativa', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-030', nombre: 'Programa de Ahorro', servicio: 'Educación Cooperativa', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-031', nombre: 'Vinculación de Asociado', servicio: 'Vinculación y Retiro', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-032', nombre: 'Actualización de Datos', servicio: 'Vinculación y Retiro', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-033', nombre: 'Retiro Voluntario', servicio: 'Vinculación y Retiro', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-034', nombre: 'Gestión de Mora', servicio: 'Cartera y Cobranza', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-035', nombre: 'Acuerdo de Pago', servicio: 'Cartera y Cobranza', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-036', nombre: 'Reestructuración de Crédito', servicio: 'Cartera y Cobranza', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-037', nombre: 'Certificado Tributario', servicio: 'Certificaciones y Documentos', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-038', nombre: 'Extracto de Cuenta', servicio: 'Certificaciones y Documentos', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-039', nombre: 'Paz y Salvo', servicio: 'Certificaciones y Documentos', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-040', nombre: 'Constancia de Asociado', servicio: 'Certificaciones y Documentos', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-041', nombre: 'Certificado de Ingresos', servicio: 'Certificaciones y Documentos', responsable: 'Sin asignar', notificados: '—', estado: 'activo' },
    { id: 'cat-adm-042', nombre: 'Refinanciación de Crédito', servicio: 'Crédito', responsable: 'Sin asignar', notificados: '—', estado: 'activo' }
  ];

  const FALLBACK_ADMIN_SUBCATEGORIES = [];

  const FALLBACK_ADMIN_ASSIGNEES = [];

  const FALLBACK_SERVICES = [
    { id: 'srv-001', nombre: 'Crédito', descripcion: 'Productos de financiamiento para asociados: consumo, vivienda, empresarial', estado: 'activo' },
    { id: 'srv-002', nombre: 'Ahorro y Captación', descripcion: 'Cuentas de ahorro, CDT y depósitos a término', estado: 'activo' },
    { id: 'srv-003', nombre: 'Canales Digitales', descripcion: 'App móvil, portal web, banca virtual y cajeros', estado: 'activo' },
    { id: 'srv-004', nombre: 'Atención al Asociado', descripcion: 'Servicio presencial, telefónico y virtual en oficinas', estado: 'activo' },
    { id: 'srv-005', nombre: 'Pagos y Transferencias', descripcion: 'PSE, pagos de servicios públicos y transferencias interbancarias', estado: 'activo' },
    { id: 'srv-006', nombre: 'Seguros y Protección', descripcion: 'Seguros de vida, hogar, desempleo y protección financiera', estado: 'activo' },
    { id: 'srv-007', nombre: 'Inversiones', descripcion: 'Portafolios de inversión, fondos y rentabilidades', estado: 'activo' },
    { id: 'srv-008', nombre: 'Centrales de Riesgo', descripcion: 'Reporte, corrección y consulta en centrales de riesgo', estado: 'activo' },
    { id: 'srv-009', nombre: 'Educación Cooperativa', descripcion: 'Programas de educación financiera y cooperativa para asociados', estado: 'activo' },
    { id: 'srv-010', nombre: 'Vinculación y Retiro', descripcion: 'Procesos de ingreso, actualización de datos y retiro de asociados', estado: 'activo' },
    { id: 'srv-011', nombre: 'Cartera y Cobranza', descripcion: 'Gestión de mora, acuerdos de pago y reestructuración', estado: 'activo' },
    { id: 'srv-012', nombre: 'Certificaciones y Documentos', descripcion: 'Emisión de certificados tributarios, extractos y constancias', estado: 'activo' }
  ];

  const FALLBACK_USERS = [
    {
      id: 'usr-admin',
      name: 'Sofía Martínez',
      email: 'admin@SCKsystems.com.co',
      password: 'Admin@2026!',
      role: 'administrador'
    },
    {
      id: 'usr-operador',
      name: 'Operador',
      email: 'operador@SCKsystems.com.co',
      password: 'Oper@2026!',
      role: 'operador'
    },
    {
      id: 'usr-supervisor',
      name: 'Supervisor',
      email: 'supervisor@SCKsystems.com.co',
      password: 'Super@2026!',
      role: 'supervisor'
    }
  ];

  /**
   * Resuelve la ruta base de los JSON según la URL actual.
   * @returns {string}
   */
  function getDataPath() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.indexOf('/pages/') !== -1 || path.indexOf('/pages') !== -1) {
      return '../assets/data/';
    }
    return 'assets/data/';
  }

  function getEmbeddedSeed(seedKey) {
    if (typeof window !== 'undefined' && window.FPQRS_ADMIN_SEEDS && window.FPQRS_ADMIN_SEEDS[seedKey]) {
      return window.FPQRS_ADMIN_SEEDS[seedKey].slice();
    }
    return null;
  }

  function resolveJsonUrls(file) {
    const urls = [];
    const relativePath = getDataPath() + file;

    try {
      urls.push(new URL(relativePath, window.location.href).href);
    } catch (error) {
      urls.push(relativePath);
    }

    if (window.location.origin && window.location.origin !== 'null') {
      urls.push(window.location.origin + '/assets/data/' + file);
    }

    urls.push(relativePath);
    return urls.filter(function (url, index, list) {
      return list.indexOf(url) === index;
    });
  }

  function fetchJson(file) {
    const urls = resolveJsonUrls(file);
    let index = 0;

    function tryNext() {
      if (index >= urls.length) {
        return Promise.reject(new Error('No se pudo cargar ' + file));
      }

      const url = urls[index];
      index += 1;

      return fetch(url).then(function (response) {
        if (!response.ok) {
          throw new Error('No se pudo cargar ' + file + ' (' + response.status + ')');
        }
        return response.json();
      }).catch(function () {
        return tryNext();
      });
    }

    return tryNext();
  }

  function initAdminCatalog(config) {
    const storageKey = config.storageKey;
    const initKey = config.initKey;
    const versionKey = config.versionKey;
    const file = config.file;
    const version = config.version;
    const minCount = config.minCount;
    const seedKey = config.seedKey;

    const stored = getItem(storageKey, []);
    const currentVersion = localStorage.getItem(versionKey);
    const isComplete = stored.length >= minCount;

    if (localStorage.getItem(initKey) && currentVersion === version && isComplete) {
      return Promise.resolve();
    }

    if (!isComplete || currentVersion !== version) {
      localStorage.removeItem(initKey);
    }

    function persistCatalog(data) {
      if (!data || data.length < minCount) {
        const seed = getEmbeddedSeed(seedKey);
        if (seed && seed.length >= minCount) {
          data = seed;
        } else if (config.fallback && config.fallback.length >= minCount) {
          data = config.fallback;
        } else if (isComplete) {
          return;
        } else {
          console.warn('Catálogo incompleto, se omite persistencia:', file);
          return;
        }
      }
      setItem(storageKey, data);
      localStorage.setItem(initKey, 'true');
      localStorage.setItem(versionKey, version);
    }

    return fetchJson(file)
      .then(function (data) {
        persistCatalog(data);
      })
      .catch(function (error) {
        console.warn('Carga remota fallida para ' + file + ':', error.message);
        const seed = getEmbeddedSeed(seedKey);
        if (seed && seed.length >= minCount) {
          persistCatalog(seed);
          return;
        }
        if (config.fallback && config.fallback.length >= minCount) {
          persistCatalog(config.fallback);
          return;
        }
        if (isComplete) {
          return;
        }
        console.warn('No se pudo inicializar catálogo:', file);
      });
  }

  function getItem(key, defaultValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (error) {
      console.error('Error al leer localStorage:', error);
      return defaultValue;
    }
  }

  function setItem(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function initCases() {
    if (localStorage.getItem(KEYS.CASES_INIT)) {
      return Promise.resolve();
    }

    return fetchJson('cases.json')
      .then(function (cases) {
        setItem(KEYS.CASES, cases);
        localStorage.setItem(KEYS.CASES_INIT, 'true');
      })
      .catch(function () {
        setItem(KEYS.CASES, []);
        localStorage.setItem(KEYS.CASES_INIT, 'true');
      });
  }

  function initServices() {
    const currentVersion = localStorage.getItem(KEYS.SERVICES_VERSION);
    if (localStorage.getItem(KEYS.SERVICES_INIT) && currentVersion === SERVICES_DATA_VERSION) {
      return Promise.resolve();
    }

    return fetchJson('services.json')
      .then(function (services) {
        setItem(KEYS.SERVICES, services);
        localStorage.setItem(KEYS.SERVICES_INIT, 'true');
        localStorage.setItem(KEYS.SERVICES_VERSION, SERVICES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.SERVICES, FALLBACK_SERVICES);
        localStorage.setItem(KEYS.SERVICES_INIT, 'true');
        localStorage.setItem(KEYS.SERVICES_VERSION, SERVICES_DATA_VERSION);
      });
  }

  function initAdminCategories() {
    const currentVersion = localStorage.getItem(KEYS.ADMIN_CATEGORIES_VERSION);
    const stored = getItem(KEYS.ADMIN_CATEGORIES, []);

    if (
      localStorage.getItem(KEYS.ADMIN_CATEGORIES_INIT) &&
      currentVersion === ADMIN_CATEGORIES_DATA_VERSION &&
      stored.length > 0
    ) {
      return Promise.resolve();
    }

    return fetchJson('admin-categories.json')
      .then(function (categories) {
        const data = categories && categories.length ? categories : FALLBACK_ADMIN_CATEGORIES;
        setItem(KEYS.ADMIN_CATEGORIES, data);
        localStorage.setItem(KEYS.ADMIN_CATEGORIES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CATEGORIES_VERSION, ADMIN_CATEGORIES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.ADMIN_CATEGORIES, FALLBACK_ADMIN_CATEGORIES);
        localStorage.setItem(KEYS.ADMIN_CATEGORIES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CATEGORIES_VERSION, ADMIN_CATEGORIES_DATA_VERSION);
      });
  }

  function initAdminSubcategories() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_SUBCATEGORIES,
      initKey: KEYS.ADMIN_SUBCATEGORIES_INIT,
      versionKey: KEYS.ADMIN_SUBCATEGORIES_VERSION,
      file: 'admin-subcategories.json',
      version: ADMIN_SUBCATEGORIES_DATA_VERSION,
      minCount: ADMIN_SUBCATEGORIES_MIN_COUNT,
      seedKey: 'subcategories'
    });
  }

  function initAdminAssignees() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_ASSIGNEES,
      initKey: KEYS.ADMIN_ASSIGNEES_INIT,
      versionKey: KEYS.ADMIN_ASSIGNEES_VERSION,
      file: 'admin-assignees.json',
      version: ADMIN_ASSIGNEES_DATA_VERSION,
      minCount: ADMIN_ASSIGNEES_MIN_COUNT,
      seedKey: 'assignees'
    });
  }

  function initAdminCaseTypes() {
    const currentVersion = localStorage.getItem(KEYS.ADMIN_CASE_TYPES_VERSION);
    const stored = getItem(KEYS.ADMIN_CASE_TYPES, []);

    if (
      localStorage.getItem(KEYS.ADMIN_CASE_TYPES_INIT) &&
      currentVersion === ADMIN_CASE_TYPES_DATA_VERSION &&
      stored.length >= ADMIN_CASE_TYPES_MIN_COUNT
    ) {
      return Promise.resolve();
    }

    return fetchJson('admin-case-types.json')
      .then(function (caseTypes) {
        const data = caseTypes && caseTypes.length ? caseTypes : FALLBACK_ADMIN_CASE_TYPES;
        setItem(KEYS.ADMIN_CASE_TYPES, data);
        localStorage.setItem(KEYS.ADMIN_CASE_TYPES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CASE_TYPES_VERSION, ADMIN_CASE_TYPES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.ADMIN_CASE_TYPES, FALLBACK_ADMIN_CASE_TYPES);
        localStorage.setItem(KEYS.ADMIN_CASE_TYPES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CASE_TYPES_VERSION, ADMIN_CASE_TYPES_DATA_VERSION);
      });
  }

  function initAdminIdTypes() {
    const currentVersion = localStorage.getItem(KEYS.ADMIN_ID_TYPES_VERSION);
    const stored = getItem(KEYS.ADMIN_ID_TYPES, []);

    if (
      localStorage.getItem(KEYS.ADMIN_ID_TYPES_INIT) &&
      currentVersion === ADMIN_ID_TYPES_DATA_VERSION &&
      stored.length >= ADMIN_ID_TYPES_MIN_COUNT
    ) {
      return Promise.resolve();
    }

    return fetchJson('admin-id-types.json')
      .then(function (idTypes) {
        const data = idTypes && idTypes.length ? idTypes : FALLBACK_ADMIN_ID_TYPES;
        setItem(KEYS.ADMIN_ID_TYPES, data);
        localStorage.setItem(KEYS.ADMIN_ID_TYPES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_ID_TYPES_VERSION, ADMIN_ID_TYPES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.ADMIN_ID_TYPES, FALLBACK_ADMIN_ID_TYPES);
        localStorage.setItem(KEYS.ADMIN_ID_TYPES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_ID_TYPES_VERSION, ADMIN_ID_TYPES_DATA_VERSION);
      });
  }

  function initAdminCaseStates() {
    const currentVersion = localStorage.getItem(KEYS.ADMIN_CASE_STATES_VERSION);
    const stored = getItem(KEYS.ADMIN_CASE_STATES, []);

    if (
      localStorage.getItem(KEYS.ADMIN_CASE_STATES_INIT) &&
      currentVersion === ADMIN_CASE_STATES_DATA_VERSION &&
      stored.length >= ADMIN_CASE_STATES_MIN_COUNT
    ) {
      return Promise.resolve();
    }

    return fetchJson('admin-case-states.json')
      .then(function (caseStates) {
        const data = caseStates && caseStates.length ? caseStates : FALLBACK_ADMIN_CASE_STATES;
        setItem(KEYS.ADMIN_CASE_STATES, data);
        localStorage.setItem(KEYS.ADMIN_CASE_STATES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CASE_STATES_VERSION, ADMIN_CASE_STATES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.ADMIN_CASE_STATES, FALLBACK_ADMIN_CASE_STATES);
        localStorage.setItem(KEYS.ADMIN_CASE_STATES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_CASE_STATES_VERSION, ADMIN_CASE_STATES_DATA_VERSION);
      });
  }

  function initAdminPriorities() {
    const currentVersion = localStorage.getItem(KEYS.ADMIN_PRIORITIES_VERSION);
    const stored = getItem(KEYS.ADMIN_PRIORITIES, []);

    if (
      localStorage.getItem(KEYS.ADMIN_PRIORITIES_INIT) &&
      currentVersion === ADMIN_PRIORITIES_DATA_VERSION &&
      stored.length >= ADMIN_PRIORITIES_MIN_COUNT
    ) {
      return Promise.resolve();
    }

    return fetchJson('admin-priorities.json')
      .then(function (priorities) {
        const data = priorities && priorities.length ? priorities : FALLBACK_ADMIN_PRIORITIES;
        setItem(KEYS.ADMIN_PRIORITIES, data);
        localStorage.setItem(KEYS.ADMIN_PRIORITIES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_PRIORITIES_VERSION, ADMIN_PRIORITIES_DATA_VERSION);
      })
      .catch(function () {
        setItem(KEYS.ADMIN_PRIORITIES, FALLBACK_ADMIN_PRIORITIES);
        localStorage.setItem(KEYS.ADMIN_PRIORITIES_INIT, 'true');
        localStorage.setItem(KEYS.ADMIN_PRIORITIES_VERSION, ADMIN_PRIORITIES_DATA_VERSION);
      });
  }

  function initAdminCategoryPriorities() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_CATEGORY_PRIORITIES,
      initKey: KEYS.ADMIN_CATEGORY_PRIORITIES_INIT,
      versionKey: KEYS.ADMIN_CATEGORY_PRIORITIES_VERSION,
      file: 'admin-category-priorities.json',
      version: ADMIN_CATEGORY_PRIORITIES_DATA_VERSION,
      minCount: ADMIN_CATEGORY_PRIORITIES_MIN_COUNT,
      seedKey: 'categoryPriorities'
    });
  }

  function initAdminCauseTypes() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_CAUSE_TYPES,
      initKey: KEYS.ADMIN_CAUSE_TYPES_INIT,
      versionKey: KEYS.ADMIN_CAUSE_TYPES_VERSION,
      file: 'admin-cause-types.json',
      version: ADMIN_CAUSE_TYPES_DATA_VERSION,
      minCount: ADMIN_CAUSE_TYPES_MIN_COUNT,
      seedKey: 'causeTypes'
    });
  }

  function initAdminSolutionTypes() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_SOLUTION_TYPES,
      initKey: KEYS.ADMIN_SOLUTION_TYPES_INIT,
      versionKey: KEYS.ADMIN_SOLUTION_TYPES_VERSION,
      file: 'admin-solution-types.json',
      version: ADMIN_SOLUTION_TYPES_DATA_VERSION,
      minCount: ADMIN_SOLUTION_TYPES_MIN_COUNT,
      seedKey: 'solutionTypes'
    });
  }

  function initAdminSystemUsers() {
    return initAdminCatalog({
      storageKey: KEYS.ADMIN_SYSTEM_USERS,
      initKey: KEYS.ADMIN_SYSTEM_USERS_INIT,
      versionKey: KEYS.ADMIN_SYSTEM_USERS_VERSION,
      file: 'admin-system-users.json',
      version: ADMIN_SYSTEM_USERS_DATA_VERSION,
      minCount: ADMIN_SYSTEM_USERS_MIN_COUNT,
      seedKey: 'systemUsers',
      fallback: FALLBACK_ADMIN_SYSTEM_USERS
    });
  }

  function runInitStep(label, initFn) {
    return Promise.resolve()
      .then(initFn)
      .catch(function (error) {
        console.warn('Inicialización parcial fallida (' + label + '):', error.message);
      });
  }

  function initAll() {
    return Promise.all([
      runInitStep('cases', initCases),
      runInitStep('services', initServices),
      runInitStep('categories', initAdminCategories),
      runInitStep('subcategories', initAdminSubcategories),
      runInitStep('assignees', initAdminAssignees),
      runInitStep('case-types', initAdminCaseTypes),
      runInitStep('id-types', initAdminIdTypes),
      runInitStep('case-states', initAdminCaseStates),
      runInitStep('priorities', initAdminPriorities),
      runInitStep('category-priorities', initAdminCategoryPriorities),
      runInitStep('cause-types', initAdminCauseTypes),
      runInitStep('solution-types', initAdminSolutionTypes),
      runInitStep('system-users', initAdminSystemUsers)
    ]);
  }

  function getCategories() {
    return fetchJson('categories.json').catch(function (error) {
      console.warn('Usando catálogo de categorías de respaldo:', error.message);

      if (typeof window !== 'undefined' && window.FPQRS_FORM_CATALOGS && window.FPQRS_FORM_CATALOGS.categories) {
        return { categories: window.FPQRS_FORM_CATALOGS.categories.slice() };
      }

      return { categories: [] };
    });
  }

  function getUsers() {
    return fetchJson('users.json').catch(function (error) {
      console.warn('Usando usuarios locales de respaldo:', error.message);
      return FALLBACK_USERS;
    });
  }

  function getCases() {
    return getItem(KEYS.CASES, []);
  }

  function getCaseById(id) {
    return getCases().find(function (item) {
      return item.id === id;
    });
  }

  function generateRadicado() {
    const year = new Date().getFullYear();
    const cases = getCases();
    const yearCases = cases.filter(function (item) {
      return item.radicado && item.radicado.indexOf('FPQRS-' + year) === 0;
    });
    const nextNumber = String(yearCases.length + 1).padStart(5, '0');
    return 'FPQRS-' + year + '-' + nextNumber;
  }

  function createCase(caseData) {
    const cases = getCases();
    const now = new Date().toISOString();
    const newCase = Object.assign({}, caseData, {
      id: 'case-' + Date.now(),
      radicado: generateRadicado(),
      fecha: now,
      estado: caseData.estado || 'activo',
      slaVencido: false,
      proximoVencer: true,
      cerradoHoy: false,
      observaciones: caseData.observaciones || [],
      historial: [
        {
          id: 'hist-' + Date.now(),
          fecha: now,
          accion: 'Caso radicado',
          usuario: 'Sistema',
          detalle: 'Registro inicial del caso'
        }
      ]
    });
    cases.unshift(newCase);
    setItem(KEYS.CASES, cases);
    return newCase;
  }

  function updateCase(id, updates) {
    const cases = getCases();
    const index = cases.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    const updated = Object.assign({}, cases[index], updates);
    cases[index] = updated;
    setItem(KEYS.CASES, cases);
    return updated;
  }

  function deleteCase(id) {
    const cases = getCases();
    const filtered = cases.filter(function (item) {
      return item.id !== id;
    });

    if (filtered.length === cases.length) {
      return false;
    }

    setItem(KEYS.CASES, filtered);
    return true;
  }

  let annulledCaseIdsSession = [];

  function getAnnulledCaseIds() {
    return annulledCaseIdsSession.slice();
  }

  function isCaseAnnulled(id) {
    return annulledCaseIdsSession.indexOf(id) !== -1;
  }

  function markCaseAnnulled(id) {
    if (annulledCaseIdsSession.indexOf(id) === -1) {
      annulledCaseIdsSession.push(id);
    }
    return true;
  }

  function unmarkCaseAnnulled(id) {
    annulledCaseIdsSession = annulledCaseIdsSession.filter(function (itemId) {
      return itemId !== id;
    });
    return true;
  }

  function addObservation(caseId, observation) {
    const caseItem = getCaseById(caseId);
    if (!caseItem) {
      return null;
    }

    const observaciones = caseItem.observaciones || [];
    observaciones.push(Object.assign({}, observation, {
      id: 'obs-' + Date.now(),
      fecha: new Date().toISOString()
    }));

    return updateCase(caseId, { observaciones: observaciones });
  }

  function addHistorialEntry(caseId, entry) {
    const caseItem = getCaseById(caseId);
    if (!caseItem) {
      return null;
    }

    const historial = caseItem.historial || [];
    historial.unshift(Object.assign({}, entry, {
      id: 'hist-' + Date.now(),
      fecha: new Date().toISOString()
    }));

    return updateCase(caseId, { historial: historial });
  }

  function getServices() {
    const services = getItem(KEYS.SERVICES, []);
    if (!services.length) {
      return FALLBACK_SERVICES.slice();
    }
    return services;
  }

  function getServiceById(id) {
    return getServices().find(function (item) {
      return item.id === id;
    });
  }

  function createService(serviceData) {
    const services = getServices();
    const newService = Object.assign({}, serviceData, {
      id: 'srv-' + Date.now(),
      estado: serviceData.estado || 'activo'
    });
    services.push(newService);
    setItem(KEYS.SERVICES, services);
    return newService;
  }

  function updateService(id, updates) {
    const services = getServices();
    const index = services.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    services[index] = Object.assign({}, services[index], updates);
    setItem(KEYS.SERVICES, services);
    return services[index];
  }

  function deactivateService(id) {
    return updateService(id, { estado: 'inactivo' });
  }

  function getAdminCategories() {
    const categories = getItem(KEYS.ADMIN_CATEGORIES, []);
    if (!categories.length) {
      return FALLBACK_ADMIN_CATEGORIES.slice();
    }
    return categories;
  }

  function getAdminCategoryById(id) {
    return getAdminCategories().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminCategory(data) {
    const categories = getAdminCategories();
    const newCategory = Object.assign({}, data, {
      id: 'cat-adm-' + Date.now(),
      responsable: data.responsable || 'Sin asignar',
      notificados: data.notificados || '—',
      estado: data.estado || 'activo'
    });
    categories.push(newCategory);
    setItem(KEYS.ADMIN_CATEGORIES, categories);
    return newCategory;
  }

  function updateAdminCategory(id, updates) {
    const categories = getAdminCategories();
    const index = categories.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    categories[index] = Object.assign({}, categories[index], updates);
    setItem(KEYS.ADMIN_CATEGORIES, categories);
    return categories[index];
  }

  function deactivateAdminCategory(id) {
    return updateAdminCategory(id, { estado: 'inactivo' });
  }

  function getAdminSubcategories() {
    const subcategories = getItem(KEYS.ADMIN_SUBCATEGORIES, []);
    if (subcategories.length >= ADMIN_SUBCATEGORIES_MIN_COUNT) {
      return subcategories;
    }
    const seed = getEmbeddedSeed('subcategories');
    if (seed && seed.length >= ADMIN_SUBCATEGORIES_MIN_COUNT) {
      return seed;
    }
    return subcategories;
  }

  function getAdminSubcategoryById(id) {
    return getAdminSubcategories().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminSubcategory(data) {
    const subcategories = getAdminSubcategories();
    const newItem = Object.assign({}, data, {
      id: 'sub-adm-' + Date.now(),
      responsable: data.responsable || 'Sin asignar',
      notificados: data.notificados || '—',
      estado: data.estado || 'activo'
    });
    subcategories.push(newItem);
    setItem(KEYS.ADMIN_SUBCATEGORIES, subcategories);
    return newItem;
  }

  function updateAdminSubcategory(id, updates) {
    const subcategories = getAdminSubcategories();
    const index = subcategories.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    subcategories[index] = Object.assign({}, subcategories[index], updates);
    setItem(KEYS.ADMIN_SUBCATEGORIES, subcategories);
    return subcategories[index];
  }

  function deactivateAdminSubcategory(id) {
    return updateAdminSubcategory(id, { estado: 'inactivo' });
  }

  function getAdminAssignees() {
    const assignees = getItem(KEYS.ADMIN_ASSIGNEES, []);
    if (assignees.length >= ADMIN_ASSIGNEES_MIN_COUNT) {
      return assignees;
    }
    const seed = getEmbeddedSeed('assignees');
    if (seed && seed.length >= ADMIN_ASSIGNEES_MIN_COUNT) {
      return seed;
    }
    return assignees;
  }

  function getAdminAssigneeById(id) {
    return getAdminAssignees().find(function (item) {
      return item.id === id;
    });
  }

  function getAdminAssigneeByName(name) {
    const normalized = (name || '').trim().toLowerCase();
    if (!normalized) {
      return null;
    }
    return getAdminAssignees().find(function (item) {
      return item.nombre.toLowerCase() === normalized;
    }) || null;
  }

  function createAdminAssignee(data) {
    const assignees = getAdminAssignees();
    const newItem = Object.assign({}, data, {
      id: 'rsp-adm-' + Date.now(),
      estado: data.estado || 'activo'
    });
    assignees.push(newItem);
    setItem(KEYS.ADMIN_ASSIGNEES, assignees);
    return newItem;
  }

  function updateAdminAssignee(id, updates) {
    const assignees = getAdminAssignees();
    const index = assignees.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    assignees[index] = Object.assign({}, assignees[index], updates);
    setItem(KEYS.ADMIN_ASSIGNEES, assignees);
    return assignees[index];
  }

  function deactivateAdminAssignee(id) {
    return updateAdminAssignee(id, { estado: 'inactivo' });
  }

  function getAdminCaseTypes() {
    const caseTypes = getItem(KEYS.ADMIN_CASE_TYPES, []);
    if (caseTypes.length >= ADMIN_CASE_TYPES_MIN_COUNT) {
      return caseTypes;
    }
    if (caseTypes.length > 0) {
      return caseTypes;
    }
    return FALLBACK_ADMIN_CASE_TYPES.slice();
  }

  function getAdminCaseTypeById(id) {
    return getAdminCaseTypes().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminCaseType(data) {
    const caseTypes = getAdminCaseTypes();
    const newCaseType = Object.assign({}, data, {
      id: 'ct-' + Date.now(),
      estado: data.estado || 'activo'
    });
    caseTypes.push(newCaseType);
    setItem(KEYS.ADMIN_CASE_TYPES, caseTypes);
    return newCaseType;
  }

  function updateAdminCaseType(id, updates) {
    const caseTypes = getAdminCaseTypes();
    const index = caseTypes.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    caseTypes[index] = Object.assign({}, caseTypes[index], updates);
    setItem(KEYS.ADMIN_CASE_TYPES, caseTypes);
    return caseTypes[index];
  }

  function deactivateAdminCaseType(id) {
    return updateAdminCaseType(id, { estado: 'inactivo' });
  }

  function getAdminIdTypes() {
    const idTypes = getItem(KEYS.ADMIN_ID_TYPES, []);
    if (idTypes.length >= ADMIN_ID_TYPES_MIN_COUNT) {
      return idTypes;
    }
    if (idTypes.length > 0) {
      return idTypes;
    }
    return FALLBACK_ADMIN_ID_TYPES.slice();
  }

  function getAdminIdTypeById(id) {
    return getAdminIdTypes().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminIdType(data) {
    const idTypes = getAdminIdTypes();
    const newIdType = Object.assign({}, data, {
      id: 'tid-' + Date.now(),
      estado: data.estado || 'activo'
    });
    idTypes.push(newIdType);
    setItem(KEYS.ADMIN_ID_TYPES, idTypes);
    return newIdType;
  }

  function updateAdminIdType(id, updates) {
    const idTypes = getAdminIdTypes();
    const index = idTypes.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    idTypes[index] = Object.assign({}, idTypes[index], updates);
    setItem(KEYS.ADMIN_ID_TYPES, idTypes);
    return idTypes[index];
  }

  function deactivateAdminIdType(id) {
    return updateAdminIdType(id, { estado: 'inactivo' });
  }

  function getAdminCaseStates() {
    const caseStates = getItem(KEYS.ADMIN_CASE_STATES, []);
    if (caseStates.length >= ADMIN_CASE_STATES_MIN_COUNT) {
      return caseStates;
    }
    if (caseStates.length > 0) {
      return caseStates;
    }
    return FALLBACK_ADMIN_CASE_STATES.slice();
  }

  function getAdminCaseStateById(id) {
    return getAdminCaseStates().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminCaseState(data) {
    const caseStates = getAdminCaseStates();
    const newCaseState = Object.assign({}, data, {
      id: 'cst-' + Date.now(),
      estado: data.estado || 'activo',
      es_estado_final: !!data.es_estado_final
    });
    caseStates.push(newCaseState);
    setItem(KEYS.ADMIN_CASE_STATES, caseStates);
    return newCaseState;
  }

  function updateAdminCaseState(id, updates) {
    const caseStates = getAdminCaseStates();
    const index = caseStates.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    caseStates[index] = Object.assign({}, caseStates[index], updates);
    setItem(KEYS.ADMIN_CASE_STATES, caseStates);
    return caseStates[index];
  }

  function deactivateAdminCaseState(id) {
    return updateAdminCaseState(id, { estado: 'inactivo' });
  }

  function getAdminPriorities() {
    const priorities = getItem(KEYS.ADMIN_PRIORITIES, []);
    if (priorities.length >= ADMIN_PRIORITIES_MIN_COUNT) {
      return priorities;
    }
    if (priorities.length > 0) {
      return priorities;
    }
    return FALLBACK_ADMIN_PRIORITIES.slice();
  }

  function getAdminPriorityById(id) {
    return getAdminPriorities().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminPriority(data) {
    const priorities = getAdminPriorities();
    const newPriority = Object.assign({}, data, {
      id: 'prt-' + Date.now(),
      estado: data.estado || 'activo',
      descripcion: data.descripcion || ''
    });
    priorities.push(newPriority);
    setItem(KEYS.ADMIN_PRIORITIES, priorities);
    return newPriority;
  }

  function updateAdminPriority(id, updates) {
    const priorities = getAdminPriorities();
    const index = priorities.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    priorities[index] = Object.assign({}, priorities[index], updates);
    setItem(KEYS.ADMIN_PRIORITIES, priorities);
    return priorities[index];
  }

  function deactivateAdminPriority(id) {
    return updateAdminPriority(id, { estado: 'inactivo' });
  }

  function clearDefaultForCategory(items, categoria, exceptId) {
    items.forEach(function (item) {
      if (item.categoria === categoria && item.id !== exceptId && item.predeterminada) {
        item.predeterminada = false;
      }
    });
  }

  function getAdminCategoryPriorities() {
    const configs = getItem(KEYS.ADMIN_CATEGORY_PRIORITIES, []);
    if (configs.length >= ADMIN_CATEGORY_PRIORITIES_MIN_COUNT) {
      return configs;
    }
    if (configs.length > 0) {
      return configs;
    }
    const seed = getEmbeddedSeed('categoryPriorities');
    if (seed && seed.length >= ADMIN_CATEGORY_PRIORITIES_MIN_COUNT) {
      return seed.slice();
    }
    return [];
  }

  function getAdminCategoryPriorityById(id) {
    return getAdminCategoryPriorities().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminCategoryPriority(data) {
    const configs = getAdminCategoryPriorities();
    if (data.predeterminada) {
      clearDefaultForCategory(configs, data.categoria);
    }
    const newConfig = Object.assign({}, data, {
      id: 'cpc-' + Date.now(),
      estado: data.estado || 'activo',
      predeterminada: !!data.predeterminada
    });
    configs.push(newConfig);
    setItem(KEYS.ADMIN_CATEGORY_PRIORITIES, configs);
    return newConfig;
  }

  function updateAdminCategoryPriority(id, updates) {
    const configs = getAdminCategoryPriorities();
    const index = configs.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    if (updates.predeterminada) {
      clearDefaultForCategory(configs, updates.categoria || configs[index].categoria, id);
    }

    configs[index] = Object.assign({}, configs[index], updates);
    setItem(KEYS.ADMIN_CATEGORY_PRIORITIES, configs);
    return configs[index];
  }

  function deactivateAdminCategoryPriority(id) {
    return updateAdminCategoryPriority(id, { estado: 'inactivo' });
  }

  function getAdminCauseTypes() {
    const causeTypes = getItem(KEYS.ADMIN_CAUSE_TYPES, []);
    if (causeTypes.length >= ADMIN_CAUSE_TYPES_MIN_COUNT) {
      return causeTypes;
    }
    if (causeTypes.length > 0) {
      return causeTypes;
    }
    const seed = getEmbeddedSeed('causeTypes');
    if (seed && seed.length >= ADMIN_CAUSE_TYPES_MIN_COUNT) {
      return seed.slice();
    }
    return [];
  }

  function getAdminCauseTypeById(id) {
    return getAdminCauseTypes().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminCauseType(data) {
    const causeTypes = getAdminCauseTypes();
    const newCauseType = Object.assign({}, data, {
      id: 'tcau-' + Date.now(),
      estado: data.estado || 'activo'
    });
    causeTypes.push(newCauseType);
    setItem(KEYS.ADMIN_CAUSE_TYPES, causeTypes);
    return newCauseType;
  }

  function updateAdminCauseType(id, updates) {
    const causeTypes = getAdminCauseTypes();
    const index = causeTypes.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    causeTypes[index] = Object.assign({}, causeTypes[index], updates);
    setItem(KEYS.ADMIN_CAUSE_TYPES, causeTypes);
    return causeTypes[index];
  }

  function deactivateAdminCauseType(id) {
    return updateAdminCauseType(id, { estado: 'inactivo' });
  }

  function getAdminSolutionTypes() {
    const solutionTypes = getItem(KEYS.ADMIN_SOLUTION_TYPES, []);
    if (solutionTypes.length >= ADMIN_SOLUTION_TYPES_MIN_COUNT) {
      return solutionTypes;
    }
    if (solutionTypes.length > 0) {
      return solutionTypes;
    }
    const seed = getEmbeddedSeed('solutionTypes');
    if (seed && seed.length >= ADMIN_SOLUTION_TYPES_MIN_COUNT) {
      return seed.slice();
    }
    return [];
  }

  function getAdminSolutionTypeById(id) {
    return getAdminSolutionTypes().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminSolutionType(data) {
    const solutionTypes = getAdminSolutionTypes();
    const newSolutionType = Object.assign({}, data, {
      id: 'tsol-' + Date.now(),
      estado: data.estado || 'activo'
    });
    solutionTypes.push(newSolutionType);
    setItem(KEYS.ADMIN_SOLUTION_TYPES, solutionTypes);
    return newSolutionType;
  }

  function updateAdminSolutionType(id, updates) {
    const solutionTypes = getAdminSolutionTypes();
    const index = solutionTypes.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    solutionTypes[index] = Object.assign({}, solutionTypes[index], updates);
    setItem(KEYS.ADMIN_SOLUTION_TYPES, solutionTypes);
    return solutionTypes[index];
  }

  function deactivateAdminSolutionType(id) {
    return updateAdminSolutionType(id, { estado: 'inactivo' });
  }

  function getAdminSystemUsers() {
    const systemUsers = getItem(KEYS.ADMIN_SYSTEM_USERS, []);
    if (systemUsers.length >= ADMIN_SYSTEM_USERS_MIN_COUNT) {
      return systemUsers;
    }
    if (systemUsers.length > 0) {
      return systemUsers;
    }
    const seed = getEmbeddedSeed('systemUsers');
    if (seed && seed.length >= ADMIN_SYSTEM_USERS_MIN_COUNT) {
      return seed.slice();
    }
    return FALLBACK_ADMIN_SYSTEM_USERS.slice();
  }

  function getAdminSystemUserById(id) {
    return getAdminSystemUsers().find(function (item) {
      return item.id === id;
    });
  }

  function createAdminSystemUser(data) {
    const systemUsers = getAdminSystemUsers();
    const newUser = Object.assign({}, data, {
      id: 'usr-sys-' + Date.now(),
      iniciales: data.iniciales || buildUserInitials(data.nombre),
      estado: data.estado || 'activo'
    });
    systemUsers.push(newUser);
    setItem(KEYS.ADMIN_SYSTEM_USERS, systemUsers);
    return newUser;
  }

  function updateAdminSystemUser(id, updates) {
    const systemUsers = getAdminSystemUsers();
    const index = systemUsers.findIndex(function (item) {
      return item.id === id;
    });

    if (index === -1) {
      return null;
    }

    const merged = Object.assign({}, systemUsers[index], updates);
    if (updates.nombre && !updates.iniciales) {
      merged.iniciales = buildUserInitials(updates.nombre);
    }
    systemUsers[index] = merged;
    setItem(KEYS.ADMIN_SYSTEM_USERS, systemUsers);
    return systemUsers[index];
  }

  function deactivateAdminSystemUser(id) {
    return updateAdminSystemUser(id, { estado: 'inactivo' });
  }

  function buildUserInitials(nombre) {
    const parts = (nombre || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '??';
    }
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  function exportCases() {
    const data = JSON.stringify(getCases(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'casos-fpqrs-' + new Date().toISOString().slice(0, 10) + '.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  return {
    initCases: initCases,
    initServices: initServices,
    initAll: initAll,
    getCategories: getCategories,
    getUsers: getUsers,
    getCases: getCases,
    getCaseById: getCaseById,
    createCase: createCase,
    updateCase: updateCase,
    deleteCase: deleteCase,
    getAnnulledCaseIds: getAnnulledCaseIds,
    isCaseAnnulled: isCaseAnnulled,
    markCaseAnnulled: markCaseAnnulled,
    unmarkCaseAnnulled: unmarkCaseAnnulled,
    addObservation: addObservation,
    addHistorialEntry: addHistorialEntry,
    getServices: getServices,
    getServiceById: getServiceById,
    createService: createService,
    updateService: updateService,
    deactivateService: deactivateService,
    getAdminCategories: getAdminCategories,
    getAdminCategoryById: getAdminCategoryById,
    createAdminCategory: createAdminCategory,
    updateAdminCategory: updateAdminCategory,
    deactivateAdminCategory: deactivateAdminCategory,
    getAdminSubcategories: getAdminSubcategories,
    getAdminSubcategoryById: getAdminSubcategoryById,
    createAdminSubcategory: createAdminSubcategory,
    updateAdminSubcategory: updateAdminSubcategory,
    deactivateAdminSubcategory: deactivateAdminSubcategory,
    getAdminAssignees: getAdminAssignees,
    getAdminAssigneeById: getAdminAssigneeById,
    getAdminAssigneeByName: getAdminAssigneeByName,
    createAdminAssignee: createAdminAssignee,
    updateAdminAssignee: updateAdminAssignee,
    deactivateAdminAssignee: deactivateAdminAssignee,
    getAdminCaseTypes: getAdminCaseTypes,
    getAdminCaseTypeById: getAdminCaseTypeById,
    createAdminCaseType: createAdminCaseType,
    updateAdminCaseType: updateAdminCaseType,
    deactivateAdminCaseType: deactivateAdminCaseType,
    getAdminIdTypes: getAdminIdTypes,
    getAdminIdTypeById: getAdminIdTypeById,
    createAdminIdType: createAdminIdType,
    updateAdminIdType: updateAdminIdType,
    deactivateAdminIdType: deactivateAdminIdType,
    getAdminCaseStates: getAdminCaseStates,
    getAdminCaseStateById: getAdminCaseStateById,
    createAdminCaseState: createAdminCaseState,
    updateAdminCaseState: updateAdminCaseState,
    deactivateAdminCaseState: deactivateAdminCaseState,
    getAdminPriorities: getAdminPriorities,
    getAdminPriorityById: getAdminPriorityById,
    createAdminPriority: createAdminPriority,
    updateAdminPriority: updateAdminPriority,
    deactivateAdminPriority: deactivateAdminPriority,
    getAdminCategoryPriorities: getAdminCategoryPriorities,
    getAdminCategoryPriorityById: getAdminCategoryPriorityById,
    createAdminCategoryPriority: createAdminCategoryPriority,
    updateAdminCategoryPriority: updateAdminCategoryPriority,
    deactivateAdminCategoryPriority: deactivateAdminCategoryPriority,
    getAdminCauseTypes: getAdminCauseTypes,
    getAdminCauseTypeById: getAdminCauseTypeById,
    createAdminCauseType: createAdminCauseType,
    updateAdminCauseType: updateAdminCauseType,
    deactivateAdminCauseType: deactivateAdminCauseType,
    getAdminSolutionTypes: getAdminSolutionTypes,
    getAdminSolutionTypeById: getAdminSolutionTypeById,
    createAdminSolutionType: createAdminSolutionType,
    updateAdminSolutionType: updateAdminSolutionType,
    deactivateAdminSolutionType: deactivateAdminSolutionType,
    getAdminSystemUsers: getAdminSystemUsers,
    getAdminSystemUserById: getAdminSystemUserById,
    createAdminSystemUser: createAdminSystemUser,
    updateAdminSystemUser: updateAdminSystemUser,
    deactivateAdminSystemUser: deactivateAdminSystemUser,
    exportCases: exportCases,
    generateRadicado: generateRadicado,
    fetchJson: fetchJson
  };
})();
