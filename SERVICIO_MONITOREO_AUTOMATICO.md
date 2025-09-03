# 🚀 Sistema de Monitoreo Automático de Facturas

## 📋 Descripción General

El **Sistema de Monitoreo Automático de Facturas** es una solución completa que lee constantemente las facturas de tu negocio y las convierte automáticamente en insumos contables en stock. Este sistema funciona 24/7, procesando facturas en tiempo real y manteniendo tu inventario siempre actualizado.

## ✨ Características Principales

### 🔄 **Monitoreo Continuo 24/7**
- **Escucha en tiempo real**: Detecta nuevas facturas instantáneamente
- **Procesamiento automático**: Convierte facturas a insumos sin intervención manual
- **Sincronización de stock**: Mantiene el inventario siempre actualizado
- **Horarios inteligentes**: Se adapta a tus horarios de actividad

### 🤖 **Automatización Inteligente**
- **Detección automática de unidades**: gr, ml, cm, unidad
- **Categorización automática**: Basada en palabras clave inteligentes
- **Generación de tags**: Tags relevantes según el tipo de material
- **Cálculo automático de costos**: Costo por unidad desde el importe de la factura

### 📊 **Gestión Completa de Datos**
- **Trazabilidad total**: Cada insumo mantiene referencia a su factura de origen
- **Historial completo**: Registro de todas las operaciones y cambios
- **Estadísticas en tiempo real**: Monitoreo del estado del sistema
- **Sincronización automática**: Stock siempre actualizado

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    APLICACIÓN PRINCIPAL                     │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────┐               │
│  │   Dashboard     │    │   Facturas      │               │
│  │   (Estado)      │    │   (Upload)      │               │
│  └─────────────────┘    └─────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              GESTOR DE MONITOREO AUTOMÁTICO                 │
├─────────────────────────────────────────────────────────────┤
│  • Configuración de entornos                               │
│  • Horarios inteligentes                                   │
│  • Sincronización de stock                                 │
│  • Gestión de cache                                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              SERVICIO DE PROCESAMIENTO                     │
├─────────────────────────────────────────────────────────────┤
│  • Escucha en tiempo real                                  │
│  • Procesamiento automático                                │
│  • Creación de insumos                                     │
│  • Actualización de facturas                               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    FIRESTORE DATABASE                       │
├─────────────────────────────────────────────────────────────┤
│  • Colección: facturas                                     │
│  • Colección: insumos                                      │
│  • Colección: proveedores                                  │
│  • Colección: tags                                         │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Inicio Rápido

### 1. **Configuración Básica**

```javascript
import { GestorMonitoreoFacturas } from './services/index.js';

// Crear gestor con configuración por defecto
const gestor = new GestorMonitoreoFacturas('NORMAL');

// Iniciar el sistema
await gestor.iniciarSistema();
```

### 2. **Configuración para Producción**

```javascript
// Configuración optimizada para producción
const gestorProduccion = new GestorMonitoreoFacturas('PRODUCCION');
await gestorProduccion.iniciarSistema();
```

### 3. **Configuración para Alta Actividad**

```javascript
// Configuración para entornos con muchas facturas
const gestorAltaActividad = new GestorMonitoreoFacturas('ALTA_ACTIVIDAD');
await gestorAltaActividad.iniciarSistema();
```

## ⚙️ Configuración Avanzada

### **Entornos Predefinidos**

| Entorno | Intervalo | Logs | Notificaciones | Uso Recomendado |
|---------|-----------|------|----------------|-----------------|
| **DESARROLLO** | 10 segundos | DEBUG | Completas | Desarrollo y pruebas |
| **NORMAL** | 30 segundos | INFO | Estándar | Uso diario normal |
| **PRODUCCION** | 1 minuto | WARN | Mínimas | Entorno de producción |
| **ALTA_ACTIVIDAD** | 10 segundos | INFO | Estándar | Muchas facturas |

### **Configuración Personalizada**

```javascript
import { CONFIGURACION_MONITOREO } from './services/index.js';

// Personalizar configuración
const configPersonalizada = {
  ...CONFIGURACION_MONITOREO,
  INTERVALOS: {
    ...CONFIGURACION_MONITOREO.INTERVALOS,
    REVISION_NORMAL: 45000 // 45 segundos
  },
  HORARIOS: {
    ...CONFIGURACION_MONITOREO.HORARIOS,
    PAUSA_NOCTURNA: false // Sin pausa nocturna
  }
};
```

## 📊 Funcionalidades del Sistema

### **1. Monitoreo Continuo**
- ✅ Escucha en tiempo real de nuevas facturas
- ✅ Procesamiento automático sin intervención
- ✅ Sincronización automática de stock
- ✅ Horarios inteligentes (activo/inactivo)

### **2. Procesamiento de Facturas**
- ✅ Conversión automática a insumos
- ✅ Categorización inteligente
- ✅ Generación automática de tags
- ✅ Cálculo automático de costos

### **3. Gestión de Stock**
- ✅ Sincronización automática
- ✅ Verificación de duplicados
- ✅ Actualización de precios
- ✅ Mantenimiento de historial

### **4. Monitoreo y Estadísticas**
- ✅ Estado del sistema en tiempo real
- ✅ Estadísticas de procesamiento
- ✅ Logs detallados
- ✅ Reportes de rendimiento

## 🔧 Uso Avanzado

### **Control Manual del Sistema**

