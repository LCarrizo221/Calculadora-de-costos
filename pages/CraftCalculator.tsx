import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import TagInput from '../components/ui/TagInput';
import { Insumo } from '../types';

const PlusCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
);

interface CraftCalculatorProps {
    stockItems: Insumo[];
    setStockItems: React.Dispatch<React.SetStateAction<Insumo[]>>;
    allTags: string[];
    setAllTags: React.Dispatch<React.SetStateAction<string[]>>;
}

const CraftCalculator: React.FC<CraftCalculatorProps> = ({ stockItems, setStockItems, allTags, setAllTags }) => {
    const [productName, setProductName] = useState('');
    const [initialStock, setInitialStock] = useState(1);
    const [productTags, setProductTags] = useState<string[]>([]);
    
    const costoInsumos = 20.50;
    const manoDeObra = 25.00;
    const costosIndirectos = 5.00;
    const costoTotal = costoInsumos + manoDeObra + costosIndirectos;

    const handleSaveProduct = () => {
        if (!productName) {
            alert("Por favor, introduce un nombre para el producto.");
            return;
        }

        const newProduct: Insumo = {
            id: Date.now().toString(),
            nombre: productName,
            categoria: 'Producto',
            stock: initialStock,
            unidad: 'unidad',
            costoPorUnidad: costoTotal, // El costo total del producto es el "costo por unidad" en el stock
            proveedor: 'Producción Propia',
            fechaCompra: new Date().toISOString(),
            tags: productTags,
        };
        
        setStockItems(prevItems => [...prevItems, newProduct]);

        // Reset form
        setProductName('');
        setInitialStock(1);
        setProductTags([]);
        alert(`Producto "${productName}" guardado en el inventario.`);
    };
    
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Calcular Costo de Artesanía</h1>
            <p className="text-muted-foreground">Define un nuevo producto terminado, agrega los insumos y costos asociados para calcular su precio de venta.</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card title="Información del Producto">
                        <div className="space-y-4">
                            <Input id="productName" label="Nombre del Producto" placeholder="Ej: Aros de resina" value={productName} onChange={e => setProductName(e.target.value)} />
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-muted-foreground mb-1">Descripción</label>
                                <textarea id="description" rows={3} className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Describe tu producto..."></textarea>
                            </div>
                        </div>
                    </Card>
                    <Card title="Insumos Utilizados">
                       <Table headers={['Insumo', 'Cantidad', 'Unidad', 'Costo', '']}>
                            <tr>
                                <td className="px-6 py-4">Resina Epoxi</td>
                                <td className="px-6 py-4">20</td>
                                <td className="px-6 py-4">gr</td>
                                <td className="px-6 py-4">$15.00</td>
                                <td className="px-6 py-4 text-right"><button className="text-destructive">X</button></td>
                            </tr>
                             <tr>
                                <td className="px-6 py-4">Pigmento Rosa</td>
                                <td className="px-6 py-4">5</td>
                                <td className="px-6 py-4">ml</td>
                                <td className="px-6 py-4">$5.50</td>
                                <td className="px-6 py-4 text-right"><button className="text-destructive">X</button></td>
                            </tr>
                       </Table>
                       <Button variant="secondary" className="mt-4 flex items-center gap-2">
                            <PlusCircleIcon/>
                            Agregar Insumo
                        </Button>
                    </Card>
                     <Card title="Costos Adicionales y Clasificación">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <Input id="laborCost" type="number" label="Mano de Obra ($)" placeholder="25.00" defaultValue={25} />
                             <Input id="overheadCost" type="number" label="Costos Indirectos ($)" placeholder="5.00" defaultValue={5} />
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
                            <Input id="profitMargin" type="number" label="Margen de Ganancia (%)" placeholder="100"/>
                             <Input id="initialStock" type="number" label="Stock Inicial del Producto" value={initialStock} onChange={e => setInitialStock(parseInt(e.target.value, 10) || 0)} min="0" />
                            <div className="bg-secondary p-4 rounded-md text-center">
                                <p className="text-muted-foreground">Precio de Venta Sugerido</p>
                                <p className="text-3xl font-bold text-primary-foreground">${(costoTotal * 2).toFixed(2)}</p>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <Button onClick={handleSaveProduct}>Guardar Producto</Button>
                        </div>
                     </Card>
                </div>
            </div>
        </div>
    );
};

export default CraftCalculator;
