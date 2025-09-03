import { geminiModel } from './geminiConfig.js';

/**
 * Procesa una imagen de factura usando Gemini AI Vision
 * @param {File} imageFile - Archivo de imagen de la factura
 * @returns {Promise<Object>} - Datos extraídos de la factura
 */
export const processInvoiceWithOCR = async (imageFile) => {
  try {
    // Convertir archivo a base64
    const base64Image = await fileToBase64(imageFile);
    
    // Prompt optimizado para extraer datos de facturas
    const prompt = `
    Analiza esta imagen de factura y extrae la siguiente información en formato JSON:

    {
      "numeroFactura": "string",
      "fecha": "YYYY-MM-DD",
      "proveedor": {
        "nombre": "string",
        "rfc": "string",
        "direccion": "string"
      },
      "subtotal": number,
      "impuestos": number,
      "total": number,
      "partidas": [
        {
          "descripcion": "string",
          "cantidad": number,
          "precioUnitario": number,
          "importe": number,
          "unidad": "string (gr, ml, unidad, cm)"
        }
      ]
    }

    INSTRUCCIONES:
    1. Extrae TODOS los productos/insumos listados en la factura
    2. Si no encuentras la unidad, infiérela del contexto (ej: "resina" = gr, "pigmento" = ml)
    3. Si no encuentras el RFC, déjalo como string vacío
    4. Convierte todas las fechas al formato YYYY-MM-DD
    5. Asegúrate de que los números sean numéricos, no strings
    6. Si algún campo no está disponible, usa null o string vacío según corresponda
    7. Responde SOLO con el JSON válido, sin explicaciones adicionales
    `;

    // Procesar con Gemini Vision
    const result = await geminiModel.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: imageFile.type
        }
      }
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Limpiar y parsear JSON
    const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
    const extractedData = JSON.parse(cleanedText);
    
    // Validar y limpiar datos
    return validateAndCleanInvoiceData(extractedData);
    
  } catch (error) {
    console.error('Error procesando factura con OCR:', error);
    throw new Error(`Error al procesar la factura: ${error.message}`);
  }
};

/**
 * Convierte un archivo a base64
 * @param {File} file - Archivo a convertir
 * @returns {Promise<string>} - String base64
 */
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]; // Remover el prefijo data:image/...
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

/**
 * Valida y limpia los datos extraídos de la factura
 * @param {Object} data - Datos extraídos
 * @returns {Object} - Datos validados y limpios
 */
const validateAndCleanInvoiceData = (data) => {
  const cleaned = {
    numeroFactura: data.numeroFactura || '',
    fecha: data.fecha || new Date().toISOString().split('T')[0],
    proveedor: {
      nombre: data.proveedor?.nombre || '',
      rfc: data.proveedor?.rfc || '',
      direccion: data.proveedor?.direccion || ''
    },
    subtotal: parseFloat(data.subtotal) || 0,
    impuestos: parseFloat(data.impuestos) || 0,
    total: parseFloat(data.total) || 0,
    partidas: (data.partidas || []).map(partida => ({
      descripcion: partida.descripcion || '',
      cantidad: parseFloat(partida.cantidad) || 0,
      precioUnitario: parseFloat(partida.precioUnitario) || 0,
      importe: parseFloat(partida.importe) || 0,
      unidad: partida.unidad || 'unidad'
    }))
  };

  return cleaned;
};

/**
 * Convierte partidas de factura a insumos
 * @param {Array} partidas - Partidas de la factura
 * @param {string} proveedor - Nombre del proveedor
 * @param {string} fechaCompra - Fecha de compra
 * @returns {Array} - Array de insumos
 */
export const convertPartidasToInsumos = (partidas, proveedor, fechaCompra) => {
  return partidas.map((partida, index) => ({
    id: `temp_${Date.now()}_${index}`,
    nombre: partida.descripcion,
    categoria: 'Insumo',
    unidad: partida.unidad,
    costoPorUnidad: partida.precioUnitario,
    proveedor: proveedor,
    fechaCompra: fechaCompra,
    stock: partida.cantidad,
    tags: generateTagsFromDescription(partida.descripcion)
  }));
};

/**
 * Genera tags automáticamente basado en la descripción del insumo
 * @param {string} description - Descripción del insumo
 * @returns {Array} - Array de tags
 */
const generateTagsFromDescription = (description) => {
  const tags = [];
  const desc = description.toLowerCase();
  
  // Mapeo de palabras clave a tags
  const tagMapping = {
    'resina': ['Químicos', 'Resinas'],
    'epoxi': ['Químicos', 'Resinas'],
    'pigmento': ['Colorantes'],
    'color': ['Colorantes'],
    'gancho': ['Metales', 'Joyería'],
    'cadena': ['Metales'],
    'acero': ['Metales'],
    'arcilla': ['Modelado'],
    'polimérica': ['Modelado'],
    'cristal': ['Vidrio'],
    'vidrio': ['Vidrio'],
    'madera': ['Maderas'],
    'tela': ['Textiles'],
    'hilo': ['Textiles']
  };
  
  Object.entries(tagMapping).forEach(([keyword, tagList]) => {
    if (desc.includes(keyword)) {
      tags.push(...tagList);
    }
  });
  
  // Remover duplicados
  return [...new Set(tags)];
};
