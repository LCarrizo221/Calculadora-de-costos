// Representa un insumo individual en la colección 'insumos' de Firestore.
export type Categoria = 'Insumo' | 'Producto';

export interface Insumo {
  id: string;
  nombre: string;
  categoria: Categoria;
  unidad: 'gr' | 'ml' | 'unidad' | 'cm';
  costoPorUnidad: number;
  proveedor: string;
  fechaCompra: string; // ISO 8601 date string
  stock: number;
  tags?: string[];
  // Nuevos campos para referencia a factura de origen
  facturaOrigen?: {
    id: string;
    numeroFactura: string;
    fecha: string;
  };
  precioUnitario?: number;
  importe?: number;
  cantidad?: number;
}

// Representa un producto terminado en la colección 'productosTerminados' de Firestore.
export interface ProductoTerminado {
  id: string;
  nombre: string;
  descripcion: string;
  insumosUtilizados: {
    insumoId: string;
    cantidad: number;
  }[];
  costoManoDeObra: number;
  costosIndirectos: number; // e.g., packaging, marketing
  costoTotal: number;
  precioVentaSugerido: number;
}

// Representa una factura en la colección 'facturas' de Firestore.
export interface Factura {
  id: string;
  numeroFactura: string;
  fecha: string; // ISO 8601 date string
  proveedorDetalles: {
    nombre: string;
    rfc: string;
    direccion: string;
  };
  subtotal: number;
  impuestos: number; // Monto total de impuestos
  total: number;
  partidas: {
    descripcion: string;
    cantidad: number;
    precioUnitario: number;
    importe: number;
  }[];
  imageUrl?: string; // URL de la imagen de la factura en Firebase Storage
  procesada: boolean;
  insumosRegistrados: Insumo[];
  fechaProcesamiento?: string; // Fecha cuando se procesó la factura
}

// Nuevos tipos para el procesamiento de facturas
export interface ResultadoProcesamientoFactura {
  insumosCreados: Insumo[];
  facturaActualizada: Factura;
}

export interface ResultadoProcesamientoLote {
  facturaId: string;
  exito: boolean;
  resultado?: ResultadoProcesamientoFactura;
  error?: string;
}

export interface EstadisticasProcesamiento {
  facturasProcesadas: number;
  facturasNoProcesadas: number;
  totalFacturas: number;
  totalInsumos: number;
  porcentajeProcesamiento: number;
}