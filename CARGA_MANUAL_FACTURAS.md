# 📝 Carga Manual de Facturas de Insumos

## 📋 Descripción

La **Carga Manual de Facturas** es una nueva funcionalidad que permite ingresar manualmente los datos de facturas y sus partidas para crear insumos en el inventario, sin necesidad de usar OCR o subir imágenes.

## ✨ Características Principales

### 🔧 **Formulario Completo y Intuitivo**
- **Información de la factura**: Número, fecha, proveedor
- **Datos del proveedor**: Nombre, RFC, dirección
- **Partidas dinámicas**: Agregar/eliminar partidas según sea necesario
- **Cálculos automáticos**: Subtotal, impuestos y total se calculan automáticamente

### 🤖 **Procesamiento Inteligente**
- **Detección automática de unidades**: gr, ml, cm, unidad
- **Categorización automática**: Insumo o Producto
- **Generación automática de tags**: Basada en palabras clave
- **Validaciones en tiempo real**: Verificación de datos antes de guardar

### 📊 **Gestión de Insumos**
- **Edición completa**: Modificar todos los campos antes de guardar
- **Gestión de tags**: Agregar, editar y eliminar tags personalizados
- **Resumen de costos**: Vista general de totales y cantidades
- **Validación de datos**: Asegura que todos los campos requeridos estén completos

## 🚀 Cómo Usar

### **1. Acceder a la Carga Manual**

1. Ve a la página **"Cargar Factura de Insumos"**
2. Haz clic en el botón **"Carga Manual"** en la parte superior derecha
3. O selecciona **"Carga Manual"** en el selector de método

### **2. Completar Información de la Factura**

```typescript
// Campos requeridos
- Número de Factura: FAC-2024-001
- Fecha: 2024-01-15
- Nombre del Proveedor: Proveedor ABC

// Campos opcionales
- RFC del Proveedor: ABC123456789
- Dirección del Proveedor: Calle Principal 123, Ciudad
```

### **3. Agregar Partidas**

Cada partida debe incluir:
- **Descripción**: Nombre del producto/insumo
- **Cantidad**: Número de unidades
- **Precio Unitario**: Costo por unidad

El **importe** se calcula automáticamente: `Cantidad × Precio Unitario`

### **4. Procesar Partidas**

1. Completa al menos una partida con datos válidos
2. Haz clic en **"Procesar Partidas y Crear Insumos"**
3. El sistema generará automáticamente los insumos con:
   - Categoría y unidad detectadas
   - Tags relevantes
   - Datos del proveedor

### **5. Editar Insumos (Opcional)**

Antes de guardar, puedes:
- Modificar nombre, categoría, unidad
- Ajustar stock y costo por unidad
- Editar tags automáticos o agregar nuevos
- Eliminar insumos no deseados

### **6. Guardar en Base de Datos**

1. Verifica que todos los campos estén completos
2. Haz clic en **"Guardar Factura e Insumos"**
3. El sistema:
   - Guarda el proveedor
   - Crea la factura
   - Registra todos los insumos
   - Actualiza tags globales
   - Marca la factura como procesada

## 🔍 Ejemplo de Uso Completo

### **Escenario**: Compra de materiales para joyería

#### **Paso 1: Información de la Factura**
```
Número: FAC-JOY-2024-001
Fecha: 2024-01-15
Proveedor: Joyería Materiales ABC
RFC: ABC123456789
Dirección: Av. Principal 456, Ciudad
```

#### **Paso 2: Partidas**
```
1. Resina epoxi transparente 500ml
   Cantidad: 10
   Precio: $75.00
   Importe: $750.00

2. Pigmentos metálicos dorados
   Cantidad: 5
   Precio: $45.00
   Importe: $225.00

3. Alambre de plata 0.5mm
   Cantidad: 100
   Precio: $2.50
   Importe: $250.00
```

#### **Paso 3: Procesamiento Automático**
El sistema detectará:
- **Resina epoxi**: Unidad: ml, Categoría: Insumo, Tags: [Resinas, Modelado]
- **Pigmentos metálicos**: Unidad: unidad, Categoría: Insumo, Tags: [Colorantes, Metales]
- **Alambre de plata**: Unidad: cm, Categoría: Insumo, Tags: [Metales, Joyería]

#### **Paso 4: Edición y Guardado**
- Revisar y ajustar datos si es necesario
- Agregar tags adicionales como "Joyería", "Artesanía"
- Guardar en la base de datos