```javascript
// Obtener estado completo
const estado = gestor.obtenerEstadoCompleto();
console.log('Estado del sistema:', estado);

// Ejecutar revisión manual
const resultado = await gestor.ejecutarRevisionManual();
console.log('Facturas procesadas:', resultado.exitosos);

// Obtener estadísticas detalladas
const estadisticas = await gestor.obtenerEstadisticasDetalladas();
console.log('Estadísticas:', estadisticas);
```

### **Gestión de Errores**

```javascript
try {
  await gestor.iniciarSistema();
} catch (error) {
  console.error('Error iniciando sistema:', error);
  
  // Intentar recuperación automática
  if (error.code === 'CONFIGURATION_ERROR') {
    await gestor.detenerSistema();
    await gestor.iniciarSistema();
  }
}
```

### **Monitoreo de Rendimiento**

```javascript
// Configurar monitoreo de rendimiento
setInterval(async () => {
  const estado = gestor.obtenerEstadoCompleto();
  
  if (estado.estadisticas.facturasPendientes > 100) {
    console.warn('⚠️ Muchas facturas pendientes, optimizando...');
    // Lógica de optimización
  }
}, 60000); // Cada minuto
```

## 📈 Casos de Uso

### **1. Negocio Pequeño (1-10 facturas/día)**
```javascript
const gestor = new GestorMonitoreoFacturas('NORMAL');
await gestor.iniciarSistema();
// Revisión cada 30 segundos, pausa nocturna habilitada
```

### **2. Negocio Mediano (10-50 facturas/día)**
```javascript
const gestor = new GestorMonitoreoFacturas('ALTA_ACTIVIDAD');
await gestor.iniciarSistema();
// Revisión cada 10 segundos, procesamiento paralelo habilitado
```

### **3. Negocio Grande (50+ facturas/día)**
```javascript
const gestor = new GestorMonitoreoFacturas('ALTA_ACTIVIDAD');
// Configuración personalizada para alto volumen
gestor.configuracion.PROCESAMIENTO.MAX_FACTURAS_POR_LOTE = 200;
await gestor.iniciarSistema();
```

## 🛡️ Seguridad y Validaciones

### **Validaciones Automáticas**
- ✅ Verificación de configuración
- ✅ Prevención de procesamiento duplicado
- ✅ Validación de datos de facturas
- ✅ Control de errores y reintentos

### **Transacciones Seguras**
- ✅ Uso de Firestore batches
- ✅ Rollback automático en errores
- ✅ Consistencia de datos garantizada
- ✅ Logs de auditoría completos

## 📝 Logs y Auditoría

### **Niveles de Log**
- **DEBUG**: Información detallada para desarrollo
- **INFO**: Información general del sistema
- **WARN**: Advertencias y situaciones anómalas
- **ERROR**: Errores que requieren atención

### **Información Registrada**
- ✅ Todas las operaciones de procesamiento
- ✅ Cambios en el estado del sistema
- ✅ Errores y excepciones
- ✅ Estadísticas de rendimiento
- ✅ Auditoría de cambios en stock

## 🔄 Mantenimiento y Optimización

### **Limpieza Automática**
- 🧹 Limpieza de cache cada hora
- 🧹 Optimización de queries
- 🧹 Compresión de datos en memoria
- 🧹 Gestión de conexiones

### **Monitoreo de Salud**
- 📊 Estado del sistema en tiempo real
- 📊 Métricas de rendimiento
- 📊 Alertas automáticas
- 📊 Reportes de estado

## 🚨 Solución de Problemas

### **Problemas Comunes**

#### **1. Sistema no inicia**
```javascript
// Verificar configuración
const validacion = validarConfiguracion(config);
console.log('Errores:', validacion.errores);

// Verificar conexión a Firestore
try {
  await facturaProcessorService.obtenerEstadisticasProcesamiento();
} catch (error) {
  console.error('Error de conexión:', error);
}
```

#### **2. Facturas no se procesan**
```javascript
// Verificar estado del monitoreo
const estado = gestor.obtenerEstadoCompleto();
console.log('Monitoreo activo:', estado.monitoreo.activo);

// Ejecutar revisión manual
await gestor.ejecutarRevisionManual();
```

#### **3. Stock no sincronizado**
```javascript
// Sincronización manual
const resultado = await facturaProcessorService.sincronizarStock();
console.log('Insumos actualizados:', resultado.insumosActualizados);
```

## 📞 Soporte y Contacto

### **Recursos Disponibles**
- 📚 Documentación completa
- 🔧 Ejemplos de implementación
- 🐛 Guías de solución de problemas
- 📊 Herramientas de monitoreo

### **Canales de Soporte**
- 📧 Email: soporte@casabonita.com
- 💬 Chat en vivo: Disponible en la aplicación
- 📱 WhatsApp: +52 55 1234 5678
- 🌐 Sitio web: https://casabonita.com/soporte

## 🎯 Próximas Funcionalidades

### **Versión 2.0 (Próximamente)**
- 🔔 Notificaciones push avanzadas
- 📊 Dashboard web en tiempo real
- 🤖 IA para categorización mejorada
- 📱 App móvil para monitoreo
- 🔗 Integración con sistemas ERP
- 📈 Reportes avanzados de costos

---

## 📄 Licencia

Este sistema es parte del proyecto **Casa Bonita - Calculador de Costos** y está bajo licencia MIT.

---

**¿Necesitas ayuda?** Consulta la documentación completa o contacta a nuestro equipo de soporte. 🚀
