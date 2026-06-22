window.FPQRS_CASE_DETAIL_RECORDS = [
  {
    "id": "case-op-015",
    "fechaRadicacion": "04/05/2026 18:00",
    "canal": "App Móvil",
    "descripcion": "Pago PSE por $2.350.000 al banco Davivienda no fue acreditado. Código: PSE-20260503-8847.",
    "tipoIdentificacion": "CC",
    "numeroIdentificacion": "71456023",
    "correo": "jl.patino@empresa.com.co",
    "celular": "3209876543",
    "direccion": "Av El Poblado #12-45, Medellín",
    "responsableArea": "Operaciones Financieras",
    "responsableCompleto": "Rodrigo Esteban Muñoz / Operaciones Financieras",
    "responsableActual": { "nombre": "Rodrigo Esteban Muñoz", "iniciales": "RM", "cargo": "Analista de Pagos Electrónicos", "area": "Operaciones Financieras" },
    "operadoresLista": [
      { "id": "op-vo", "nombre": "Valentina Ospina Ríos", "iniciales": "VO", "cargo": "Coordinadora de Operaciones", "area": "Operaciones Financieras" },
      { "id": "op-cm", "nombre": "Carlos Andrés Moreno", "iniciales": "CM", "cargo": "Analista de Pagos Electrónicos", "area": "Operaciones Financieras" },
      { "id": "op-dr", "nombre": "Diana Carolina Ríos", "iniciales": "DR", "cargo": "Especialista FPQRS", "area": "Operaciones Financieras" },
      { "id": "op-jc", "nombre": "Jorge Iván Castillo", "iniciales": "JC", "cargo": "Analista de Atención", "area": "Atención al Asociado" },
      { "id": "op-pa", "nombre": "Patricia Inés Agudelo", "iniciales": "PA", "cargo": "Supervisora de Servicio", "area": "Atención al Asociado" },
      { "id": "op-iz", "nombre": "Iván Darío Zapata", "iniciales": "IZ", "cargo": "Especialista Canales Digitales", "area": "Canales Digitales" },
      { "id": "op-ag", "nombre": "Andrés Felipe Gómez", "iniciales": "AG", "cargo": "Analista de Plataformas", "area": "Canales Digitales" }
    ],
    "slaAplicado": "4h",
    "fechaLimiteSla": "05/05/2026 03:00",
    "tipoCausa": "Falla en pasarela de pago PSE",
    "slaExpiradoEl": "05/05/2026 03:00",
    "comentariosCount": 3,
    "adjuntosCount": 3,
    "historialCount": 19,
    "respuestasCount": 1,
    "comentarios": [
      { "id": "com-001", "autor": "Jorge Iván Castillo", "iniciales": "JC", "fecha": "04/05/2026 18:50", "ip": "190.24.135.78", "visibilidad": "interno", "texto": "Caso asignado a Operaciones Financieras. Se valida radicación desde App Móvil con comprobante de pago adjunto." },
      { "id": "com-002", "autor": "Rodrigo Esteban Muñoz", "iniciales": "RM", "fecha": "04/05/2026 19:05", "ip": "190.24.135.78", "visibilidad": "visible", "texto": "Estimado asociado, estamos verificando su transacción PSE-20260503-8847 con la entidad bancaria Davivienda. Le informaremos el resultado en un plazo máximo de 4 horas hábiles." },
      { "id": "com-003", "autor": "Rodrigo Esteban Muñoz", "iniciales": "RM", "fecha": "05/05/2026 09:15", "ip": "190.24.135.78", "visibilidad": "interno", "texto": "Se solicitó al proveedor PSE el estado de la transacción. Pendiente respuesta del banco receptor." }
    ],
    "adjuntos": [
      { "id": "adj-001", "nombre": "comprobante_pago.pdf", "fecha": "04/05/2026 18:00", "tamano": "1.2 MB", "subidoPor": "Asociado", "tipo": "soporte" },
      { "id": "adj-002", "nombre": "extracto_cuenta_mayo.pdf", "fecha": "05/05/2026 10:12", "tamano": "856 KB", "subidoPor": "Asociado", "tipo": "soporte" },
      { "id": "adj-003", "nombre": "captura_app_pago.png", "fecha": "05/05/2026 10:15", "tamano": "324 KB", "subidoPor": "Asociado", "tipo": "prueba" }
    ],
    "historial": [
      { "id": "hist-019", "tipo": "modif_cierre", "accion": "Modificación de cierre", "fecha": "08/05/2026 09:30", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Se actualizaron los datos de cierre tras validación final con el proveedor PSE.", "modifCierre": { "causaAnterior": "Error en referencia de pago PSE", "causaNueva": "Falla en pasarela de pago PSE", "solucionAnterior": "Acreditación manual del pago PSE", "solucionNueva": "Emisión de comprobante de pago PSE" } },
      { "id": "hist-018", "tipo": "respuesta", "accion": "Respuesta al asociado", "fecha": "07/05/2026 16:45", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Respuesta formal enviada al asociado sobre la acreditación del pago PSE.", "respuestaTexto": "Estimado Jorge Luis Patiño Restrepo, confirmamos que su pago PSE por $2.350.000 (código PSE-20260503-8847) fue acreditado correctamente en su cuenta. Adjuntamos el comprobante de respuesta para su archivo." },
      { "id": "hist-017", "tipo": "comentario", "accion": "Comentario interno", "fecha": "07/05/2026 11:20", "usuario": "Valentina Ospina Ríos", "rol": "Supervisor", "iniciales": "VO", "detalle": "Comentario de seguimiento interno registrado en el caso.", "comentarioTexto": "El proveedor PSE confirmó la acreditación. Pendiente generar respuesta formal al asociado y cerrar el caso." },
      { "id": "hist-016", "tipo": "estado", "accion": "Cambio de estado", "fecha": "07/05/2026 10:15", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "El estado del caso fue actualizado tras confirmación del banco receptor.", "transicionEstado": { "anterior": "En Gestión", "nuevo": "Respondido" } },
      { "id": "hist-015", "tipo": "adjunto_cargado", "accion": "Adjunto cargado", "fecha": "06/05/2026 18:30", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Se cargó un documento de soporte al expediente del caso.", "adjuntoNombre": "comprobante_pse_20260503.pdf", "adjuntoTamano": "1.2 MB" },
      { "id": "hist-014", "tipo": "observacion", "accion": "Observación registrada", "fecha": "06/05/2026 15:45", "usuario": "Patricia Inés Agudelo", "rol": "Supervisor", "iniciales": "PA", "detalle": "Observación de seguimiento registrada por supervisión.", "observacionTexto": "Revisión de prioridad crítica en curso. Se solicita cierre en las próximas 4 horas hábiles." },
      { "id": "hist-013", "tipo": "prioridad", "accion": "Cambio de prioridad", "fecha": "06/05/2026 14:00", "usuario": "Patricia Inés Agudelo", "rol": "Supervisor", "iniciales": "PA", "detalle": "La prioridad del caso fue elevada por vencimiento de SLA.", "transicionPrioridad": { "anterior": "Media", "nuevo": "Crítica", "slaAnterior": "24 horas hábiles", "slaNuevo": "4 horas hábiles" } },
      { "id": "hist-012", "tipo": "reasignacion", "accion": "Caso reasignado", "fecha": "06/05/2026 08:20", "usuario": "Patricia Inés Agudelo", "rol": "Supervisor", "iniciales": "PA", "detalle": "Transferencia de responsabilidad por escalamiento operativo.", "flujoReasignacion": { "desde": "Valentina Ospina Ríos", "hacia": "Rodrigo Esteban Muñoz", "motivo": "Escalamiento por vencimiento de SLA y carga de trabajo del área." } },
      { "id": "hist-011", "tipo": "comentario", "accion": "Comentario interno", "fecha": "05/05/2026 16:30", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Nota interna sobre documentación recibida del asociado.", "comentarioTexto": "El asociado adjuntó extracto bancario de mayo. Se contrastará con el reporte del proveedor PSE." },
      { "id": "hist-010", "tipo": "adjunto", "accion": "Adjunto recibido", "fecha": "05/05/2026 16:20", "usuario": "Jorge Luis Patiño Restrepo", "rol": "Asociado", "iniciales": "JP", "detalle": "El asociado cargó un documento de soporte desde la App Móvil.", "adjuntoNombre": "extracto_cuenta_mayo.pdf", "adjuntoTamano": "856 KB" },
      { "id": "hist-009", "tipo": "estado", "accion": "Cambio de estado", "fecha": "05/05/2026 14:00", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Estado actualizado mientras se espera información adicional del asociado.", "transicionEstado": { "anterior": "En Gestión", "nuevo": "Pendiente de Información" } },
      { "id": "hist-008", "tipo": "comentario", "accion": "Comentario interno", "fecha": "05/05/2026 11:40", "usuario": "Valentina Ospina Ríos", "rol": "Supervisor", "iniciales": "VO", "detalle": "Comentario de validación con el asociado.", "comentarioTexto": "Se contactó al asociado para confirmar datos de la transacción PSE-20260503-8847. Pendiente extracto bancario." },
      { "id": "hist-007", "tipo": "observacion", "accion": "Observación registrada", "fecha": "05/05/2026 09:15", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "Observación operativa sobre consulta al proveedor.", "observacionTexto": "Consulta enviada al proveedor PSE sobre el estado de la transacción. Pendiente respuesta del banco receptor Davivienda." },
      { "id": "hist-006", "tipo": "estado", "accion": "SLA vencido", "fecha": "05/05/2026 03:00", "usuario": "Sistema", "rol": "Sistema", "iniciales": "SI", "detalle": "El plazo de atención del caso expiró sin cierre.", "transicionEstado": { "anterior": "En Gestión", "nuevo": "SLA Vencido" } },
      { "id": "hist-005", "tipo": "adjunto", "accion": "Adjunto recibido", "fecha": "04/05/2026 20:45", "usuario": "Jorge Luis Patiño Restrepo", "rol": "Asociado", "iniciales": "JP", "detalle": "Comprobante de pago cargado al radicar el caso.", "adjuntoNombre": "comprobante_pago.pdf", "adjuntoTamano": "1.2 MB" },
      { "id": "hist-004", "tipo": "estado", "accion": "Cambio de estado", "fecha": "04/05/2026 20:30", "usuario": "Rodrigo Esteban Muñoz", "rol": "Operador", "iniciales": "RM", "detalle": "El caso pasó a gestión activa por el operador asignado.", "transicionEstado": { "anterior": "Radicado", "nuevo": "En Gestión" } },
      { "id": "hist-003", "tipo": "comentario", "accion": "Comentario interno", "fecha": "04/05/2026 19:10", "usuario": "Jorge Iván Castillo", "rol": "Operador", "iniciales": "JC", "detalle": "Nota inicial de asignación al área de operaciones.", "comentarioTexto": "Caso asignado a Operaciones Financieras. Se valida radicación desde App Móvil con comprobante de pago adjunto." },
      { "id": "hist-002", "tipo": "asignacion", "accion": "Asignación automática", "fecha": "04/05/2026 17:55", "usuario": "Sistema", "rol": "Sistema", "iniciales": "SI", "detalle": "El caso fue asignado automáticamente al operador responsable.", "flujoReasignacion": { "desde": "Sin asignar", "hacia": "Rodrigo Esteban Muñoz", "motivo": "Regla automática — Operaciones Financieras / Pagos PSE" } },
      { "id": "hist-001", "tipo": "creacion", "accion": "Caso radicado", "fecha": "04/05/2026 17:50", "usuario": "Jorge Luis Patiño Restrepo", "rol": "Asociado", "iniciales": "JP", "detalle": "Registro inicial del caso PSE vía App Móvil. Código de transacción: PSE-20260503-8847." }
    ],
    "respuestas": [
      { "id": "resp-001", "asunto": "Respuesta enviada", "texto": "PSE requiere soporte adicional del asociado: comprobante de pago y pantallazos.", "fecha": "04/05/2026 20:15", "autor": "Rodrigo Esteban Muñoz", "para": "jl.patino@empresa.com.co" }
    ],
    "areasReasignacion": [
      { "id": "area-op-fin", "nombre": "Operaciones Financieras", "operadores": ["Rodrigo Esteban Muñoz", "Valentina Ospina Ríos", "Carlos Andrés Moreno", "Diana Carolina Ríos"] },
      { "id": "area-atencion", "nombre": "Atención al Asociado", "operadores": ["Valentina Ospina Ríos", "Patricia Inés Agudelo", "Jorge Iván Castillo"] },
      { "id": "area-canales", "nombre": "Canales Digitales", "operadores": ["Iván Darío Zapata", "Andrés Felipe Gómez"] }
    ]
  }
];
