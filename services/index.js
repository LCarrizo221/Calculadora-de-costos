// Exportar todos los servicios de manera organizada
export * from './firestoreService.js';
export * from './facturaProcessorService.js';
export * from './firebaseConfig.js';
export * from './geminiConfig.js';
export * from './ocrService.js';
export * from './deployConfig.js';

// Re-exportar servicios específicos para facilitar el uso
export { 
  insumoService, 
  facturaService, 
  productoTerminadoService, 
  tagService, 
  proveedorService 
} from './firestoreService.js';

export { facturaProcessorService } from './facturaProcessorService.js';

// Exportar servicios de monitoreo automático
export { 
  GestorMonitoreoFacturas,
  ejemploUsoCompleto,
  iniciarSistemaProduccion,
  iniciarSistemaAltaActividad
} from './ejemploImplementacionMonitoreo.js';

export {
  CONFIGURACION_MONITOREO,
  CONFIGURACIONES_ENTORNO,
  obtenerConfiguracionEntorno,
  validarConfiguracion
} from './configuracionMonitoreo.js';
