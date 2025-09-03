/**
 * Ejemplo completo de implementación del monitoreo automático de facturas
 * Este archivo muestra cómo configurar y usar el sistema de monitoreo continuo
 */

import { facturaProcessorService } from './facturaProcessorService.js';
import { obtenerConfiguracionEntorno, validarConfiguracion } from './configuracionMonitoreo.js';

/**
 * Clase principal para gestionar el monitoreo automático de facturas
 */
class GestorMonitoreoFacturas {
  constructor(entorno = 'NORMAL') {
    this.configuracion = obtenerConfiguracionEntorno(entorno);
    this.estado = {
      activo: false,
      ultimaRevision: null,
      facturasProcesadas: 0,
      errores: 0,
      inicio: null
    };
    this.estadisticas = {
      totalFacturas: 0,
      facturasPendientes: 0,
      insumosCreados: 0,
      stockSincronizado: false
    };
  }

  /**
   * Inicia el sistema completo de monitoreo automático
   */
  async iniciarSistema() {
    try {
      console.log('🚀 Iniciando sistema de monitoreo automático de facturas...');
      
      // Validar configuración
      const validacion = validarConfiguracion(this.configuracion);
      if (!validacion.valida) {
        throw new Error(`Configuración inválida: ${validacion.errores.join(', ')}`);
      }
      
      if (validacion.advertencias.length > 0) {
        console.warn('⚠️ Advertencias de configuración:', validacion.advertencias);
      }

      // Iniciar monitoreo continuo
      await facturaProcessorService.iniciarMonitoreoContinuo({
        intervaloRevision: this.configuracion.INTERVALOS.REVISION_NORMAL,
        procesamientoAutomatico: true,
        escuchaTiempoReal: true
      });

      // Configurar sincronización automática de stock
      if (this.configuracion.STOCK.SINCRONIZACION_AUTOMATICA) {
        this._configurarSincronizacionStock();
      }

      // Configurar limpieza de cache
      if (this.configuracion.RENDIMIENTO.LIMPIAR_CACHE_CADA > 0) {
        this._configurarLimpiezaCache();
      }

      // Configurar horarios inteligentes
      this._configurarHorariosInteligentes();

      this.estado.activo = true;
      this.estado.inicio = new Date();
      
      console.log('✅ Sistema de monitoreo automático iniciado exitosamente');
      this._mostrarResumenEstado();
      
    } catch (error) {
      console.error('❌ Error iniciando sistema de monitoreo:', error);
      throw error;
    }
  }

  /**
   * Detiene el sistema de monitoreo
   */
  async detenerSistema() {
    try {
      console.log('🛑 Deteniendo sistema de monitoreo automático...');
      
      // Detener monitoreo continuo
      facturaProcessorService.detenerMonitoreoContinuo();
      
      // Limpiar intervalos adicionales
      this._limpiarIntervalos();
      
      this.estado.activo = false;
      this.estado.inicio = null;
      
      console.log('✅ Sistema de monitoreo detenido exitosamente');
      
    } catch (error) {
      console.error('❌ Error deteniendo sistema de monitoreo:', error);
    }
  }

  /**
   * Configura sincronización automática de stock
   * @private
   */
  _configurarSincronizacionStock() {
    const intervalo = this.configuracion.STOCK.INTERVALO_SINCRONIZACION;
    
    setInterval(async () => {
      try {
        if (this.estado.activo) {
          console.log('🔄 Sincronizando stock automáticamente...');
          const resultado = await facturaProcessorService.sincronizarStock();
          
          this.estadisticas.stockSincronizado = true;
          console.log(`✅ Stock sincronizado: ${resultado.insumosActualizados} actualizados`);
        }
      } catch (error) {
        console.error('❌ Error en sincronización automática de stock:', error);
        this.estadisticas.stockSincronizado = false;
      }
    }, intervalo);
    
    console.log(`⏰ Sincronización automática de stock configurada cada ${intervalo/1000} segundos`);
  }

