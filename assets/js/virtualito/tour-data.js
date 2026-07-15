/**
 * Product Tour inteligente por categorías — Demo Sistema PQRS
 * No explica botones sueltos: solo módulos agrupados.
 */

const VIRTUALITO_TOUR_STEPS = [
  {
    id: 'dashboard',
    route: 'metrics.html',
    element: '[data-tour="dashboard"]',
    title: '📊 Dashboard',
    message:
      'Indicadores, resumen operativo, estadísticas y actividad reciente para el seguimiento gerencial.'
  },
  {
    id: 'pqrs-inbox',
    route: 'inbox.html',
    element: '[data-tour="pqrs"]',
    title: '📋 Bandeja de Casos',
    message:
      'Consolida solicitudes activas, filtros operativos, prioridades y control de cumplimiento.'
  },
  {
    id: 'pqrs-operador',
    route: 'create-case-operator.html',
    element: '[data-tour="funcionarios"]',
    title: '🧾 Creación operativa',
    message:
      'Permite a funcionarios registrar casos manuales y enrutar solicitudes internas.'
  },
  {
    id: 'pqrs-ciudadano',
    route: 'fpqrs-form.html',
    element: '[data-tour="ciudadanos"]',
    title: '👥 Portal ciudadano',
    message:
      'Canal público para registrar PQRS con datos del solicitante y trazabilidad desde origen.'
  },
  {
    id: 'pqrs-detalle',
    route: 'case-detail.html?id=case-op-015',
    element: '[data-tour="documentos"]',
    title: '📎 Detalle y expediente',
    message:
      'Historial del caso, adjuntos, respuestas oficiales, auditoría y acciones de cierre.'
  },
  {
    id: 'reportes-analitica',
    route: 'analytics.html',
    element: '[data-tour="reportes"]',
    title: '📈 Analítica',
    message:
      'Tendencias de gestión, comportamiento de casos y lectura ejecutiva de desempeño.'
  },
  {
    id: 'reportes-exportacion',
    route: 'export-reports.html',
    element: '[data-tour="config"]',
    title: '📤 Exportación',
    message:
      'Salida de reportes e indicadores para compartir resultados y soportar comités.'
  },
  {
    id: 'auditoria',
    route: 'audit.html',
    element: '.audit-page-header',
    title: '🛡️ Auditoría',
    message:
      'Registro de eventos y cambios críticos para control, cumplimiento y trazabilidad.'
  },
  {
    id: 'config-servicios',
    route: 'services.html',
    element: '[data-tour="config"]',
    title: '🔧 Servicios',
    message:
      'Catálogo principal de servicios base sobre los que se estructura la operación PQRS.'
  },
  {
    id: 'config-categorias',
    route: 'categories.html',
    element: '.services-content',
    title: '🗂️ Categorías',
    message:
      'Clasificación macro para organizar solicitudes y facilitar reglas de enrutamiento.'
  },
  {
    id: 'config-subcategorias',
    route: 'subcategories.html',
    element: '.services-content',
    title: '🧩 Subcategorías',
    message:
      'Nivel de detalle para tipificar solicitudes y mejorar precisión en atención.'
  },
  {
    id: 'config-prioridades',
    route: 'priorities.html',
    element: '.services-content',
    title: '⏱️ Prioridades',
    message:
      'Define urgencia operativa y soporte para métricas de oportunidad y SLA.'
  },
  {
    id: 'config-prioridad-categoria',
    route: 'priorities-category.html',
    element: '.services-content',
    title: '⚖️ Prioridad por categoría',
    message:
      'Reglas de prioridad automática por tipo de caso para atención homogénea.'
  },
  {
    id: 'config-estados',
    route: 'case-states.html',
    element: '[data-tour="gestion"]',
    title: '🔄 Estados del caso',
    message:
      'Ciclo de vida de la PQRS desde recepción hasta cierre con hitos de seguimiento.'
  },
  {
    id: 'config-tipos-caso',
    route: 'case-types.html',
    element: '.services-content',
    title: '🏷️ Tipos de caso',
    message:
      'Tipologías de solicitud para análisis estadístico y trazabilidad normativa.'
  },
  {
    id: 'config-causas',
    route: 'cause-types.html',
    element: '.services-content',
    title: '🧠 Causas',
    message:
      'Identifica origen de incidencias para acciones correctivas y preventivas.'
  },
  {
    id: 'config-soluciones',
    route: 'solution-types.html',
    element: '.services-content',
    title: '✅ Soluciones',
    message:
      'Catálogo de respuestas aplicables al cierre o mitigación de cada caso.'
  },
  {
    id: 'config-documentos-id',
    route: 'id-types.html',
    element: '.services-content',
    title: '🪪 Tipos de identificación',
    message:
      'Estandariza documentos admitidos para registro y validación de ciudadanos.'
  },
  {
    id: 'config-responsables',
    route: 'assignees.html',
    element: '[data-tour="funcionarios"]',
    title: '👤 Responsables',
    message:
      'Configuración de funcionarios, dependencias y asignación operativa de casos.'
  },
  {
    id: 'config-usuarios',
    route: 'system-users.html',
    element: '.services-content',
    title: '🔐 Usuarios del sistema',
    message:
      'Gestión de cuentas, roles y permisos para gobierno y seguridad de la plataforma.'
  }
];

