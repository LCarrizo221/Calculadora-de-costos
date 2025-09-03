
import React, { useState, useRef } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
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

interface InvoiceUploadProps {
    onInsumosAdded?: (insumos: Insumo[]) => void;
    onTagsUpdated?: (tags: string[]) => void;
}

const InvoiceUpload: React.FC<InvoiceUploadProps> = ({ onInsumosAdded, onTagsUpdated }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [extractedData, setExtractedData] = useState<any>(null);
    const [processedInsumos, setProcessedInsumos] = useState<Insumo[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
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
            
            // 4. Guardar insumos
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
            
            // 6. Marcar factura como procesada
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

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Cargar Factura de Insumos</h1>
            <p className="text-muted-foreground">Sube una imagen de tu factura. Usaremos IA para extraer los insumos y sus costos automáticamente, agilizando tu registro de inventario.</p>
            
            {/* Upload Section */}
            <Card title="Subir Archivo">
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Factura Info */}
                    <Card title="Información de la Factura">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Número:</span>
                                <span className="font-medium">{extractedData.numeroFactura}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Fecha:</span>
                                <span className="font-medium">{extractedData.fecha}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Proveedor:</span>
                                <span className="font-medium">{extractedData.proveedor.nombre}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal:</span>
                                <span className="font-medium">${extractedData.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Impuestos:</span>
                                <span className="font-medium">${extractedData.impuestos.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold">
                                <span>Total:</span>
                                <span className="text-primary">${extractedData.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </Card>

                    {/* Insumos Preview */}
                    <Card title="Insumos Detectados">
                        <div className="max-h-80 overflow-y-auto">
                            <Table headers={['Insumo', 'Cantidad', 'Unidad', 'Costo', 'Tags']}>
                                {processedInsumos.map((insumo, index) => (
                                    <tr key={index}>
                                        <td className="px-6 py-4 font-medium">{insumo.nombre}</td>
                                        <td className="px-6 py-4">{insumo.stock}</td>
                                        <td className="px-6 py-4">{insumo.unidad}</td>
                                        <td className="px-6 py-4">${insumo.costoPorUnidad.toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {insumo.tags?.map(tag => (
                                                    <Badge key={tag} variant="outline" className="text-xs">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        </div>
                    </Card>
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
