# Casa Bonita - Calculador de Costos - Setup Guide

## 🚀 Configuración Inicial

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Gemini AI Configuration
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### 3. Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o usa uno existente
3. Habilita los siguientes servicios:
   - **Firestore Database** (modo producción)
   - **Storage** (para imágenes de facturas)
   - **Authentication** (opcional, para futuras funcionalidades)

4. Configura las reglas de seguridad de Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura/escritura para desarrollo
    // En producción, implementar autenticación
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

5. Configura las reglas de Storage:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /facturas/{facturaId}/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

### 4. Configurar Gemini AI

1. Ve a [Google AI Studio](https://aistudio.google.com/)
2. Crea una API key
3. Agrega la key a tu archivo `.env`

### 5. Ejecutar la Aplicación

```bash
npm run dev
```

## 📊 Estructura de la Base de Datos

### Colecciones de Firestore:

#### `insumos`
```javascript
{
  id: string,
  nombre: string,
  categoria: 'Insumo' | 'Producto',
  unidad: 'gr' | 'ml' | 'unidad' | 'cm',
  costoPorUnidad: number,
  proveedor: string,
  fechaCompra: string,
  stock: number,
  tags: string[],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### `facturas`
```javascript
{
  id: string,
  numeroFactura: string,
  fecha: string,
  proveedorDetalles: {
    nombre: string,
    rfc: string,
    direccion: string
  },
  subtotal: number,
  impuestos: number,
  total: number,
  partidas: Array<{
    descripcion: string,
    cantidad: number,
    precioUnitario: number,
    importe: number
  }>,
  imageUrl?: string,
  procesada: boolean,
  insumosRegistrados: Insumo[],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### `productosTerminados`
```javascript
{
  id: string,
  nombre: string,
  descripcion: string,
  insumosUtilizados: Array<{
    insumoId: string,
    cantidad: number
  }>,
  costoManoDeObra: number,
  costosIndirectos: number,
  costoTotal: number,
  precioVentaSugerido: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### `proveedores`
```javascript
{
  id: string,
  nombre: string,
  rfc: string,
  direccion: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### `tags` (documento único)
```javascript
{
  id: 'global',
  tags: string[],
  updatedAt: timestamp
}
```

## 🔧 Funcionalidades Implementadas

### ✅ Carga de Facturas con OCR
- Subida de imágenes de facturas
- Procesamiento con Gemini AI Vision
- Extracción automática de datos
- Conversión a insumos
- Guardado en Firestore

### ✅ Gestión de Inventario
- CRUD completo de insumos
- Sistema de tags
- Filtros por categoría
- Validaciones de datos

### ✅ Dashboard
- Métricas financieras
- Gráficos de ingresos/costos
- Alertas de stock bajo

## 🚀 Deploy a Producción

### Opción 1: Vercel (Recomendado)

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Deploy automático

### Opción 2: Netlify

1. Conecta tu repositorio a Netlify
2. Configura build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Agrega variables de entorno

## 📱 Próximas Funcionalidades

- [ ] Calculadora de artesanías completa
- [ ] Venta de insumos fraccionados
- [ ] Reportes avanzados
- [ ] Autenticación de usuarios
- [ ] Backup automático
- [ ] Integración con APIs de precios

## 🐛 Troubleshooting

### Error de CORS
Si tienes problemas de CORS, verifica que las reglas de Firestore permitan las operaciones necesarias.

### Error de API Key
Asegúrate de que las variables de entorno estén correctamente configuradas y que las API keys sean válidas.

### Error de Storage
Verifica que Firebase Storage esté habilitado y que las reglas de seguridad permitan la subida de archivos.

## 📞 Soporte

Para soporte técnico o preguntas sobre la implementación, contacta al equipo de desarrollo.