const VIRTUALITO_PAGE_META = {
  login: { file: 'login.html', label: 'Acceso', group: 'acceso' },
  inbox: { file: 'inbox.html', label: 'Bandeja de Casos', group: 'pqrs' },
  'case-detail': { file: 'case-detail.html', label: 'Detalle de Caso', group: 'documentos' },
  'fpqrs-form': { file: 'fpqrs-form.html', label: 'Registro PQRS', group: 'ciudadanos' },
  'create-case-operator': { file: 'create-case-operator.html', label: 'Crear Caso', group: 'pqrs' },
  metrics: { file: 'metrics.html', label: 'Métricas', group: 'dashboard' },
  analytics: { file: 'analytics.html', label: 'Analítica', group: 'reportes' },
  'export-reports': { file: 'export-reports.html', label: 'Exportar', group: 'reportes' },
  audit: { file: 'audit.html', label: 'Auditoría', group: 'config' },
  services: { file: 'services.html', label: 'Servicios', group: 'config' },
  categories: { file: 'categories.html', label: 'Categorías', group: 'gestion' },
  subcategories: { file: 'subcategories.html', label: 'Subcategorías', group: 'gestion' },
  priorities: { file: 'priorities.html', label: 'Prioridades', group: 'gestion' },
  'priorities-category': { file: 'priorities-category.html', label: 'Prioridad por categoría', group: 'gestion' },
  'case-states': { file: 'case-states.html', label: 'Estados', group: 'gestion' },
  'case-types': { file: 'case-types.html', label: 'Tipos de caso', group: 'gestion' },
  'cause-types': { file: 'cause-types.html', label: 'Causas', group: 'gestion' },
  'solution-types': { file: 'solution-types.html', label: 'Soluciones', group: 'gestion' },
  'id-types': { file: 'id-types.html', label: 'Tipos de documento', group: 'ciudadanos' },
  assignees: { file: 'assignees.html', label: 'Responsables', group: 'funcionarios' },
  'system-users': { file: 'system-users.html', label: 'Usuarios', group: 'funcionarios' }
};

