import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Badge from '../ui/Badge';
import { Factura, Insumo } from '../../types';
import { facturaService, insumoService, proveedorService, tagService } from '../../services/firestoreService.js';

const PlusCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" x2="12" y1="8" y2="16"/>
        <line x1="8" x2="16" y1="12" y2="12"/>
    </svg>
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3,6 5,6 21,6"/>
        <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20,6 9,17 4,12"/>
    </svg>
);

interface ManualInvoiceFormProps {
    onInvoiceSaved?: (factura: Factura, insumos: Insumo[]) => void;
    onTagsUpdated?: (tags: string[]) => void;
}

interface Partida {
    descripcion: string;
    cantidad: number;
    precioUnitario: number;
    importe: number;
}

const ManualInvoiceForm: React.FC<ManualInvoiceFormProps> = ({ onInvoiceSaved, onTagsUpdated }) => {
    // Estado del formulario principal
    const [formData, setFormData] = useState({
        numeroFactura: '',
        fecha: new Date().toISOString().split('T')[0],
        proveedor: {
            nombre: '',
            rfc: '',
            direccion: ''
        },
        subtotal: 0,
        impuestos: 0,
        total: 0
    });

    // Estado de las partidas
    const [partidas, setPartidas] = useState<Partida[]>([
        {
            descripcion: '',
            cantidad: 1,
            precioUnitario: 0,
            importe: 0
        }
    ]);

    // Estado de los insumos procesados
    const [insumos, setInsumos] = useState<Insumo[]>([]);

    // Estados de UI
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [editingTagsIndex, setEditingTagsIndex] = useState<number | null>(null);
    const [newTag, setNewTag] = useState('');

    // Manejar cambios en el formulario principal
    const handleFormChange = (field: string, value: any) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent as keyof typeof prev],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    // Calcular totales automáticamente
    const calculateTotals = () => {
        const subtotal = partidas.reduce((sum, partida) => sum + partida.importe, 0);
        const impuestos = subtotal * 0.16; // 16% IVA por defecto
        const total = subtotal + impuestos;

        setFormData(prev => ({
            ...prev,
            subtotal,
            impuestos,
            total
        }));
    };

    // Manejar cambios en las partidas
    const handlePartidaChange = (index: number, field: keyof Partida, value: any) => {
        const newPartidas = [...partidas];
        newPartidas[index] = { ...newPartidas[index], [field]: value };

        // Calcular importe automáticamente
        if (field === 'cantidad' || field === 'precioUnitario') {
            newPartidas[index].importe = newPartidas[index].cantidad * newPartidas[index].precioUnitario;
        }

        setPartidas(newPartidas);
        calculateTotals();
    };

    // Agregar nueva partida
    const addPartida = () => {
        setPartidas(prev => [...prev, {
            descripcion: '',
            cantidad: 1,
            precioUnitario: 0,
            importe: 0
        }]);
    };

    // Eliminar partida
    const removePartida = (index: number) => {
        if (partidas.length > 1) {
            setPartidas(prev => prev.filter((_, i) => i !== index));
        }
    };

    // Procesar partidas y crear insumos
    const processPartidas = () => {
        const processedInsumos: Insumo[] = partidas.map((partida, index) => {
            // Determinar unidad basándose en la descripción
            const descripcionLower = partida.descripcion.toLowerCase();
            let unidad: 'gr' | 'ml' | 'unidad' | 'cm' = 'unidad';
            
            if (descripcionLower.includes('kg') || descripcionLower.includes('gramos') || descripcionLower.includes('gr')) {
                unidad = 'gr';
            } else if (descripcionLower.includes('litros') || descripcionLower.includes('ml') || descripcionLower.includes('cc')) {
                unidad = 'ml';
            } else if (descripcionLower.includes('metros') || descripcionLower.includes('cm') || descripcionLower.includes('mm')) {
                unidad = 'cm';
            }

            // Determinar categoría
            let categoria: 'Insumo' | 'Producto' = 'Insumo';
            if (descripcionLower.includes('producto') || descripcionLower.includes('terminado')) {
                categoria = 'Producto';
            }

            // Generar tags automáticos
            const tags: string[] = [];
            if (descripcionLower.includes('resina')) tags.push('Resinas');
            if (descripcionLower.includes('metal') || descripcionLower.includes('alambre')) tags.push('Metales');
            if (descripcionLower.includes('cristal') || descripcionLower.includes('vidrio')) tags.push('Vidrio');
            if (descripcionLower.includes('madera')) tags.push('Maderas');
            if (descripcionLower.includes('color') || descripcionLower.includes('pigmento')) tags.push('Colorantes');
            if (descripcionLower.includes('químico') || descripcionLower.includes('ácido')) tags.push('Químicos');
            if (descripcionLower.includes('textil') || descripcionLower.includes('tela')) tags.push('Textiles');

            return {
                id: `temp_${index}`,
                nombre: partida.descripcion,
                categoria,
                unidad,
                costoPorUnidad: partida.precioUnitario,
                proveedor: formData.proveedor.nombre,
                fechaCompra: formData.fecha,
                stock: partida.cantidad,
                tags,
                precioUnitario: partida.precioUnitario,
                importe: partida.importe,
                cantidad: partida.cantidad
            };
        });

        setInsumos(processedInsumos);
        setIsProcessing(false);
    };

    // Guardar factura y insumos
    const saveInvoice = async () => {
        // Validaciones
        if (!formData.numeroFactura.trim()) {
            setErrorMessage('El número de factura es requerido');
            return;
        }
        if (!formData.proveedor.nombre.trim()) {
            setErrorMessage('El nombre del proveedor es requerido');
            return;
        }
        if (partidas.some(p => !p.descripcion.trim() || p.cantidad <= 0 || p.precioUnitario < 0)) {
            setErrorMessage('Por favor completa todas las partidas con datos válidos');
            return;
        }

        setIsSaving(true);
        setSaveStatus('idle');
        setErrorMessage('');

        try {
            // 1. Guardar proveedor
            await proveedorService.upsert(formData.proveedor);

            // 2. Crear factura
            const factura: Omit<Factura, 'id'> = {
                numeroFactura: formData.numeroFactura,
                fecha: formData.fecha,
                proveedorDetalles: formData.proveedor,
                subtotal: formData.subtotal,
                impuestos: formData.impuestos,
                total: formData.total,
                partidas,
                procesada: false,
                insumosRegistrados: []
            };

            const savedFactura = await facturaService.create(factura);

            // 3. Guardar insumos
            const savedInsumos = await insumoService.createBatch(insumos);

            // 4. Actualizar tags globales
            const allTags = Array.from(new Set(insumos.flatMap(insumo => insumo.tags || [])));
            if (allTags.length > 0) {
                const currentTags = await tagService.getAll();
                const updatedTags = [...new Set([...currentTags, ...allTags])];
                await tagService.updateAll(updatedTags);
                onTagsUpdated?.(updatedTags);
            }

            // 5. Marcar factura como procesada
            await facturaService.markAsProcessed(savedFactura.id, savedInsumos);

            setSaveStatus('success');
            onInvoiceSaved?.({ ...savedFactura, id: savedFactura.id }, savedInsumos);

            // Reset form
            resetForm();

        } catch (error) {
            console.error('Error guardando factura:', error);
            setSaveStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Error al guardar la factura');
        } finally {
            setIsSaving(false);
        }
    };

    // Resetear formulario
    const resetForm = () => {
        setFormData({
            numeroFactura: '',
            fecha: new Date().toISOString().split('T')[0],
            proveedor: { nombre: '', rfc: '', direccion: '' },
            subtotal: 0,
            impuestos: 0,
            total: 0
        });
        setPartidas([{ descripcion: '', cantidad: 1, precioUnitario: 0, importe: 0 }]);
        setInsumos([]);
        setSaveStatus('idle');
        setErrorMessage('');
    };

    // Manejar edición de insumos
    const handleInsumoEdit = (index: number, field: keyof Insumo, value: any) => {
        setInsumos(prev => 
            prev.map((insumo, i) => 
                i === index ? { ...insumo, [field]: value } : insumo
            )
        );
    };

    // Manejar tags de insumos
    const handleEditTags = (index: number) => {
        setEditingTagsIndex(index);
        setNewTag('');
    };

    const handleAddTag = (index: number) => {
        if (newTag.trim() && !insumos[index].tags?.includes(newTag.trim())) {
            setInsumos(prev => 
                prev.map((insumo, i) => 
                    i === index 
                        ? { ...insumo, tags: [...(insumo.tags || []), newTag.trim()] }
                        : insumo
                )
            );
            setNewTag('');
        }
    };

    const handleRemoveTag = (index: number, tagToRemove: string) => {
        setInsumos(prev => 
            prev.map((insumo, i) => 
                i === index 
                    ? { ...insumo, tags: insumo.tags?.filter(tag => tag !== tagToRemove) || [] }
                    : insumo
            )
        );
    };

    const handleCloseTagEditor = () => {
        setEditingTagsIndex(null);
        setNewTag('');
    };

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-3xl font-bold">Cargar Factura Manualmente</h1>
                <p className="text-muted-foreground mt-2">
                    Ingresa los datos de tu factura y sus partidas para crear insumos en el inventario
                </p>
            </div>

            {/* Formulario Principal */}
            <Card title="Información de la Factura">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <Input
                            label="Número de Factura"
                            value={formData.numeroFactura}
                            onChange={(value) => handleFormChange('numeroFactura', value)}
                            placeholder="FAC-2024-001"
                            required
                        />
                        <Input
                            label="Fecha"
                            type="date"
                            value={formData.fecha}
                            onChange={(value) => handleFormChange('fecha', value)}
                            required
                        />
                    </div>
                    <div className="space-y-4">
                        <Input
                            label="Nombre del Proveedor"
                            value={formData.proveedor.nombre}
                            onChange={(value) => handleFormChange('proveedor.nombre', value)}
                            placeholder="Nombre del proveedor"
                            required
                        />
                        <Input
                            label="RFC del Proveedor"
                            value={formData.proveedor.rfc}
                            onChange={(value) => handleFormChange('proveedor.rfc', value)}
                            placeholder="RFC del proveedor"
                        />
                    </div>
                </div>
                <div className="mt-4">
                    <Input
                        label="Dirección del Proveedor"
                        value={formData.proveedor.direccion}
                        onChange={(value) => handleFormChange('proveedor.direccion', value)}
                        placeholder="Dirección completa del proveedor"
                    />
                </div>
            </Card>

            {/* Partidas de la Factura */}
            <Card title="Partidas de la Factura">
                <div className="space-y-4">
                    {partidas.map((partida, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end p-4 border border-border rounded-lg">
                            <div>
                                <label className="block text-sm font-medium mb-1">Descripción</label>
                                <Input
                                    value={partida.descripcion}
                                    onChange={(value) => handlePartidaChange(index, 'descripcion', value)}
                                    placeholder="Descripción del producto"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Cantidad</label>
                                <Input
                                    type="number"
                                    value={partida.cantidad}
                                    onChange={(value) => handlePartidaChange(index, 'cantidad', parseFloat(value) || 0)}
                                    min="0"
                                    step="0.01"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Precio Unitario</label>
                                <Input
                                    type="number"
                                    value={partida.precioUnitario}
                                    onChange={(value) => handlePartidaChange(index, 'precioUnitario', parseFloat(value) || 0)}
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Importe</label>
                                <Input
                                    type="number"
                                    value={partida.importe.toFixed(2)}
                                    disabled
                                    className="bg-muted"
                                />
                            </div>
                            <div className="flex justify-center">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => removePartida(index)}
                                    disabled={partidas.length === 1}
                                    className="flex items-center gap-2"
                                >
                                    <TrashIcon />
                                    Eliminar
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-4 flex justify-between items-center">
                    <Button
                        variant="secondary"
                        onClick={addPartida}
                        className="flex items-center gap-2"
                    >
                        <PlusCircleIcon />
                        Agregar Partida
                    </Button>
                    
                    <div className="text-right space-y-1">
                        <p className="text-sm">
                            <span className="text-muted-foreground">Subtotal:</span>
                            <span className="ml-2 font-semibold">${formData.subtotal.toFixed(2)}</span>
                        </p>
                        <p className="text-sm">
                            <span className="text-muted-foreground">Impuestos (16%):</span>
                            <span className="ml-2 font-semibold">${formData.impuestos.toFixed(2)}</span>
                        </p>
                        <p className="text-lg font-bold text-primary">
                            <span className="text-muted-foreground">Total:</span>
                            <span className="ml-2">${formData.total.toFixed(2)}</span>
                        </p>
                    </div>
                </div>
            </Card>

            {/* Botón de Procesamiento */}
            {!isProcessing && partidas.some(p => p.descripcion.trim() && p.cantidad > 0 && p.precioUnitario > 0) && (
                <div className="text-center">
                    <Button
                        onClick={() => {
                            setIsProcessing(true);
                            processPartidas();
                        }}
                        size="lg"
                        className="px-8"
                    >
                        Procesar Partidas y Crear Insumos
                    </Button>
                </div>
            )}

            {/* Vista de Insumos Procesados */}
            {insumos.length > 0 && (
                <Card title="Insumos Generados - Editar antes de guardar">
                    <div className="space-y-4">
                        {insumos.map((insumo, index) => (
                            <div key={index} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center p-4 border border-border rounded-lg">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Nombre</label>
                                    <Input
                                        value={insumo.nombre}
                                        onChange={(value) => handleInsumoEdit(index, 'nombre', value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Categoría</label>
                                    <Select
                                        value={insumo.categoria}
                                        onChange={(value) => handleInsumoEdit(index, 'categoria', value)}
                                        options={[
                                            { value: 'Insumo', label: 'Insumo' },
                                            { value: 'Producto', label: 'Producto' }
                                        ]}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Unidad</label>
                                    <Select
                                        value={insumo.unidad}
                                        onChange={(value) => handleInsumoEdit(index, 'unidad', value)}
                                        options={[
                                            { value: 'gr', label: 'Gramos (gr)' },
                                            { value: 'ml', label: 'Mililitros (ml)' },
                                            { value: 'unidad', label: 'Unidad' },
                                            { value: 'cm', label: 'Centímetros (cm)' }
                                        ]}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Stock</label>
                                    <Input
                                        type="number"
                                        value={insumo.stock}
                                        onChange={(value) => handleInsumoEdit(index, 'stock', parseFloat(value) || 0)}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Costo por Unidad</label>
                                    <Input
                                        type="number"
                                        value={insumo.costoPorUnidad}
                                        onChange={(value) => handleInsumoEdit(index, 'costoPorUnidad', parseFloat(value) || 0)}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Tags</label>
                                    {editingTagsIndex === index ? (
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap gap-1">
                                                {insumo.tags?.map(tag => (
                                                    <Badge key={tag} variant="outline" className="text-xs flex items-center gap-1">
                                                        {tag}
                                                        <button
                                                            onClick={() => handleRemoveTag(index, tag)}
                                                            className="text-destructive hover:text-destructive/80"
                                                        >
                                                            ×
                                                        </button>
                                                    </Badge>
                                                ))}
                                            </div>
                                            <div className="flex gap-2">
                                                <Input
                                                    value={newTag}
                                                    onChange={setNewTag}
                                                    placeholder="Nuevo tag"
                                                    size="sm"
                                                    onKeyPress={(e) => e.key === 'Enter' && handleAddTag(index)}
                                                />
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleAddTag(index)}
                                                >
                                                    +
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={handleCloseTagEditor}
                                                >
                                                    ✓
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap gap-1">
                                                {insumo.tags?.map(tag => (
                                                    <Badge key={tag} variant="outline" className="text-xs">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEditTags(index)}
                                            >
                                                Editar Tags
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Resumen de costos */}
                    <div className="mt-6 bg-secondary p-4 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Insumos</p>
                                <p className="text-2xl font-bold text-primary">{insumos.length}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Costo Total</p>
                                <p className="text-2xl font-bold text-primary">
                                    ${insumos.reduce((total, insumo) => 
                                        total + (insumo.stock * insumo.costoPorUnidad), 0
                                    ).toFixed(2)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Stock Total</p>
                                <p className="text-2xl font-bold text-primary">
                                    {insumos.reduce((total, insumo) => total + insumo.stock, 0)} unidades
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            {/* Botones de Acción */}
            {insumos.length > 0 && (
                <div className="flex justify-center gap-4">
                    <Button
                        variant="secondary"
                        onClick={resetForm}
                        size="lg"
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={saveInvoice}
                        disabled={isSaving}
                        size="lg"
                        className="px-8"
                    >
                        {isSaving ? 'Guardando...' : 'Guardar Factura e Insumos'}
                    </Button>
                </div>
            )}

            {/* Mensajes de Estado */}
            {errorMessage && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive">{errorMessage}</p>
                </div>
            )}

            {saveStatus === 'success' && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center gap-2">
                        <CheckIcon />
                        <p className="text-green-800 font-medium">
                            ¡Factura guardada exitosamente! Los insumos han sido agregados al inventario.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManualInvoiceForm;
