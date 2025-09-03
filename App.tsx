import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import InvoiceUpload from './pages/InvoiceUpload';
import CraftCalculator from './pages/CraftCalculator';
import SupplySales from './pages/SupplySales';
import Stock from './pages/Stock';
import { Insumo } from './types';

const initialStockItems: Insumo[] = [
    { id: '1', nombre: 'Resina Epoxi', proveedor: 'Proveedor A', stock: 850, unidad: 'gr', costoPorUnidad: 0.0833, fechaCompra: '2023-10-26T10:00:00Z', categoria: 'Insumo', tags: ['Químicos', 'Resinas'] },
    { id: '2', nombre: 'Pigmento Rosa', proveedor: 'Proveedor B', stock: 120, unidad: 'ml', costoPorUnidad: 0.25, fechaCompra: '2023-10-25T10:00:00Z', categoria: 'Insumo', tags: ['Colorantes'] },
    { id: '3', nombre: 'Ganchos de Aro', proveedor: 'Proveedor A', stock: 250, unidad: 'unidad', costoPorUnidad: 0.10, fechaCompra: '2023-10-26T10:00:00Z', categoria: 'Insumo', tags: ['Metales', 'Joyería'] },
    { id: '4', nombre: 'Cadena de Acero', proveedor: 'Proveedor C', stock: 500, unidad: 'cm', costoPorUnidad: 0.05, fechaCompra: '2023-10-24T10:00:00Z', categoria: 'Insumo', tags: ['Metales'] },
    { id: '5', nombre: 'Arcilla Polimérica', proveedor: 'Proveedor B', stock: 1200, unidad: 'gr', costoPorUnidad: 0.02, fechaCompra: '2023-10-25T10:00:00Z', categoria: 'Insumo', tags: ['Modelado'] },
];

const App: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [stockItems, setStockItems] = useState<Insumo[]>(initialStockItems);
    const [tags, setTags] = useState<string[]>(['Químicos', 'Resinas', 'Colorantes', 'Metales', 'Joyería', 'Modelado']);

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
    };
    
    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    }

    return (
        <HashRouter>
            <div className="flex h-screen bg-background text-foreground overflow-hidden">
                <Sidebar isOpen={isSidebarOpen} />
                <div className="flex-1 flex flex-col">
                    <Header 
                        onToggleTheme={toggleTheme} 
                        isDarkMode={isDarkMode} 
                        onToggleSidebar={toggleSidebar}
                    />
                    <main className="flex-1 p-6 md:p-8 overflow-y-auto">
                        <Routes>
                            <Route path="/" element={<Dashboard stockItems={stockItems} />} />
                            <Route path="/cargar-factura" element={<InvoiceUpload onInsumosAdded={(insumos) => setStockItems(prev => [...prev, ...insumos])} onTagsUpdated={setTags} />} />
                            <Route path="/calcular-artesania" element={<CraftCalculator stockItems={stockItems} setStockItems={setStockItems} allTags={tags} setAllTags={setTags} />} />
                            <Route path="/venta-insumos" element={<SupplySales />} />
                            <Route path="/stock" element={<Stock stockItems={stockItems} setStockItems={setStockItems} allTags={tags} setAllTags={setTags}/>} />
                        </Routes>
                    </main>
                </div>
            </div>
        </HashRouter>
    );
};

export default App;