## ⚙️ Configuraciones Automáticas

### **Detección de Unidades**
```typescript
// Basada en palabras clave en la descripción
'kg', 'gramos', 'gr' → 'gr' (gramos)
'litros', 'ml', 'cc' → 'ml' (mililitros)
'metros', 'cm', 'mm' → 'cm' (centímetros)
'pza', 'pieza', 'unidad' → 'unidad'
```

### **Categorización Automática**
```typescript
// Por defecto todos son "Insumo"
// Si contiene "producto" o "terminado" → "Producto"
```

### **Generación de Tags**
```typescript
// Tags automáticos según palabras clave
'resina' → ['Resinas']
'metal', 'alambre' → ['Metales']
'cristal', 'vidrio' → ['Vidrio']
'color', 'pigmento' → ['Colorantes']
'químico', 'ácido' → ['Químicos']
'textil', 'tela' → ['Textiles']
'base', 'soporte' → ['Modelado']
'cadena', 'anillo' → ['Joyería']
```

## 📊 Ventajas de la Carga Manual

### ✅ **Precisión Total**
- Control completo sobre todos los datos
- Sin errores de OCR o reconocimiento
- Validación en tiempo real

### ✅ **Flexibilidad**
- Agregar/eliminar partidas dinámicamente
- Editar insumos antes de guardar
- Personalizar tags y categorías

### ✅ **Eficiencia**
- No requiere escanear o fotografiar facturas
- Procesamiento inmediato
- Guardado directo en la base de datos

### ✅ **Auditoría**
- Historial completo de cambios
- Trazabilidad de todos los datos
- Logs de todas las operaciones

## 🔧 Casos de Uso Ideales

### **1. Facturas Digitales**
- Facturas en PDF o formato digital
- Datos disponibles en sistemas electrónicos
- Copias digitales de facturas físicas

### **2. Facturas con OCR Fallido**
- Cuando el OCR no reconoce correctamente los datos
- Imágenes de baja calidad
- Facturas con formato complejo

### **3. Entrada Rápida de Datos**
- Para usuarios que prefieren el control manual
- Cuando se necesita alta precisión
- Para facturas con pocas partidas

### **4. Corrección de Errores**
- Ajustar datos extraídos por OCR
- Corregir categorías o unidades incorrectas
- Agregar información faltante

## 🚨 Consideraciones Importantes

### **Validaciones Requeridas**
- Número de factura obligatorio
- Nombre del proveedor obligatorio
- Todas las partidas deben tener descripción, cantidad y precio válidos

### **Límites del Sistema**
- Máximo 50 partidas por factura (configurable)
- Tamaño máximo de archivos: 10MB
- Formatos soportados: JPG, PNG, WebP

### **Mejores Prácticas**
- Verificar todos los datos antes de procesar
- Revisar insumos generados antes de guardar
- Usar tags descriptivos para mejor organización
- Mantener consistencia en nombres de proveedores

## 🔄 Flujo de Trabajo Recomendado

```
1. Preparar datos de la factura
   ↓
2. Completar información básica
   ↓
3. Agregar todas las partidas
   ↓
4. Procesar y revisar insumos
   ↓
5. Editar y personalizar
   ↓
6. Validar y guardar
   ↓
7. Confirmar éxito
```

## 📞 Soporte y Ayuda

### **Problemas Comunes**

#### **"No se pueden procesar las partidas"**
- Verifica que todas las partidas tengan descripción, cantidad > 0 y precio > 0
- Asegúrate de que al menos una partida esté completa

#### **"Error al guardar la factura"**
- Verifica que todos los campos requeridos estén completos
- Asegúrate de que los insumos tengan datos válidos
- Revisa la conexión a la base de datos

#### **"Los tags no se generan automáticamente"**
- Los tags se generan basándose en palabras clave en la descripción
- Puedes agregar tags manualmente si es necesario

### **Recursos de Ayuda**
- Documentación completa del sistema
- Ejemplos de uso y mejores prácticas
- Soporte técnico disponible

---

## 🎯 Conclusión

La **Carga Manual de Facturas** proporciona una alternativa robusta y flexible al procesamiento automático con OCR, permitiendo un control total sobre el proceso de registro de insumos mientras mantiene todas las funcionalidades inteligentes del sistema.

Esta funcionalidad es ideal para usuarios que requieren alta precisión, prefieren el control manual, o necesitan procesar facturas que no son compatibles con el OCR automático.
