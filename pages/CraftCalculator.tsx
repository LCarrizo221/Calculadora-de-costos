import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import TagInput from '../components/ui/TagInput';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import { Insumo, ProductoTerminado } from '../types';
import { insumoService, productoTerminadoService, tagService } from '../services/firestoreService.js';

const PlusCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
);

interface InsumoUtilizado {
    insumoId: string;
    cantidad: number;
    insumo?: Insumo; // Para mostrar información del insumo
}

const CraftCalculator: React.FC = () => {
    // Estados para datos del producto
    const [productName, setProductName] = useState('');
    const [productDescription, setProductDescription] = useState('');
    const [initialStock, setInitialStock] = useState(1);
    const [productTags, setProductTags] = useState<string[]>([]);
    
    // Estados para insumos
    const [availableInsumos, setAvailableInsumos] = useState<Insumo[]>([]);
    const [insumosUtilizados, setInsumosUtilizados] = useState<InsumoUtilizado[]>([]);
    const [allTags, setAllTags] = useState<string[]>([]);
    
    // Estados para costos
    const [manoDeObra, setManoDeObra] = useState(25.00);
    const [costosIndirectos, setCostosIndirectos] = useState(5.00);
    const [margenGanancia, setMargenGanancia] = useState(100);
    
    // Estados de UI
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    
    // Cargar datos desde Firestore
    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true);
                setError(null);
                
                const [insumos, tags] = await Promise.all([
                    insumoService.getByCategory('Insumo'),
                    tagService.getAll()
                ]);
                
                setAvailableInsumos(insumos);
                setAllTags(tags);
            } catch (err) {
                console.error('Error cargando datos:', err);
                setError('Error al cargar los datos');
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);
    
    // Calcular costos dinámicamente
    const costoInsumos = insumosUtilizados.reduce((total, item) => {
        const insumo = availableInsumos.find(i => i.id === item.insumoId);
        return total + (insumo ? insumo.costoPorUnidad * item.cantidad : 0);
    }, 0);
    
    const costoTotal = costoInsumos + manoDeObra + costosIndirectos;
    const precioVentaSugerido = costoTotal * (1 + margenGanancia / 100);

    // Funciones para manejar insumos utilizados
    const handleAddInsumo = (insumoId: string) => {
        const insumo = availableInsumos.find(i => i.id === insumoId);
        if (insumo && !insumosUtilizados.find(item => item.insumoId === insumoId)) {
            setInsumosUtilizados(prev => [...prev, {
                insumoId,
                cantidad: 1,
                insumo
            }]);
        }
    };

    const handleUpdateCantidad = (insumoId: string, cantidad: number) => {
        if (cantidad <= 0) {
            handleRemoveInsumo(insumoId);
            return;
        }
        
        setInsumosUtilizados(prev => 
            prev.map(item => 
                item.insumoId === insumoId 
                    ? { ...item, cantidad, insumo: availableInsumos.find(i => i.id === insumoId) }
                    : item
            )
        );
    };

    const handleRemoveInsumo = (insumoId: string) => {
        setInsumosUtilizados(prev => prev.filter(item => item.insumoId !== insumoId));
    };

    const handleSaveProduct = async () => {
        if (!productName.trim()) {
            setError('Por favor, introduce un nombre para el producto.');
            return;
        }

        if (insumosUtilizados.length === 0) {
            setError('Por favor, agrega al menos un insumo al producto.');
            return;
        }

        try {
            setIsSaving(true);
            setError(null);

            // Crear el producto terminado
            const productoTerminado: Omit<ProductoTerminado, 'id'> = {
                nombre: productName,
                descripcion: productDescription,
                insumosUtilizados: insumosUtilizados.map(item => ({
                    insumoId: item.insumoId,
                    cantidad: item.cantidad
                })),
                costoManoDeObra: manoDeObra,
                costosIndirectos: costosIndirectos,
                costoTotal: costoTotal,
                precioVentaSugerido: precioVentaSugerido
            };

            // Guardar producto terminado
            await productoTerminadoService.create(productoTerminado);

            // Crear el insumo del producto para el inventario
            const newProduct: Omit<Insumo, 'id'> = {
                nombre: productName,
                categoria: 'Producto',
                stock: initialStock,
                unidad: 'unidad',
                costoPorUnidad: costoTotal,
                proveedor: 'Producción Propia',
                fechaCompra: new Date().toISOString(),
                tags: productTags,
            };

            // Guardar en inventario
            await insumoService.create(newProduct);

            // Actualizar tags globales si hay nuevos
            if (productTags.length > 0) {
                const newTags = productTags.filter(tag => !allTags.includes(tag));
                if (newTags.length > 0) {
                    const updatedTags = [...allTags, ...newTags];
                    await tagService.updateAll(updatedTags);
                    setAllTags(updatedTags);
                }
            }

            setSaveStatus('success');
            
            // Reset form
            setProductName('');
            setProductDescription('');
            setInitialStock(1);
            setProductTags([]);
            setInsumosUtilizados([]);
            setManoDeObra(25.00);
            setCostosIndirectos(5.00);
            setMargenGanancia(100);

        } catch (err) {
            console.error('Error guardando producto:', err);
            setError('Error al guardar el producto');
            setSaveStatus('error');
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Calcular Costo de Artesanía</h1>
            <p className="text-muted-foreground">Define un nuevo producto terminado, agrega los insumos y costos asociados para calcular su precio de venta.</p>

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive">{error}</p>
                    <button 
                        onClick={() => setError(null)}
                        className="text-xs text-destructive/70 hover:text-destructive mt-1"
                    >
                        Cerrar
                    </button>
                </div>
            )}

            {/* Loading State */}
            {isLoading && (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <span className="ml-2 text-muted-foreground">Cargando insumos disponibles...</span>
                </div>
            )}

            {/* Success Message */}
            {saveStatus === 'success' && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <p className="text-green-800 font-medium">
                            ¡Producto guardado exitosamente! Se ha agregado al inventario.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Información del Producto">
                        <div className="space-y-4">
                            <Input 
                                id="productName" 
                                label="Nombre del Producto" 
                                placeholder="Ej: Aros de resina" 
                                value={productName} 
                                onChange={e => setProductName(e.target.value)}
                                required
                            />
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-muted-foreground mb-1">Descripción</label>
                                <textarea 
                                    id="description" 
                                    rows={3} 
                                    className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" 
                                    placeholder="Describe tu producto..."
                                    value={productDescription}
                                    onChange={e => setProductDescription(e.target.value)}
                                />
                            </div>
                        </div>
                    </Card>
                    <Card title="Insumos Utilizados">
                        {insumosUtilizados.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <p>No hay insumos agregados</p>
                                <p className="text-sm">Selecciona insumos de la lista de abajo</p>
                            </div>
                        ) : (
                            <Table headers={['Insumo', 'Cantidad', 'Unidad', 'Costo Unit.', 'Costo Total', '']}>
                                {insumosUtilizados.map((item) => {
                                    const insumo = availableInsumos.find(i => i.id === item.insumoId);
                                    if (!insumo) return null;
                                    
                                    const costoTotal = insumo.costoPorUnidad * item.cantidad;
                                    
                                    return (
                                        <tr key={item.insumoId}>
                                            <td className="px-6 py-4 font-medium">{insumo.nombre}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    value={item.cantidad}
                                                    onChange={(e) => handleUpdateCantidad(item.insumoId, parseFloat(e.target.value) || 0)}
                                                    className="w-20 px-2 py-1 bg-input border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                                                    min="0"
                                                    step="0.01"
                                                />
                                            </td>
                                            <td className="px-6 py-4">{insumo.unidad}</td>
                                            <td className="px-6 py-4">${insumo.costoPorUnidad.toFixed(2)}</td>
                                            <td className="px-6 py-4 font-semibold">${costoTotal.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => handleRemoveInsumo(item.insumoId)}
                                                    className="text-destructive hover:text-destructive/80"
                                                >
                                                    ×
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </Table>
                        )}
                        
                        {/* Selector de insumos disponibles */}
                        <div className="mt-4 space-y-2">
                            <label className="block text-sm font-medium text-muted-foreground">Agregar Insumo:</label>
                            <div className="flex gap-2">
                                <Select
                                    value=""
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            handleAddInsumo(e.target.value);
                                            e.target.value = '';
                                        }
                                    }}
                                    className="flex-1"
                                >
                                    <option value="">Seleccionar insumo...</option>
                                    {availableInsumos
                                        .filter(insumo => !insumosUtilizados.find(item => item.insumoId === insumo.id))
                                        .map(insumo => (
                                            <option key={insumo.id} value={insumo.id}>
                                                {insumo.nombre} (${insumo.costoPorUnidad.toFixed(2)}/{insumo.unidad})
                                            </option>
                                        ))
                                    }
                                </Select>
                            </div>
                        </div>
                    </Card>
                     <Card title="Costos Adicionales y Clasificación">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <Input 
                                id="laborCost" 
                                type="number" 
                                label="Mano de Obra ($)" 
                                placeholder="25.00" 
                                value={manoDeObra}
                                onChange={e => setManoDeObra(parseFloat(e.target.value) || 0)}
                                step="0.01"
                                min="0"
                             />
                             <Input 
                                id="overheadCost" 
                                type="number" 
                                label="Costos Indirectos ($)" 
                                placeholder="5.00" 
                                value={costosIndirectos}
                                onChange={e => setCostosIndirectos(parseFloat(e.target.value) || 0)}
                                step="0.01"
                                min="0"
                             />
                        </div>
                        <div className="mt-4">
                            <TagInput 
                                label="Etiquetas del Producto (Tags)"
                                allTags={allTags}
                                selectedTags={productTags}
                                onSelectedTagsChange={setProductTags}
                                onAllTagsChange={setAllTags}
                            />
                        </div>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                     <Card title="Resumen de Costos" className="sticky top-8">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Costo de Insumos:</span>
                                <span>${costoInsumos.toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Mano de Obra:</span>
                                <span>${manoDeObra.toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Costos Indirectos:</span>
                                <span>${costosIndirectos.toFixed(2)}</span>
                            </div>
                            <hr className="border-border"/>
                             <div className="flex justify-between text-lg font-bold">
                                <span className="text-foreground">Costo Total:</span>
                                <span className="text-primary">${costoTotal.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="mt-6 space-y-4">
                            <Input 
                                id="profitMargin" 
                                type="number" 
                                label="Margen de Ganancia (%)" 
                                placeholder="100"
                                value={margenGanancia}
                                onChange={e => setMargenGanancia(parseFloat(e.target.value) || 0)}
                                min="0"
                                step="1"
                            />
                             <Input 
                                id="initialStock" 
                                type="number" 
                                label="Stock Inicial del Producto" 
                                value={initialStock} 
                                onChange={e => setInitialStock(parseInt(e.target.value, 10) || 0)} 
                                min="0" 
                            />
                            <div className="bg-secondary p-4 rounded-md text-center">
                                <p className="text-muted-foreground">Precio de Venta Sugerido</p>
                                <p className="text-3xl font-bold text-primary-foreground">${precioVentaSugerido.toFixed(2)}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Margen: {margenGanancia}% (${(precioVentaSugerido - costoTotal).toFixed(2)})
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <Button 
                                onClick={handleSaveProduct}
                                disabled={isSaving || isLoading}
                                className="flex items-center gap-2"
                            >
                                {isSaving ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        Guardando...
                                    </>
                                ) : (
                                    'Guardar Producto'
                                )}
                            </Button>
                        </div>
                     </Card>
                </div>
            </div>
        </div>
    );
};

export default CraftCalculator;
