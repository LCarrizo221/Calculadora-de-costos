import React from 'react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Insumo } from '../types';

const DollarSignIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
);

const PackageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v2"/><path d="M21 14v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7.5 12.5 5 3 5-3"/><path d="M12 22V12"/></svg>
);

const chartData = [
  { name: 'Ene', Ingresos: 4000, Costos: 2400 },
  { name: 'Feb', Ingresos: 3000, Costos: 1398 },
  { name: 'Mar', Ingresos: 2000, Costos: 9800 },
  { name: 'Abr', Ingresos: 2780, Costos: 3908 },
  { name: 'May', Ingresos: 1890, Costos: 4800 },
  { name: 'Jun', Ingresos: 2390, Costos: 3800 },
];

interface DashboardProps {
    stockItems: Insumo[];
}

const Dashboard: React.FC<DashboardProps> = ({ stockItems }) => {
    const lowStockInsumos = stockItems
        .filter(item => item.categoria === 'Insumo' && item.stock < (item.unidad === 'unidad' ? 60 : 200))
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 3);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Ingresos Totales (Mes)" icon={<DollarSignIcon />}>
                    <p className="text-3xl font-bold text-primary">$4,250.75</p>
                    <p className="text-sm text-muted-foreground">+15% desde el mes pasado</p>
                </Card>
                <Card title="Costo Total Insumos (Mes)" icon={<DollarSignIcon />}>
                    <p className="text-3xl font-bold text-destructive">$1,890.50</p>
                    <p className="text-sm text-muted-foreground">+5% desde el mes pasado</p>
                </Card>
                <Card title="Productos Vendidos" icon={<PackageIcon />}>
                    <p className="text-3xl font-bold text-chart-3">124</p>
                    <p className="text-sm text-muted-foreground">+10 desde la semana pasada</p>
                </Card>
                <Card title="Ganancia Neta" icon={<DollarSignIcon />}>
                    <p className="text-3xl font-bold text-chart-4">$2,360.25</p>
                    <p className="text-sm text-muted-foreground">Margen del 55.5%</p>
                </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Resumen Financiero">
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(var(--border))" />
                                <XAxis dataKey="name" stroke="oklch(var(--muted-foreground))" />
                                <YAxis stroke="oklch(var(--muted-foreground))" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'oklch(var(--card))',
                                        borderColor: 'oklch(var(--border))',
                                        color: 'oklch(var(--card-foreground))'
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="Ingresos" fill="oklch(var(--chart-1))" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Costos" fill="oklch(var(--chart-2))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
                
                <Card title="Insumos con Bajo Stock">
                    <Table headers={['Nombre', 'Stock Actual', 'Unidad']}>
                       {lowStockInsumos.length > 0 ? lowStockInsumos.map(insumo => (
                            <tr key={insumo.id}>
                                <td className="px-6 py-4">{insumo.nombre}</td>
                                <td className="px-6 py-4">
                                    <span className={insumo.stock < 50 ? 'text-destructive font-semibold' : 'text-chart-4 font-semibold'}>
                                        {insumo.stock}
                                    </span>
                                </td>
                                <td className="px-6 py-4">{insumo.unidad}</td>
                            </tr>
                       )) : (
                           <tr>
                               <td colSpan={3} className="text-center px-6 py-4 text-muted-foreground">No hay insumos con bajo stock.</td>
                           </tr>
                       )}
                    </Table>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
