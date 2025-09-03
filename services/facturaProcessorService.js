import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  getDoc,
  writeBatch,
  serverTimestamp,
  query,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from './firebaseConfig.js';
import { COLLECTIONS } from './firestoreService.js';

/**
 * Servicio para procesar facturas y crear insumos individuales
 */
export const facturaProcessorService = {
  // Variables para el monitoreo continuo
  _monitoreoActivo: false,
  _unsubscribeFacturas: null,
  _unsubscribeInsumos: null,
  _intervaloProcesamiento: null,

  /**
   * Inicia el monitoreo continuo de facturas para procesamiento automático
   * @param {Object} opciones - Opciones de configuración
   * @param {number} opciones.intervaloRevision - Intervalo en ms para revisar facturas pendientes (default: 30000)
   * @param {boolean} opciones.procesamientoAutomatico - Si debe procesar automáticamente (default: true)
   * @param {boolean} opciones.escuchaTiempoReal - Si debe escuchar cambios en tiempo real (default: true)
   * @returns {Promise<void>}
   */
  async iniciarMonitoreoContinuo(opciones = {}) {
    const {
      intervaloRevision = 30000, // 30 segundos por defecto
      procesamientoAutomatico = true,
      escuchaTiempoReal = true
    } = opciones;

    if (this._monitoreoActivo) {
      console.log('⚠️ El monitoreo continuo ya está activo');
      return;
    }

    try {
      console.log('🚀 Iniciando monitoreo continuo de facturas...');
      
      // 1. Procesar facturas pendientes existentes
      await this.procesarFacturasPendientes();
      
      // 2. Configurar escucha en tiempo real si está habilitada
      if (escuchaTiempoReal) {
        this._configurarEscuchaTiempoReal();
      }
      
      // 3. Configurar procesamiento automático periódico
      if (procesamientoAutomatico) {
        this._configurarProcesamientoPeriodico(intervaloRevision);
      }
      
      this._monitoreoActivo = true;
      console.log('✅ Monitoreo continuo iniciado exitosamente');
      
    } catch (error) {
      console.error('❌ Error iniciando monitoreo continuo:', error);
      throw error;
    }
  },

  /**
   * Detiene el monitoreo continuo
   */
  detenerMonitoreoContinuo() {
    if (!this._monitoreoActivo) {
      console.log('⚠️ El monitoreo continuo no está activo');
      return;
    }

    try {
      // Limpiar listeners
      if (this._unsubscribeFacturas) {
        this._unsubscribeFacturas();
        this._unsubscribeFacturas = null;
      }
      
      if (this._unsubscribeInsumos) {
        this._unsubscribeInsumos();
        this._unsubscribeInsumos = null;
      }
      
      // Limpiar intervalo
      if (this._intervaloProcesamiento) {
        clearInterval(this._intervaloProcesamiento);
        this._intervaloProcesamiento = null;
      }
      
      this._monitoreoActivo = false;
      console.log('🛑 Monitoreo continuo detenido');
      
    } catch (error) {
      console.error('❌ Error deteniendo monitoreo continuo:', error);
    }
  },

  /**
   * Configura la escucha en tiempo real de nuevas facturas
   * @private
   */
  _configurarEscuchaTiempoReal() {
    try {
      // Escuchar nuevas facturas no procesadas
      const q = query(
        collection(db, COLLECTIONS.FACTURAS),
        where('procesada', '==', false),
        orderBy('createdAt', 'desc')
      );
      
      this._unsubscribeFacturas = onSnapshot(q, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            console.log('🆕 Nueva factura detectada:', change.doc.data().numeroFactura);
            this._procesarFacturaAutomaticamente(change.doc.id);
          }
        });
      }, (error) => {
        console.error('❌ Error en escucha de facturas:', error);
      });

      // Escuchar cambios en insumos para mantener stock actualizado
      const qInsumos = query(
        collection(db, COLLECTIONS.INSUMOS),
        orderBy('updatedAt', 'desc'),
        limit(100)
      );
      
      this._unsubscribeInsumos = onSnapshot(qInsumos, (snapshot) => {
        // Aquí se pueden implementar lógicas adicionales de monitoreo de stock
        console.log('📊 Stock actualizado - Total insumos:', snapshot.size);
      }, (error) => {
        console.error('❌ Error en escucha de insumos:', error);
      });

    } catch (error) {
      console.error('❌ Error configurando escucha en tiempo real:', error);
    }
  },

  /**
   * Configura el procesamiento periódico de facturas pendientes
   * @param {number} intervalo - Intervalo en milisegundos
   * @private
   */
  _configurarProcesamientoPeriodico(intervalo) {
    this._intervaloProcesamiento = setInterval(async () => {
      try {
        await this.procesarFacturasPendientes();
      } catch (error) {
        console.error('❌ Error en procesamiento periódico:', error);
      }
    }, intervalo);
    
    console.log(`⏰ Procesamiento periódico configurado cada ${intervalo/1000} segundos`);
  },

  /**
   * Procesa automáticamente una factura detectada
   * @param {string} facturaId - ID de la factura a procesar
   * @private
   */
  async _procesarFacturaAutomaticamente(facturaId) {
    try {
      console.log(`🔄 Procesando factura automáticamente: ${facturaId}`);
      const resultado = await this.procesarFactura(facturaId);
      console.log(`✅ Factura procesada automáticamente: ${resultado.facturaActualizada.numeroFactura}`);
      console.log(`   Insumos creados: ${resultado.insumosCreados.length}`);
      
      // Notificar al usuario (puede ser implementado según la UI)
      this._notificarProcesamientoExitoso(resultado);
      
    } catch (error) {
      console.error(`❌ Error procesando factura automáticamente ${facturaId}:`, error);
      this._notificarErrorProcesamiento(facturaId, error.message);
    }
  },

  /**
   * Procesa todas las facturas pendientes de procesamiento
   * @returns {Promise<{total: number, exitosos: number, errores: number, resultados: Array}>}
   */
  async procesarFacturasPendientes() {
    try {
      console.log('🔍 Buscando facturas pendientes de procesamiento...');
      
      // Obtener todas las facturas no procesadas
      const q = query(
        collection(db, COLLECTIONS.FACTURAS),
        where('procesada', '==', false),
        orderBy('createdAt', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const facturasPendientes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (facturasPendientes.length === 0) {
        console.log('✅ No hay facturas pendientes de procesamiento');
        return {
          total: 0,
          exitosos: 0,
          errores: 0,
          resultados: []
        };
      }
      
      console.log(`📋 Encontradas ${facturasPendientes.length} facturas pendientes`);
      
      // Procesar en lote
      const resultados = await this.procesarFacturasEnLote(
        facturasPendientes.map(f => f.id)
      );
      
      const exitosos = resultados.filter(r => r.exito).length;
      const errores = resultados.filter(r => !r.exito).length;
      
      console.log(`📊 Procesamiento completado: ${exitosos} exitosos, ${errores} errores`);
      
      return {
        total: facturasPendientes.length,
        exitosos,
        errores,
        resultados
      };
      
    } catch (error) {
      console.error('❌ Error procesando facturas pendientes:', error);
      throw error;
    }
  },

  /**
   * Obtiene el estado actual del monitoreo
   * @returns {Object} Estado del monitoreo
   */
  obtenerEstadoMonitoreo() {
    return {
      activo: this._monitoreoActivo,
      escuchaTiempoReal: !!this._unsubscribeFacturas,
      procesamientoPeriodico: !!this._intervaloProcesamiento,
      timestamp: new Date().toISOString()
    };
  },

  /**
   * Sincroniza el stock de insumos basándose en las facturas procesadas
   * @returns {Promise<{insumosActualizados: number, errores: number}>}
   */
  async sincronizarStock() {
    try {
      console.log('🔄 Sincronizando stock de insumos...');
      
      // Obtener todos los insumos con factura de origen
      const q = query(
        collection(db, COLLECTIONS.INSUMOS),
        where('facturaOrigen', '!=', null)
      );
      
      const querySnapshot = await getDocs(q);
      const insumos = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      let insumosActualizados = 0;
      let errores = 0;
      const batch = writeBatch(db);
      
      for (const insumo of insumos) {
        try {
          // Verificar que la factura de origen existe y está procesada
          const facturaDoc = await getDoc(doc(db, COLLECTIONS.FACTURAS, insumo.facturaOrigen.id));
          
          if (facturaDoc.exists() && facturaDoc.data().procesada) {
            // Actualizar stock si es necesario
            const stockActual = insumo.stock || 0;
            const stockEsperado = insumo.cantidad || 0;
            
            if (stockActual !== stockEsperado) {
              const insumoRef = doc(db, COLLECTIONS.INSUMOS, insumo.id);
              batch.update(insumoRef, {
                stock: stockEsperado,
                updatedAt: serverTimestamp()
              });
              insumosActualizados++;
            }
          }
        } catch (error) {
          console.error(`❌ Error sincronizando insumo ${insumo.id}:`, error);
          errores++;
        }
      }
      
      if (insumosActualizados > 0) {
        await batch.commit();
        console.log(`✅ Stock sincronizado: ${insumosActualizados} insumos actualizados`);
      }
      
      return { insumosActualizados, errores };
      
    } catch (error) {
      console.error('❌ Error sincronizando stock:', error);
      throw error;
    }
  },

  /**
   * Notifica el procesamiento exitoso (placeholder para implementación de UI)
   * @param {Object} resultado - Resultado del procesamiento
   * @private
   */
  _notificarProcesamientoExitoso(resultado) {
    // Aquí se puede implementar la notificación según la UI
    // Por ejemplo: toast, modal, notificación del sistema, etc.
    console.log('🎉 Procesamiento exitoso:', resultado.facturaActualizada.numeroFactura);
  },

  /**
   * Notifica errores de procesamiento (placeholder para implementación de UI)
   * @param {string} facturaId - ID de la factura con error
   * @param {string} error - Mensaje de error
   * @private
   */
  _notificarErrorProcesamiento(facturaId, error) {
    // Aquí se puede implementar la notificación de errores según la UI
    console.error('🚨 Error de procesamiento:', { facturaId, error });
  },

  /**
   * Procesa una factura completa y crea insumos individuales
   * @param {string} facturaId - ID de la factura a procesar
   * @returns {Promise<{insumosCreados: Array, facturaActualizada: Object}>}
   */
  async procesarFactura(facturaId) {
    try {
      // 1. Obtener la factura
      const facturaDoc = await getDoc(doc(db, COLLECTIONS.FACTURAS, facturaId));
      
      if (!facturaDoc.exists()) {
        throw new Error(`Factura con ID ${facturaId} no encontrada`);
      }

      const factura = facturaDoc.data();
      
      // 2. Verificar que la factura no haya sido procesada
      if (factura.procesada) {
        throw new Error(`La factura ${factura.numeroFactura} ya ha sido procesada`);
      }

      // 3. Procesar cada partida de la factura y crear insumos
      const insumosCreados = [];
      const batch = writeBatch(db);

      for (const partida of factura.partidas) {
        const insumo = await this.crearInsumoDesdePartida(partida, factura);
        
        // Agregar el insumo al batch
        const insumoRef = doc(collection(db, COLLECTIONS.INSUMOS));
        batch.set(insumoRef, {
          ...insumo,
          facturaOrigen: {
            id: facturaId,
            numeroFactura: factura.numeroFactura,
            fecha: factura.fecha
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        insumosCreados.push({
          id: insumoRef.id,
          ...insumo
        });
      }

      // 4. Actualizar la factura como procesada
      const facturaRef = doc(db, COLLECTIONS.FACTURAS, facturaId);
      batch.update(facturaRef, {
        procesada: true,
        insumosRegistrados: insumosCreados,
        fechaProcesamiento: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // 5. Ejecutar el batch
      await batch.commit();

      // 6. Obtener la factura actualizada
      const facturaActualizadaDoc = await getDoc(facturaRef);
      const facturaActualizada = facturaActualizadaDoc.data();

      return {
        insumosCreados,
        facturaActualizada: {
          id: facturaId,
          ...facturaActualizada
        }
      };

    } catch (error) {
      console.error('Error procesando factura:', error);
      throw error;
    }
  },

  /**
   * Crea un insumo individual a partir de una partida de factura
   * @param {Object} partida - Partida de la factura
   * @param {Object} factura - Factura completa
   * @returns {Object} Insumo formateado
   */
  async crearInsumoDesdePartida(partida, factura) {
    // Determinar la unidad basándose en la descripción
    const unidad = this.determinarUnidad(partida.descripcion);
    
    // Determinar la categoría
    const categoria = this.determinarCategoria(partida.descripcion);
    
    // Calcular costo por unidad
    const costoPorUnidad = partida.importe / partida.cantidad;
    
    // Generar tags basados en la descripción
    const tags = this.generarTags(partida.descripcion);

    return {
      nombre: partida.descripcion,
      categoria,
      unidad,
      costoPorUnidad: Math.round(costoPorUnidad * 100) / 100, // Redondear a 2 decimales
      proveedor: factura.proveedorDetalles.nombre,
      fechaCompra: factura.fecha,
      stock: partida.cantidad,
      tags,
      precioUnitario: partida.precioUnitario,
      importe: partida.importe,
      cantidad: partida.cantidad
    };
  },

  /**
   * Determina la unidad de medida basándose en la descripción
   * @param {string} descripcion - Descripción del producto
   * @returns {string} Unidad de medida
   */
  determinarUnidad(descripcion) {
    const descripcionLower = descripcion.toLowerCase();
    
    if (descripcionLower.includes('kg') || descripcionLower.includes('gramos') || descripcionLower.includes('gr')) {
      return 'gr';
    }
    if (descripcionLower.includes('litros') || descripcionLower.includes('ml') || descripcionLower.includes('cc')) {
      return 'ml';
    }
    if (descripcionLower.includes('metros') || descripcionLower.includes('cm') || descripcionLower.includes('mm')) {
      return 'cm';
    }
    if (descripcionLower.includes('unidad') || descripcionLower.includes('pza') || descripcionLower.includes('pieza')) {
      return 'unidad';
    }
    
    // Por defecto, asumir unidad
    return 'unidad';
  },

  /**
   * Determina la categoría del insumo basándose en la descripción
   * @param {string} descripcion - Descripción del producto
   * @returns {string} Categoría
   */
  determinarCategoria(descripcion) {
    const descripcionLower = descripcion.toLowerCase();
    
    if (descripcionLower.includes('resina') || descripcionLower.includes('epoxi') || descripcionLower.includes('poliuretano')) {
      return 'Insumo';
    }
    if (descripcionLower.includes('color') || descripcionLower.includes('pigmento') || descripcionLower.includes('tinte')) {
      return 'Insumo';
    }
    if (descripcionLower.includes('metal') || descripcionLower.includes('alambre') || descripcionLower.includes('cadena')) {
      return 'Insumo';
    }
    if (descripcionLower.includes('cristal') || descripcionLower.includes('vidrio') || descripcionLower.includes('perla')) {
      return 'Insumo';
    }
    if (descripcionLower.includes('madera') || descripcionLower.includes('base') || descripcionLower.includes('soporte')) {
      return 'Insumo';
    }
    
    // Por defecto, asumir insumo
    return 'Insumo';
  },

  /**
   * Genera tags automáticos basándose en la descripción
   * @param {string} descripcion - Descripción del producto
   * @returns {Array<string>} Array de tags
   */
  generarTags(descripcion) {
    const descripcionLower = descripcion.toLowerCase();
    const tags = [];
    
    // Tags por tipo de material
    if (descripcionLower.includes('resina')) tags.push('Resinas');
    if (descripcionLower.includes('metal') || descripcionLower.includes('alambre')) tags.push('Metales');
    if (descripcionLower.includes('cristal') || descripcionLower.includes('vidrio')) tags.push('Vidrio');
    if (descripcionLower.includes('madera')) tags.push('Maderas');
    if (descripcionLower.includes('color') || descripcionLower.includes('pigmento')) tags.push('Colorantes');
    if (descripcionLower.includes('químico') || descripcionLower.includes('ácido')) tags.push('Químicos');
    if (descripcionLower.includes('textil') || descripcionLower.includes('tela')) tags.push('Textiles');
    
    // Tags por uso
    if (descripcionLower.includes('base') || descripcionLower.includes('soporte')) tags.push('Modelado');
    if (descripcionLower.includes('cadena') || descripcionLower.includes('anillo')) tags.push('Joyería');
    
    return tags;
  },

  /**
   * Procesa múltiples facturas en lote
   * @param {Array<string>} facturaIds - Array de IDs de facturas
   * @returns {Promise<Array>} Resultados del procesamiento
   */
  async procesarFacturasEnLote(facturaIds) {
    const resultados = [];
    
    for (const facturaId of facturaIds) {
      try {
        const resultado = await this.procesarFactura(facturaId);
        resultados.push({
          facturaId,
          exito: true,
          resultado
        });
      } catch (error) {
        resultados.push({
          facturaId,
          exito: false,
          error: error.message
        });
      }
    }
    
    return resultados;
  },

  /**
   * Obtiene todos los insumos creados a partir de una factura específica
   * @param {string} facturaId - ID de la factura
   * @returns {Promise<Array>} Array de insumos
   */
  async obtenerInsumosPorFactura(facturaId) {
    try {
      const q = query(
        collection(db, COLLECTIONS.INSUMOS),
        where('facturaOrigen.id', '==', facturaId)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo insumos por factura:', error);
      throw error;
    }
  },

  /**
   * Obtiene estadísticas de procesamiento de facturas
   * @returns {Promise<Object>} Estadísticas
   */
  async obtenerEstadisticasProcesamiento() {
    try {
      // Obtener facturas procesadas
      const facturasProcesadasQuery = query(
        collection(db, COLLECTIONS.FACTURAS),
        where('procesada', '==', true)
      );
      const facturasProcesadas = await getDocs(facturasProcesadasQuery);
      
      // Obtener facturas no procesadas
      const facturasNoProcesadasQuery = query(
        collection(db, COLLECTIONS.FACTURAS),
        where('procesada', '==', false)
      );
      const facturasNoProcesadas = await getDocs(facturasNoProcesadasQuery);
      
      // Contar insumos totales
      const insumosQuery = query(collection(db, COLLECTIONS.INSUMOS));
      const insumos = await getDocs(insumosQuery);
      
      return {
        facturasProcesadas: facturasProcesadas.size,
        facturasNoProcesadas: facturasNoProcesadas.size,
        totalFacturas: facturasProcesadas.size + facturasNoProcesadas.size,
        totalInsumos: insumos.size,
        porcentajeProcesamiento: facturasProcesadas.size / (facturasProcesadas.size + facturasNoProcesadas.size) * 100
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      throw error;
    }
  }
};
