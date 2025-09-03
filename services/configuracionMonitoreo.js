/**
 * Configuración para el monitoreo automático de facturas
 */

export const CONFIGURACION_MONITOREO = {
  // Intervalos de procesamiento (en milisegundos)
  INTERVALOS: {
    REVISION_RAPIDA: 15000,      // 15 segundos - Para entornos de alta actividad
    REVISION_NORMAL: 30000,      // 30 segundos - Configuración por defecto
    REVISION_LENTA: 60000,       // 1 minuto - Para entornos de baja actividad
    REVISION_NOCTURNA: 300000,   // 5 minutos - Para horarios nocturnos
    REVISION_DIARIA: 86400000    // 24 horas - Para mantenimiento
  },

  // Configuración de notificaciones
  NOTIFICACIONES: {
    HABILITAR_SONIDOS: true,
    HABILITAR_TOAST: true,
    HABILITAR_EMAIL: false,
    HABILITAR_PUSH: false
  },

  // Configuración de procesamiento
  PROCESAMIENTO: {
    MAX_FACTURAS_POR_LOTE: 50,   // Máximo de facturas a procesar en un lote
    REINTENTOS_ERROR: 3,         // Número de reintentos en caso de error
    TIMEOUT_PROCESAMIENTO: 30000, // Timeout para procesamiento individual (30s)
    HABILITAR_PROCESAMIENTO_PARALELO: false // Procesar múltiples facturas simultáneamente
  },

  // Configuración de sincronización de stock
  STOCK: {
    SINCRONIZACION_AUTOMATICA: true,
    INTERVALO_SINCRONIZACION: 300000, // 5 minutos
    VERIFICAR_DUPLICADOS: true,
    ACTUALIZAR_PRECIOS: true,
    MANTENER_HISTORIAL: true
  },

  // Configuración de horarios de actividad
  HORARIOS: {
    HORA_INICIO_ACTIVIDAD: 8,    // 8:00 AM
    HORA_FIN_ACTIVIDAD: 20,      // 8:00 PM
    INTERVALO_ACTIVO: 30000,     // 30 segundos durante horario activo
    INTERVALO_INACTIVO: 300000,  // 5 minutos durante horario inactivo
    PAUSA_NOCTURNA: true,        // Pausar procesamiento durante la noche
    HORA_INICIO_PAUSA: 22,       // 10:00 PM
    HORA_FIN_PAUSA: 6            // 6:00 AM
  },

  // Configuración de logs y auditoría
  LOGS: {
    NIVEL: 'INFO', // DEBUG, INFO, WARN, ERROR
    HABILITAR_LOGS_DETALLADOS: true,
    MANTENER_HISTORIAL_LOGS: true,
    MAX_LOGS_EN_MEMORIA: 1000,
    EXPORTAR_LOGS: false
  },

  // Configuración de rendimiento
  RENDIMIENTO: {
    MAX_CONCURRENTE: 5,          // Máximo de operaciones concurrentes
    LIMPIAR_CACHE_CADA: 3600000, // Limpiar cache cada hora
    COMPRIMIR_DATOS: false,      // Comprimir datos en memoria
    OPTIMIZAR_QUERIES: true      // Optimizar consultas a Firestore
  }
};

/**
 * Configuraciones predefinidas para diferentes entornos
 */
export const CONFIGURACIONES_ENTORNO = {
  DESARROLLO: {
    ...CONFIGURACION_MONITOREO,
    INTERVALOS: {
      ...CONFIGURACION_MONITOREO.INTERVALOS,
      REVISION_NORMAL: 10000 // 10 segundos para desarrollo
    },
    LOGS: {
      ...CONFIGURACION_MONITOREO.LOGS,
      NIVEL: 'DEBUG',
      HABILITAR_LOGS_DETALLADOS: true
    }
  },

  PRODUCCION: {
    ...CONFIGURACION_MONITOREO,
    INTERVALOS: {
      ...CONFIGURACION_MONITOREO.INTERVALOS,
      REVISION_NORMAL: 60000 // 1 minuto para producción
    },
    LOGS: {
      ...CONFIGURACION_MONITOREO.LOGS,
      NIVEL: 'WARN',
      HABILITAR_LOGS_DETALLADOS: false
    },
    NOTIFICACIONES: {
      ...CONFIGURACION_MONITOREO.NOTIFICACIONES,
      HABILITAR_SONIDOS: false
    }
  },

  ALTA_ACTIVIDAD: {
    ...CONFIGURACION_MONITOREO,
    INTERVALOS: {
      ...CONFIGURACION_MONITOREO.INTERVALOS,
      REVISION_NORMAL: 10000 // 10 segundos para alta actividad
    },
    PROCESAMIENTO: {
      ...CONFIGURACION_MONITOREO.PROCESAMIENTO,
      MAX_FACTURAS_POR_LOTE: 100,
      HABILITAR_PROCESAMIENTO_PARALELO: true
    },
    RENDIMIENTO: {
      ...CONFIGURACION_MONITOREO.RENDIMIENTO,
      MAX_CONCURRENTE: 10
    }
  }
};

/**
 * Obtiene la configuración según el entorno
 * @param {string} entorno - Entorno deseado
 * @returns {Object} Configuración del entorno
 */
export function obtenerConfiguracionEntorno(entorno = 'NORMAL') {
  switch (entorno.toUpperCase()) {
    case 'DESARROLLO':
      return CONFIGURACIONES_ENTORNO.DESARROLLO;
    case 'PRODUCCION':
      return CONFIGURACIONES_ENTORNO.PRODUCCION;
    case 'ALTA_ACTIVIDAD':
      return CONFIGURACIONES_ENTORNO.ALTA_ACTIVIDAD;
    default:
      return CONFIGURACION_MONITOREO;
  }
}

/**
 * Valida la configuración del monitoreo
 * @param {Object} config - Configuración a validar
 * @returns {Object} Resultado de la validación
 */
export function validarConfiguracion(config) {
  const errores = [];
  const advertencias = [];

  // Validar intervalos
  if (config.INTERVALOS.REVISION_RAPIDA < 5000) {
    errores.push('El intervalo de revisión rápida no puede ser menor a 5 segundos');
  }

  if (config.INTERVALOS.REVISION_NORMAL < 10000) {
    errores.push('El intervalo de revisión normal no puede ser menor a 10 segundos');
  }

  // Validar límites de procesamiento
  if (config.PROCESAMIENTO.MAX_FACTURAS_POR_LOTE > 200) {
    advertencias.push('Procesar más de 200 facturas por lote puede causar timeouts');
  }

  if (config.RENDIMIENTO.MAX_CONCURRENTE > 20) {
    advertencias.push('Más de 20 operaciones concurrentes puede sobrecargar Firestore');
  }

  // Validar horarios
  if (config.HORARIOS.HORA_INICIO_ACTIVIDAD >= config.HORARIOS.HORA_FIN_ACTIVIDAD) {
    errores.push('La hora de inicio de actividad debe ser menor a la hora de fin');
  }

  return {
    valida: errores.length === 0,
    errores,
    advertencias
  };
}