const VIRTUALITO_PAGE_GUIDES = {
  login: {
    title: '🔐 Acceso',
    message: 'Ingreso simulado por rol: Ciudadano, Funcionario o Administrador.'
  },
  inbox: {
    title: '📋 Gestión de PQRS',
    message: 'Desde aquí los funcionarios pueden revisar, clasificar y responder las solicitudes recibidas.'
  },
  'case-detail': {
    title: '📎 Documentos y seguimiento',
    message: 'Detalle del caso: historial, adjuntos, respuestas y trazabilidad completa.'
  },
  'fpqrs-form': {
    title: '👥 Ciudadanos',
    message: 'Aquí se administran los datos de las personas que presentan solicitudes.'
  },
  'create-case-operator': {
    title: '📋 Alta operativa',
    message: 'Los funcionarios pueden registrar una PQRS en nombre del ciudadano.'
  },
  metrics: {
    title: '📊 Dashboard',
    message: 'Indicadores, resumen y estadísticas para monitorear la operación PQRS.'
  },
  analytics: {
    title: '📊 Reportes',
    message: 'Visualiza indicadores de gestión, tiempos de respuesta y cumplimiento de SLA.'
  },
  'export-reports': {
    title: '📤 Exportaciones',
    message: 'Exporta reportes e indicadores para análisis externos (simulado en este demo).'
  },
  audit: {
    title: '🛡️ Auditoría',
    message: 'Registro de acciones del sistema para control y trazabilidad administrativa.'
  },
  services: {
    title: '🔧 Configuración',
    message: 'Parametrización de catálogos, servicios e integraciones del sistema.'
  },
  categories: {
    title: '⚙️ Clasificación',
    message: 'Categorías que organizan el tipo de solicitud y su flujo de atención.'
  },
  subcategories: {
    title: '⚙️ Subclasificación',
    message: 'Detalle fino de clasificación vinculado a categorías y responsables.'
  },
  priorities: {
    title: '⏱️ Prioridades',
    message: 'Define la urgencia de los casos y apoya el cumplimiento de tiempos SLA.'
  },
  'priorities-category': {
    title: '⏱️ Prioridad por categoría',
    message: 'Asocia prioridades según el tipo de solicitud para una atención más precisa.'
  },
  'case-states': {
    title: '⚙️ Estados y flujos',
    message: 'Estados del ciclo de vida de una PQRS: recepción, gestión, respuesta y cierre.'
  },
  'case-types': {
    title: '⚙️ Tipos de caso',
    message: 'Tipologías PQRS (petición, queja, reclamo, sugerencia y más).'
  },
  'cause-types': {
    title: '⚙️ Causas',
    message: 'Catálogo de causas para clasificar el origen de cada solicitud.'
  },
  'solution-types': {
    title: '⚙️ Soluciones',
    message: 'Tipos de respuesta o solución aplicables al cierre del caso.'
  },
  'id-types': {
    title: '👥 Identificación',
    message: 'Tipos de documento usados en el registro de ciudadanos.'
  },
  assignees: {
    title: '👤 Funcionarios',
    message: 'Responsables de atención, dependencias y asignación de casos.'
  },
  'system-users': {
    title: '👤 Usuarios y roles',
    message: 'Administración de usuarios del sistema, roles y permisos de acceso.'
  }
};

const VIRTUALITO_SKELETON_MESSAGES = {
  inbox: 'Cargando solicitudes...',
  'case-detail': 'Obteniendo historial...',
  'fpqrs-form': 'Consultando ciudadanos...',
  'create-case-operator': 'Preparando formulario...',
  metrics: 'Preparando indicadores...',
  analytics: 'Preparando indicadores...',
  'export-reports': 'Preparando exportación...',
  audit: 'Consultando auditoría...',
  services: 'Cargando parametrización...',
  categories: 'Cargando catálogos...',
  subcategories: 'Cargando catálogos...',
  priorities: 'Cargando prioridades...',
  'priorities-category': 'Cargando prioridades...',
  'case-states': 'Cargando flujos...',
  'case-types': 'Cargando tipologías...',
  'cause-types': 'Cargando catálogos...',
  'solution-types': 'Cargando catálogos...',
  'id-types': 'Consultando ciudadanos...',
  assignees: 'Consultando funcionarios...',
  'system-users': 'Consultando usuarios...',
  login: 'Preparando acceso...',
  default: 'Cargando módulo...'
};

function virtualitoResolvePageKey(pathname) {
  const file = (pathname || window.location.pathname).split('/').pop() || '';
  const key = file.replace(/\.html$/i, '') || 'login';
  if (VIRTUALITO_PAGE_META[key]) return key;
  if (key === 'index') return 'login';
  return key;
}
