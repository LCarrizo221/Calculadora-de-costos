import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebaseConfig.js';

// Referencias a las colecciones
export const COLLECTIONS = {
  INSUMOS: 'insumos',
  PRODUCTOS_TERMINADOS: 'productosTerminados',
  FACTURAS: 'facturas',
  VENTAS: 'ventas',
  PROVEEDORES: 'proveedores',
  TAGS: 'tags'
};

/**
 * Servicio para gestionar insumos
 */
export const insumoService = {
  // Crear un nuevo insumo
  async create(insumo) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.INSUMOS), {
        ...insumo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...insumo };
    } catch (error) {
      console.error('Error creando insumo:', error);
      throw error;
    }
  },

  // Obtener todos los insumos
  async getAll() {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTIONS.INSUMOS));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo insumos:', error);
      throw error;
    }
  },

  // Obtener insumos por categoría
  async getByCategory(categoria) {
    try {
      const q = query(
        collection(db, COLLECTIONS.INSUMOS),
        where('categoria', '==', categoria)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo insumos por categoría:', error);
      throw error;
    }
  },

  // Actualizar un insumo
  async update(id, updates) {
    try {
      const docRef = doc(db, COLLECTIONS.INSUMOS, id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return { id, ...updates };
    } catch (error) {
      console.error('Error actualizando insumo:', error);
      throw error;
    }
  },

  // Eliminar un insumo
  async delete(id) {
    try {
      await deleteDoc(doc(db, COLLECTIONS.INSUMOS, id));
      return id;
    } catch (error) {
      console.error('Error eliminando insumo:', error);
      throw error;
    }
  },

  // Crear múltiples insumos (útil para importar desde facturas)
  async createBatch(insumos) {
    try {
      const batch = writeBatch(db);
      const createdInsumos = [];

      insumos.forEach(insumo => {
        const docRef = doc(collection(db, COLLECTIONS.INSUMOS));
        batch.set(docRef, {
          ...insumo,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        createdInsumos.push({ id: docRef.id, ...insumo });
      });

      await batch.commit();
      return createdInsumos;
    } catch (error) {
      console.error('Error creando insumos en lote:', error);
      throw error;
    }
  },

  // Obtener insumos por proveedor
  async getByProveedor(proveedor) {
    try {
      const q = query(
        collection(db, COLLECTIONS.INSUMOS),
        where('proveedor', '==', proveedor)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo insumos por proveedor:', error);
      throw error;
    }
  },

  // Obtener insumos por tags
  async getByTags(tags) {
    try {
      const q = query(
        collection(db, COLLECTIONS.INSUMOS),
        where('tags', 'array-contains-any', tags)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo insumos por tags:', error);
      throw error;
    }
  }
};

/**
 * Servicio para gestionar facturas
 */
export const facturaService = {
  // Crear una nueva factura
  async create(factura) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.FACTURAS), {
        ...factura,
        procesada: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...factura };
    } catch (error) {
      console.error('Error creando factura:', error);
      throw error;
    }
  },

  // Subir imagen de factura a Storage
  async uploadInvoiceImage(file, facturaId) {
    try {
      const storageRef = ref(storage, `facturas/${facturaId}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('Error subiendo imagen de factura:', error);
      throw error;
    }
  },

  // Obtener todas las facturas
  async getAll() {
    try {
      const q = query(
        collection(db, COLLECTIONS.FACTURAS),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo facturas:', error);
      throw error;
    }
  },

  // Marcar factura como procesada
  async markAsProcessed(id, insumosRegistrados) {
    try {
      const docRef = doc(db, COLLECTIONS.FACTURAS, id);
      await updateDoc(docRef, {
        procesada: true,
        insumosRegistrados,
        updatedAt: serverTimestamp()
      });
      return id;
    } catch (error) {
      console.error('Error marcando factura como procesada:', error);
      throw error;
    }
  }
};

/**
 * Servicio para gestionar productos terminados
 */
export const productoTerminadoService = {
  // Crear un nuevo producto terminado
  async create(producto) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.PRODUCTOS_TERMINADOS), {
        ...producto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...producto };
    } catch (error) {
      console.error('Error creando producto terminado:', error);
      throw error;
    }
  },

  // Obtener todos los productos terminados
  async getAll() {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTIONS.PRODUCTOS_TERMINADOS));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo productos terminados:', error);
      throw error;
    }
  }
};

/**
 * Servicio para gestionar tags
 */
export const tagService = {
  // Obtener todos los tags
  async getAll() {
    try {
      const docRef = doc(db, COLLECTIONS.TAGS, 'global');
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data().tags || [];
      } else {
        // Crear documento inicial con tags por defecto
        const defaultTags = ['Químicos', 'Resinas', 'Colorantes', 'Metales', 'Joyería', 'Modelado', 'Vidrio', 'Maderas', 'Textiles'];
        await this.updateAll(defaultTags);
        return defaultTags;
      }
    } catch (error) {
      console.error('Error obteniendo tags:', error);
      throw error;
    }
  },

  // Actualizar todos los tags
  async updateAll(tags) {
    try {
      const docRef = doc(db, COLLECTIONS.TAGS, 'global');
      await updateDoc(docRef, {
        tags: [...new Set(tags)], // Remover duplicados
        updatedAt: serverTimestamp()
      });
      return tags;
    } catch (error) {
      // Si el documento no existe, crearlo
      if (error.code === 'not-found') {
        const docRef = doc(db, COLLECTIONS.TAGS, 'global');
        await addDoc(collection(db, COLLECTIONS.TAGS), {
          tags: [...new Set(tags)],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        return tags;
      }
      console.error('Error actualizando tags:', error);
      throw error;
    }
  }
};

/**
 * Servicio para gestionar proveedores
 */
export const proveedorService = {
  // Crear o actualizar proveedor
  async upsert(proveedor) {
    try {
      const q = query(
        collection(db, COLLECTIONS.PROVEEDORES),
        where('nombre', '==', proveedor.nombre)
      );
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        // Crear nuevo proveedor
        const docRef = await addDoc(collection(db, COLLECTIONS.PROVEEDORES), {
          ...proveedor,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        return { id: docRef.id, ...proveedor };
      } else {
        // Actualizar proveedor existente
        const docRef = querySnapshot.docs[0];
        await updateDoc(docRef.ref, {
          ...proveedor,
          updatedAt: serverTimestamp()
        });
        return { id: docRef.id, ...proveedor };
      }
    } catch (error) {
      console.error('Error gestionando proveedor:', error);
      throw error;
    }
  },

  // Obtener todos los proveedores
  async getAll() {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTIONS.PROVEEDORES));
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo proveedores:', error);
      throw error;
    }
  }
};
