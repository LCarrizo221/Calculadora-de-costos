
import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const SupplySales: React.FC = () => {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Venta de Insumos Fraccionados</h1>
            <p className="text-muted-foreground">Calcula el precio de venta para insumos que vendes a otros artesanos.</p>

            <div className="max-w-2xl mx-auto">
                <Card title="Calcular Venta">
                    <form className="space-y-6 p-4">
                        <div>
                            <label htmlFor="supply" className="block text-sm font-medium text-muted-foreground mb-1">
                                Seleccionar Insumo
                            </label>
                            <select id="supply" className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring">
                                <option>Resina Epoxi (Stock: 850 gr)</option>
                                <option>Pigmento Rosa (Stock: 120 ml)</option>
                                <option>Ganchos de Aro (Stock: 250 unidades)</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Input id="quantity" type="number" label="Cantidad a Vender" placeholder="100"/>
                            <div>
                                <label htmlFor="unit" className="block text-sm font-medium text-muted-foreground mb-1">Unidad</label>
                                <input id="unit" type="text" value="gr" disabled className="w-full px-3 py-2 bg-muted border border-border rounded-md text-muted-foreground"/>
                            </div>
                        </div>
                        
                        <Input id="saleProfitMargin" type="number" label="Margen de Ganancia (%)" placeholder="50"/>

                        <div className="bg-secondary p-6 rounded-md text-center space-y-2">
                            <p className="text-lg text-secondary-foreground">Precio de Venta Calculado</p>
                            <p className="text-4xl font-bold text-primary-foreground">$12.50</p>
                            <p className="text-sm text-muted-foreground">(Costo del insumo: $8.33)</p>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button>Registrar Venta</Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default SupplySales;
