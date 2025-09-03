# Servicio de Procesamiento de Facturas - Ejemplos de Uso

## Descripción
El `facturaProcessorService` es un servicio que automatiza el proceso de crear insumos individuales a partir de documentos de factura. Cada insumo creado mantiene una referencia completa a su factura de origen.

## Funcionalidades Principales

### 1. Procesar una Factura Individual
```javascript
import { facturaProcessorService } from './facturaProcessorService.js';

// Procesar una factura específica
try {
  const resultado = await facturaProcessorService.procesarFactura('factura_id_123');
  
  console.log('Insumos creados:', resultado.insumosCreados);
  console.log('Factura actualizada:', resultado.facturaActualizada);
  
  // resultado.insumosCreados contiene un array de insumos con:
  // - Todos los datos del insumo (nombre, categoría, unidad, etc.)
  // - Referencia a la factura de origen
  // - Precio unitario, importe y cantidad de la factura
  
} catch (error) {
  console.error('Error procesando factura:', error.message);
}
```

### 2. Procesar Múltiples Facturas en Lote
```javascript
// Procesar varias facturas a la vez
const facturaIds = ['factura_1', 'factura_2', 'factura_3'];

const resultados = await facturaProcessorService.procesarFacturasEnLote(facturaIds);

resultados.forEach(resultado => {
  if (resultado.exito) {
    console.log(`✅ Factura ${resultado.facturaId} procesada exitosamente`);
    console.log(`   Insumos creados: ${resultado.resultado.insumosCreados.length}`);
  } else {
    console.log(`❌ Error en factura ${resultado.facturaId}: ${resultado.error}`);
  }
});
```

### 3. Obtener Insumos por Factura
```javascript
// Obtener todos los insumos que fueron creados a partir de una factura específica
const insumosDeFactura = await facturaProcessorService.obtenerInsumosPorFactura('factura_id_123');

insumosDeFactura.forEach(insumo => {
  console.log(`Insumo: ${insumo.nombre}`);
  console.log(`  Factura origen: ${insumo.facturaOrigen.numeroFactura}`);
  console.log(`  Fecha compra: ${insumo.facturaOrigen.fecha}`);
  console.log(`  Precio unitario: $${insumo.precioUnitario}`);
  console.log(`  Cantidad: ${insumo.cantidad}`);
});
```

### 4. Estadísticas de Procesamiento
```javascript
// Obtener estadísticas generales del sistema
const estadisticas = await facturaProcessorService.obtenerEstadisticasProcesamiento();

console.log('📊 Estadísticas de Procesamiento:');
console.log(`  Facturas procesadas: ${estadisticas.facturasProcesadas}`);
console.log(`  Facturas pendientes: ${estadisticas.facturasNoProcesadas}`);
console.log(`  Total facturas: ${estadisticas.totalFacturas}`);
console.log(`  Total insumos: ${estadisticas.totalInsumos}`);
console.log(`  Porcentaje procesado: ${estadisticas.porcentajeProcesamiento.toFixed(1)}%`);
```

## Estructura de Datos Generada

### Insumo Creado
```javascript
{
  id: "insumo_generado_id",
  nombre: "Resina epoxi transparente 500ml",
  categoria: "Insumo",
  unidad: "ml",
  costoPorUnidad: 0.15, // Calculado automáticamente
  proveedor: "Proveedor ABC",
  fechaCompra: "2024-01-15T00:00:00.000Z",
  stock: 500,
  tags: ["Resinas", "Modelado"],
  
  // Campos de referencia a factura
  facturaOrigen: {
    id: "factura_123",
    numeroFactura: "FAC-2024-001",
    fecha: "2024-01-15T00:00:00.000Z"
  },
  
  // Datos originales de la factura
  precioUnitario: 75.00,
  importe: 75.00,
  cantidad: 500
}
```

### Factura Actualizada
```javascript
{
  id: "factura_123",
  numeroFactura: "FAC-2024-001",
  // ... otros campos de la factura ...
  procesada: true, // Marcada como procesada
  insumosRegistrados: [/* array de insumos creados */],
  fechaProcesamiento: "2024-01-15T10:30:00.000Z", // Timestamp del procesamiento
  updatedAt: "2024-01-15T10:30:00.000Z"
}
```

## Características del Servicio

### ✅ Automatización Inteligente
- **Detección automática de unidades**: gr, ml, cm, unidad
- **Categorización automática**: Basada en palabras clave en la descripción
- **Generación de tags**: Tags relevantes según el tipo de material
- **Cálculo automático de costos**: Costo por unidad calculado desde el importe

### 🔗 Trazabilidad Completa
- Cada insumo mantiene referencia completa a su factura de origen
- Incluye número de factura, fecha y ID de la factura
- Preserva todos los datos originales (precio, cantidad, importe)

### 📊 Procesamiento en Lote
- Soporte para procesar múltiples facturas simultáneamente
- Manejo de errores individual por factura
- Reportes detallados de éxito y fallos

### 🛡️ Validaciones y Seguridad
- Verificación de que la factura existe
- Prevención de procesamiento duplicado
- Uso de transacciones (batch) para consistencia de datos

## Casos de Uso Típicos

1. **Importación masiva de facturas**: Procesar todas las facturas pendientes al final del mes
2. **Reconciliación de inventario**: Verificar que todos los insumos de una factura estén registrados
3. **Análisis de costos**: Rastrear el costo de cada insumo hasta su factura de origen
4. **Auditoría**: Mantener historial completo de compras y proveedores

## Integración con la Aplicación

Este servicio se puede integrar fácilmente en:
- **Dashboard**: Mostrar estadísticas de procesamiento
- **Página de Facturas**: Botón "Procesar" para cada factura pendiente
- **Página de Stock**: Mostrar origen de cada insumo
- **Reportes**: Generar reportes de compras por factura