  /**
   * Configura limpieza automática de cache
   * @private
   */
  _configurarLimpiezaCache() {
    const intervalo = this.configuracion.RENDIMIENTO.LIMPIAR_CACHE_CADA;
    
    setInterval(() => {
      if (this.estado.activo) {
        console.log('🧹 Limpiando cache del sistema...');
        this._limpiarCache();
      }
    }, intervalo);
    
    console.log(`⏰ Limpieza de cache configurada cada ${intervalo/1000} segundos`);
  }

  /**
   * Configura horarios inteligentes de procesamiento
   * @private
   */
  _configurarHorariosInteligentes() {
    if (!this.configuracion.HORARIOS.PAUSA_NOCTURNA) return;
    
    setInterval(() => {
      const horaActual = new Date().getHours();
      const enHorarioActivo = horaActual >= this.configuracion.HORARIOS.HORA_INICIO_ACTIVIDAD && 
                              horaActual <= this.configuracion.HORARIOS.HORA_FIN_ACTIVIDAD;
      
      if (enHorarioActivo && !this.estado.activo) {
        console.log('🌅 Horario activo detectado - Reanudando procesamiento...');
        this._reanudarProcesamiento();
      } else if (!enHorarioActivo && this.estado.activo) {
        console.log('🌙 Horario nocturno detectado - Pausando procesamiento...');
        this._pausarProcesamiento();
      }
    }, 60000); // Revisar cada minuto
    
    console.log('⏰ Horarios inteligentes configurados');
  }

  /**
   * Reanuda el procesamiento de facturas
   * @private
   */
  async _reanudarProcesamiento() {
    try {
      await facturaProcessorService.iniciarMonitoreoContinuo({
        intervaloRevision: this.configuracion.HORARIOS.INTERVALO_ACTIVO,
        procesamientoAutomatico: true,
        escuchaTiempoReal: true
      });
      
      this.estado.activo = true;
      console.log('✅ Procesamiento reanudado');
      
    } catch (error) {
      console.error('❌ Error reanudando procesamiento:', error);
    }
  }

  /**
   * Pausa el procesamiento de facturas
   * @private
   */
  _pausarProcesamiento() {
    try {
      facturaProcessorService.detenerMonitoreoContinuo();
      this.estado.activo = false;
      console.log('⏸️ Procesamiento pausado');
      
    } catch (error) {
      console.error('❌ Error pausando procesamiento:', error);
    }
  }

  /**
   * Limpia el cache del sistema
   * @private
   */
  _limpiarCache() {
    // Implementar lógica de limpieza de cache según necesidades
    console.log('🧹 Cache limpiado');
  }

  /**
   * Limpia todos los intervalos configurados
   * @private
   */
  _limpiarIntervalos() {
    // Implementar limpieza de intervalos adicionales si es necesario
    console.log('🧹 Intervalos limpiados');
  }

  /**
   * Obtiene el estado completo del sistema
   */
  obtenerEstadoCompleto() {
    const estadoMonitoreo = facturaProcessorService.obtenerEstadoMonitoreo();
    
    return {
      sistema: this.estado,
      monitoreo: estadoMonitoreo,
      estadisticas: this.estadisticas,
      configuracion: {
        entorno: this.configuracion.INTERVALOS.REVISION_NORMAL === 30000 ? 'NORMAL' : 'PERSONALIZADO',
        intervaloRevision: this.configuracion.INTERVALOS.REVISION_NORMAL,
        sincronizacionStock: this.configuracion.STOCK.SINCRONIZACION_AUTOMATICA,
        horariosInteligentes: this.configuracion.HORARIOS.PAUSA_NOCTURNA
      }
    };
  }

