
import React, { useState, useRef } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import ManualInvoiceForm from '../components/forms/ManualInvoiceForm';
import { processInvoiceWithOCR, convertPartidasToInsumos } from '../services/ocrService.js';
import { facturaService, insumoService, proveedorService, tagService } from '../services/firestoreService.js';
import { Factura, Insumo } from '../types';

const UploadCloudIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
);

const LoadingSpinner = () => (
    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg>
);

const PlusCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
);

const FileTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
        <polyline points="14,2 14,8 20,8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10,9 9,9 8,9"/>
    </svg>
);

const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
        <circle cx="12" cy="13" r="3"/>
    </svg>
);

interface InvoiceUploadProps {
    onInsumosAdded?: (insumos: Insumo[]) => void;
    onTagsUpdated?: (tags: string[]) => void;
}

type UploadMode = 'ocr' | 'manual';

const InvoiceUpload: React.FC<InvoiceUploadProps> = ({ onInsumosAdded, onTagsUpdated }) => {
    const [uploadMode, setUploadMode] = useState<UploadMode>('ocr');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [extractedData, setExtractedData] = useState<any>(null);
    const [processedInsumos, setProcessedInsumos] = useState<Insumo[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [editingTagsIndex, setEditingTagsIndex] = useState<number | null>(null);
    const [newTag, setNewTag] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Validar tipo de archivo
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrorMessage('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP)');
                return;
            }
            
            // Validar tamaño (10MB)
            if (file.size > 10 * 1024 * 1024) {
                setErrorMessage('El archivo es demasiado grande. Máximo 10MB');
                return;
            }
            
            setSelectedFile(file);
            setExtractedData(null);
            setProcessedInsumos([]);
            setSaveStatus('idle');
            setErrorMessage('');
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
            setExtractedData(null);
            setProcessedInsumos([]);
            setSaveStatus('idle');
            setErrorMessage('');
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const processInvoice = async () => {
        if (!selectedFile) return;
        
        setIsProcessing(true);
        setErrorMessage('');
        
        try {
            // Procesar con OCR
            const data = await processInvoiceWithOCR(selectedFile);
            setExtractedData(data);
            
            // Convertir partidas a insumos
            const insumos = convertPartidasToInsumos(
                data.partidas,
                data.proveedor.nombre,
                data.fecha
            );
            setProcessedInsumos(insumos);
            
        } catch (error) {
            console.error('Error procesando factura:', error);
            setErrorMessage(error instanceof Error ? error.message : 'Error al procesar la factura');
        } finally {
            setIsProcessing(false);
        }
    };

    const saveToDatabase = async () => {
        if (!extractedData || processedInsumos.length === 0) return;
        
        // Validar que todos los insumos tengan datos válidos
        const invalidInsumos = processedInsumos.filter(insumo => 
            !insumo.nombre.trim() || 
            insumo.stock <= 0 || 
            insumo.costoPorUnidad < 0
        );
        
        if (invalidInsumos.length > 0) {
            setErrorMessage('Por favor, completa todos los campos requeridos y verifica que las cantidades y costos sean válidos.');
            return;
        }
        
        setIsSaving(true);
        setSaveStatus('idle');
        
        try {
            // 1. Guardar proveedor
            await proveedorService.upsert(extractedData.proveedor);
            
            // 2. Guardar factura
            const factura: Omit<Factura, 'id'> = {
                numeroFactura: extractedData.numeroFactura,
                fecha: extractedData.fecha,
                proveedorDetalles: extractedData.proveedor,
                subtotal: extractedData.subtotal,
                impuestos: extractedData.impuestos,
                total: extractedData.total,
                partidas: extractedData.partidas,
                procesada: false,
                insumosRegistrados: []
            };
            
            const savedFactura = await facturaService.create(factura);
            
            // 3. Subir imagen de la factura
            if (selectedFile) {
                const imageUrl = await facturaService.uploadInvoiceImage(selectedFile, savedFactura.id);
                // Actualizar factura con URL de imagen
                await facturaService.markAsProcessed(savedFactura.id, []);
            }
            
            // 4. Guardar insumos en la colección de insumos
            const savedInsumos = await insumoService.createBatch(processedInsumos);
            
            // 5. Actualizar tags globales
            const allTags = Array.from(new Set(
                processedInsumos.flatMap(insumo => insumo.tags || [])
            ));
            if (allTags.length > 0) {
                const currentTags = await tagService.getAll();
                const updatedTags = [...new Set([...currentTags, ...allTags])];
                await tagService.updateAll(updatedTags);
                onTagsUpdated?.(updatedTags);
            }
            
            // 6. Marcar factura como procesada con referencia a los insumos guardados
            await facturaService.markAsProcessed(savedFactura.id, savedInsumos);
            
            setSaveStatus('success');
            onInsumosAdded?.(savedInsumos);
            
            // Reset form
            setSelectedFile(null);
            setExtractedData(null);
            setProcessedInsumos([]);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            
        } catch (error) {
            console.error('Error guardando datos:', error);
            setSaveStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Error al guardar los datos');
        } finally {
            setIsSaving(false);
        }
    };

    const resetForm = () => {
        setSelectedFile(null);
        setExtractedData(null);
        setProcessedInsumos([]);
        setSaveStatus('idle');
        setErrorMessage('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleInsumoEdit = (index: number, field: keyof Insumo, value: any) => {
        setProcessedInsumos(prev => 
            prev.map((insumo, i) => 
                i === index ? { ...insumo, [field]: value } : insumo
            )
        );
    };

    const handleRemoveInsumo = (index: number) => {
        setProcessedInsumos(prev => prev.filter((_, i) => i !== index));
    };

    const handleAddNewInsumo = () => {
        const newInsumo: Insumo = {
            id: `temp_${Date.now()}_new`,
            nombre: 'Nuevo Insumo',
            categoria: 'Insumo',
            unidad: 'unidad',
            costoPorUnidad: 0,
            proveedor: extractedData?.proveedor?.nombre || 'Proveedor',
            fechaCompra: extractedData?.fecha || new Date().toISOString().split('T')[0],
            stock: 1,
            tags: []
        };
        setProcessedInsumos(prev => [...prev, newInsumo]);
    };

    const handleEditTags = (index: number) => {
        setEditingTagsIndex(index);
        setNewTag('');
    };

    const handleAddTag = (index: number) => {
        if (newTag.trim() && !processedInsumos[index].tags?.includes(newTag.trim())) {
            setProcessedInsumos(prev => 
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
        setProcessedInsumos(prev => 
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

    const handleInvoiceSaved = (factura: Factura, insumos: Insumo[]) => {
        onInsumosAdded?.(insumos);
        setSaveStatus('success');
    };

    // Renderizar el modo de carga seleccionado
    if (uploadMode === 'manual') {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Cargar Factura de Insumos</h1>
                        <p className="text-muted-foreground mt-2">
                            Selecciona el método de carga: OCR automático o ingreso manual
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => setUploadMode('ocr')}
                        className="flex items-center gap-2"
                    >
                        <CameraIcon />
                        Volver a OCR
                    </Button>
                </div>
                
                <ManualInvoiceForm 
                    onInvoiceSaved={handleInvoiceSaved}
                    onTagsUpdated={onTagsUpdated}
                />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Cargar Factura de Insumos</h1>
                    <p className="text-muted-foreground mt-2">
                        Selecciona el método de carga: OCR automático o ingreso manual
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={() => setUploadMode('manual')}
                    className="flex items-center gap-2"
                >
                    <FileTextIcon />
                    Carga Manual
                </Button>
            </div>

            {/* Selector de Modo */}
            <Card title="Método de Carga">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div 
                        className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                            uploadMode === 'ocr' 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setUploadMode('ocr')}
                    >
                        <div className="text-center">
                            <CameraIcon className="mx-auto mb-4 text-primary" />
                            <h3 className="text-lg font-semibold mb-2">Carga Automática con OCR</h3>
                            <p className="text-sm text-muted-foreground">
                                Sube una imagen de tu factura y usa IA para extraer automáticamente los datos
                            </p>
                        </div>
                    </div>
                    
                    <div 
                        className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                            uploadMode === 'manual' 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setUploadMode('manual')}
                    >
                        <div className="text-center">
                            <FileTextIcon className="mx-auto mb-4 text-primary" />
                            <h3 className="text-lg font-semibold mb-2">Carga Manual</h3>
                            <p className="text-sm text-muted-foreground">
                                Ingresa manualmente los datos de la factura y sus partidas
                            </p>
                        </div>
                    </div>
                </div>
            </Card>
            
            {/* Upload Section */}
            <Card title="Subir Archivo - Procesamiento Automático con OCR">
                <div 
                    className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-border rounded-lg text-center bg-background hover:bg-muted/50 transition-colors"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                >
                    {selectedFile ? (
                        <div className="text-center">
                            <CheckIcon />
                            <p className="mt-2 text-lg font-semibold text-primary">{selectedFile.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                    ) : (
                        <>
                            <UploadCloudIcon />
                            <p className="mt-4 text-lg font-semibold">Arrastra y suelta tu factura aquí</p>
                            <p className="text-muted-foreground">o</p>
                            <label htmlFor="file-upload" className="mt-2 cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
                                Selecciona un archivo
                            </label>
                        </>
                    )}
                    <input 
                        ref={fileInputRef}
                        id="file-upload" 
                        name="file-upload" 
                        type="file" 
                        accept="image/*"
                        className="sr-only" 
                        onChange={handleFileSelect}
                    />
                    <p className="mt-2 text-xs text-muted-foreground">PNG, JPG, WebP hasta 10MB</p>
                </div>
                
                {errorMessage && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <p className="text-sm text-destructive">{errorMessage}</p>
                    </div>
                )}
                
                <div className="mt-6 flex justify-end gap-4">
                    {selectedFile && !extractedData && (
                        <Button 
                            onClick={processInvoice} 
                            disabled={isProcessing}
                            className="flex items-center gap-2"
                        >
                            {isProcessing ? <LoadingSpinner /> : null}
                            {isProcessing ? 'Procesando...' : 'Procesar Factura'}
                        </Button>
                    )}
                    
                    {extractedData && (
                        <>
                            <Button variant="secondary" onClick={resetForm}>
                                Cancelar
                            </Button>
                            <Button 
                                onClick={saveToDatabase} 
                                disabled={isSaving}
                                className="flex items-center gap-2"
                            >
                                {isSaving ? <LoadingSpinner /> : null}
                                {isSaving ? 'Guardando...' : 'Guardar en Base de Datos'}
                            </Button>
                        </>
                    )}
                </div>
            </Card>

            {/* Extracted Data Preview */}
            {extractedData && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Factura Info - Más pequeña */}
                    <Card title="Información de la Factura">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Número:</span>
                                <span className="font-medium">{extractedData.numeroFactura}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Fecha:</span>
                                <span className="font-medium">{extractedData.fecha}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Proveedor:</span>
                                <span className="font-medium text-right max-w-32 truncate" title={extractedData.proveedor.nombre}>
                                    {extractedData.proveedor.nombre}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal:</span>
                                <span className="font-medium">${extractedData.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Impuestos:</span>
                                <span className="font-medium">${extractedData.impuestos.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold border-t border-border pt-2">
                                <span>Total:</span>
                                <span className="text-primary">${extractedData.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </Card>

                    {/* Insumos Preview - Más espacio */}
                    <div className="lg:col-span-2">
                        <Card title="Insumos Detectados - Editar antes de guardar">
                        <div className="max-h-96 overflow-y-auto">
                            <Table headers={['Insumo', 'Cantidad', 'Unidad', 'Costo', 'Tags', 'Acciones']}>
                                {processedInsumos.map((insumo, index) => (
                                    <tr key={index}>
                                        <td className="px-6 py-4">
                                            <input
                                                type="text"
                                                value={insumo.nombre}
                                                onChange={(e) => handleInsumoEdit(index, 'nombre', e.target.value)}
                                                className={`w-full px-2 py-1 bg-input border rounded text-sm focus:outline-none focus:ring-1 focus:ring-ring ${
                                                    !insumo.nombre.trim() ? 'border-destructive' : 'border-border'
                                                }`}
                                                placeholder="Nombre del insumo"
                                                required
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={insumo.stock}
                                                onChange={(e) => handleInsumoEdit(index, 'stock', parseFloat(e.target.value) || 0)}
                                                className={`w-20 px-2 py-1 bg-input border rounded text-sm focus:outline-none focus:ring-1 focus:ring-ring ${
                                                    insumo.stock <= 0 ? 'border-destructive' : 'border-border'
                                                }`}
                                                min="0"
                                                step="0.01"
                                                placeholder="0"
                                                required
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={insumo.unidad}
                                                onChange={(e) => handleInsumoEdit(index, 'unidad', e.target.value)}
                                                className="px-2 py-1 bg-input border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                                            >
                                                <option value="gr">gr</option>
                                                <option value="ml">ml</option>
                                                <option value="unidad">unidad</option>
                                                <option value="cm">cm</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={insumo.costoPorUnidad}
                                                onChange={(e) => handleInsumoEdit(index, 'costoPorUnidad', parseFloat(e.target.value) || 0)}
                                                className={`w-24 px-2 py-1 bg-input border rounded text-sm focus:outline-none focus:ring-1 focus:ring-ring ${
                                                    insumo.costoPorUnidad < 0 ? 'border-destructive' : 'border-border'
                                                }`}
                                                min="0"
                                                step="0.01"
                                                placeholder="0.00"
                                                required
                                            />
                                        </td>
                                        <td className="px-6 py-4">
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
                                                        <input
                                                            type="text"
                                                            value={newTag}
                                                            onChange={(e) => setNewTag(e.target.value)}
                                                            placeholder="Nuevo tag"
                                                            className="flex-1 px-2 py-1 bg-input border border-border rounded text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                                                            onKeyPress={(e) => e.key === 'Enter' && handleAddTag(index)}
                                                        />
                                                        <button
                                                            onClick={() => handleAddTag(index)}
                                                            className="px-2 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90"
                                                        >
                                                            +
                                                        </button>
                                                        <button
                                                            onClick={handleCloseTagEditor}
                                                            className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs hover:bg-secondary/90"
                                                        >
                                                            ✓
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-wrap gap-1">
                                                    {insumo.tags?.map(tag => (
                                                        <Badge key={tag} variant="outline" className="text-xs">
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                    <button
                                                        onClick={() => handleEditTags(index)}
                                                        className="text-xs text-primary hover:text-primary/80 ml-1"
                                                    >
                                                        Editar
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleRemoveInsumo(index)}
                                                className="text-destructive hover:text-destructive/80 text-sm"
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        </div>
                        <div className="mt-4 space-y-3">
                            <div className="flex justify-between items-center">
                                <Button 
                                    variant="secondary" 
                                    onClick={handleAddNewInsumo}
                                    className="flex items-center gap-2"
                                >
                                    <PlusCircleIcon />
                                    Agregar Insumo
                                </Button>
                                <p className="text-sm text-muted-foreground">
                                    Total: {processedInsumos.length} insumos
                                </p>
                            </div>
                            
                            {/* Resumen de costos */}
                            <div className="bg-secondary p-3 rounded-md">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Costo total de insumos:</span>
                                    <span className="font-semibold">
                                        ${processedInsumos.reduce((total, insumo) => 
                                            total + (insumo.stock * insumo.costoPorUnidad), 0
                                        ).toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Cantidad total:</span>
                                    <span className="font-semibold">
                                        {processedInsumos.reduce((total, insumo) => total + insumo.stock, 0)} unidades
                                    </span>
                                </div>
                            </div>
                        </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* Success Message */}
            {saveStatus === 'success' && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center gap-2">
                        <CheckIcon />
                        <p className="text-green-800 font-medium">
                            ¡Factura procesada exitosamente! Los insumos han sido agregados al inventario.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceUpload;
