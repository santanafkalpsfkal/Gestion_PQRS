/**
 * Base de conocimiento del chat — Demo Sistema PQRS
 */
const VIRTUALITO_CHAT_KNOWLEDGE = {
  global: [
    {
      keywords: ['hola', 'hey', 'buenas', 'saludos'],
      answer:
        '¡Hola! Soy Virtualito, especialista en Atención al Ciudadano. Puedo explicarte módulos PQRS, roles, SLA y beneficios de SCKora Systems.'
    },
    {
      keywords: ['quien eres', 'quién eres', 'virtualito', 'asistente'],
      answer:
        'Soy Virtualito, el asistente oficial de SCKora Systems. En este demo actúo como especialista en Atención al Ciudadano.'
    },
    {
      keywords: ['sckora', 'empresa', 'desarrollado', 'quién hizo'],
      answer:
        'SCKora Systems desarrolla soluciones completamente personalizadas para cada organización, incluyendo sistemas PQRS para entidades públicas y privadas.'
    },
    {
      keywords: ['pqrs', 'peticion', 'petición', 'queja', 'reclamo', 'sugerencia'],
      answer:
        'Este sistema permite centralizar toda la gestión de Peticiones, Quejas, Reclamos y Sugerencias con trazabilidad y control de tiempos.'
    },
    {
      keywords: ['sla', 'tiempo', 'vencimiento', 'plazo'],
      answer:
        'Los tiempos de respuesta pueden controlarse mediante acuerdos de nivel de servicio (SLA) con semáforos e indicadores.'
    },
    {
      keywords: ['ciudadano', 'funcionario', 'administrador', 'rol', 'roles', 'permiso'],
      answer:
        'Hay tres roles demo: Ciudadano (registro y consulta), Funcionario (gestión interna) y Administrador (configuración, usuarios y reportes).'
    },
    {
      keywords: ['login', 'acceso', 'credencial', 'contraseña', 'demo'],
      answer:
        'En el login usa las cuentas demo. El acceso es simulado: valida credenciales, consulta permisos y prepara el panel.'
    },
    {
      keywords: ['benefici', 'ventaja', 'para qué', 'adapt'],
      answer:
        'Puede adaptarse para alcaldías, universidades, hospitales, empresas privadas y entidades públicas.'
    },
    {
      keywords: ['integracion', 'integración', 'notificacion', 'notificación', 'firma', 'aprobacion'],
      answer:
        'También es posible integrar notificaciones automáticas, firmas electrónicas y flujos de aprobación.'
    },
    {
      keywords: ['simula', 'guardar', 'eliminar', 'exportar', 'enviar', 'base de datos'],
      answer:
        'Las acciones de este demo están simuladas. En la versión comercial la información se almacena en base de datos.'
    },
    {
      keywords: ['tutorial', 'recorrido', 'guia', 'guía', 'tour'],
      answer:
        'El recorrido explica módulos por categorías, no cada botón. Si ya lo terminaste, explora libremente o pregúntame.'
    },
    {
      keywords: ['plan', 'cotiz', 'precio', 'contratar', 'contacto'],
      answer:
        'SCKora Systems ofrece soluciones a medida según módulos, usuarios e integraciones. Este es un Demo Oficial para evaluación.'
    },
    {
      keywords: ['naveg', 'menú', 'menu', 'dónde', 'donde', 'modulo', 'módulo'],
      answer:
        'Usa el menú lateral: Operación (bandeja, registro, métricas) y Administración (auditoría y parametrización según tu rol).'
    }
  ],
  pages: {
    inbox: [
      {
        keywords: ['bandeja', 'caso', 'filtro', 'prioridad', 'estado'],
        answer:
          'La bandeja concentra las solicitudes activas. Puedes filtrar por estado, prioridad y SLA para priorizar la atención.'
      }
    ],
    metrics: [
      {
        keywords: ['indicador', 'kpi', 'dashboard', 'estadistica', 'estadística'],
        answer:
          'El dashboard resume volumen, vencimientos y cierres. Ideal para supervisión operativa en tiempo casi real.'
      }
    ],
    analytics: [
      {
        keywords: ['reporte', 'grafico', 'gráfico', 'analisis', 'análisis'],
        answer:
          'Analítica muestra tendencias de gestión y cumplimiento. En producción se conecta a datos reales de la entidad.'
      }
    ],
    'fpqrs-form': [
      {
        keywords: ['formulario', 'registrar', 'ciudadano', 'solicitud'],
        answer:
          'El formulario ciudadano captura identidad, tipo de solicitud y descripción. Es el canal público del sistema.'
      }
    ],
    services: [
      {
        keywords: ['parametro', 'parámetro', 'catalogo', 'catálogo', 'config'],
        answer:
          'La parametrización define catálogos base: servicios, categorías, estados y más, sin tocar código.'
      }
    ],
    assignees: [
      {
        keywords: ['responsable', 'asignar', 'dependencia', 'funcionario'],
        answer:
          'Los responsables reciben casos según dependencia y reglas de asignación configuradas.'
      }
    ],
    'case-detail': [
      {
        keywords: ['historial', 'adjunto', 'responder', 'cerrar', 'documento'],
        answer:
          'En el detalle gestionas respuestas, adjuntos y cierre con trazabilidad completa del caso.'
      }
    ]
  }
};