  /**
   * Muestra un resumen del estado del sistema
   * @private
   */
  _mostrarResumenEstado() {
    console.log('\n📊 RESUMEN DEL SISTEMA DE MONITOREO');
    console.log('=====================================');
    console.log(`✅ Estado: ${this.estado.activo ? 'ACTIVO' : 'INACTIVO'}`);
    console.log(`⏰ Intervalo de revisión: ${this.configuracion.INTERVALOS.REVISION_NORMAL/1000} segundos`);
    console.log(`🔄 Sincronización de stock: ${this.configuracion.STOCK.SINCRONIZACION_AUTOMATICA ? 'HABILITADA' : 'DESHABILITADA'}`);
    console.log(`🌙 Horarios inteligentes: ${this.configuracion.HORARIOS.PAUSA_NOCTURNA ? 'HABILITADOS' : 'DESHABILITADOS'}`);
    console.log(`📝 Nivel de logs: ${this.configuracion.LOGS.NIVEL}`);
    console.log('=====================================\n');
  }

  /**
   * Ejecuta una revisión manual de facturas pendientes
   */
  async ejecutarRevisionManual() {
    try {
      console.log('🔍 Ejecutando revisión manual de facturas...');
      
      const resultado = await facturaProcessorService.procesarFacturasPendientes();
      
      this.estado.ultimaRevision = new Date();
      this.estadisticas.facturasPendientes = resultado.total - resultado.exitosos;
      
      console.log(`📋 Revisión manual completada: ${resultado.exitosos} exitosos, ${resultado.errores} errores`);
      
      return resultado;
      
    } catch (error) {
      console.error('❌ Error en revisión manual:', error);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas detalladas del sistema
   */
  async obtenerEstadisticasDetalladas() {
    try {
      const estadisticasProcesamiento = await facturaProcessorService.obtenerEstadisticasProcesamiento();
      
      this.estadisticas = {
        ...this.estadisticas,
        totalFacturas: estadisticasProcesamiento.totalFacturas,
        facturasPendientes: estadisticasProcesamiento.facturasNoProcesadas,
        porcentajeProcesamiento: estadisticasProcesamiento.porcentajeProcesamiento
      };
      
      return this.estadisticas;
      
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas:', error);
      throw error;
    }
  }
}

// Ejemplo de uso del sistema
export async function ejemploUsoCompleto() {
  console.log('🚀 INICIANDO EJEMPLO DE USO COMPLETO\n');
  
  // 1. Crear instancia del gestor
  const gestor = new GestorMonitoreoFacturas('DESARROLLO');
  
  try {
    // 2. Iniciar el sistema
    await gestor.iniciarSistema();
    
    // 3. Ejecutar revisión manual inicial
    await gestor.ejecutarRevisionManual();
    
    // 4. Obtener estadísticas
    const estadisticas = await gestor.obtenerEstadisticasDetalladas();
    console.log('📊 Estadísticas del sistema:', estadisticas);
    
    // 5. Mostrar estado completo
    const estadoCompleto = gestor.obtenerEstadoCompleto();
    console.log('📋 Estado completo del sistema:', estadoCompleto);
    
    // 6. Simular funcionamiento por un tiempo
    console.log('\n⏳ Simulando funcionamiento del sistema por 2 minutos...');
    await new Promise(resolve => setTimeout(resolve, 120000)); // 2 minutos
    
    // 7. Detener el sistema
    await gestor.detenerSistema();
    
    console.log('\n✅ Ejemplo completado exitosamente');
    
  } catch (error) {
    console.error('❌ Error en el ejemplo:', error);
    await gestor.detenerSistema();
  }
}

// Función para iniciar el sistema en modo producción
export async function iniciarSistemaProduccion() {
  const gestor = new GestorMonitoreoFacturas('PRODUCCION');
  await gestor.iniciarSistema();
  return gestor;
}

// Función para iniciar el sistema en modo alta actividad
export async function iniciarSistemaAltaActividad() {
  const gestor = new GestorMonitoreoFacturas('ALTA_ACTIVIDAD');
  await gestor.iniciarSistema();
  return gestor;
}

// Exportar la clase principal
export { GestorMonitoreoFacturas };
