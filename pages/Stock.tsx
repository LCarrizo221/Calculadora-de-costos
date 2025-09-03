import React, { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import { Insumo, Categoria } from '../types';
import InsumoFormModal from '../components/forms/InsumoFormModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import Badge from '../components/ui/Badge';

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>
);

interface StockProps {
    stockItems: Insumo[];
    setStockItems: React.Dispatch<React.SetStateAction<Insumo[]>>;
    allTags: string[];
    setAllTags: React.Dispatch<React.SetStateAction<string[]>>;
}

type FilterCategory = Categoria | 'Todos';

const Stock: React.FC<StockProps> = ({ stockItems, setStockItems, allTags, setAllTags }) => {
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedInsumo, setSelectedInsumo] = useState<Insumo | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterCategory>('Todos');

    const filteredItems = useMemo(() => {
        if (activeFilter === 'Todos') {
            return stockItems;
        }
        return stockItems.filter(item => item.categoria === activeFilter);
    }, [stockItems, activeFilter]);

    const handleOpenCreateModal = () => {
        setSelectedInsumo(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = (insumo: Insumo) => {
        setSelectedInsumo(insumo);
        setIsFormModalOpen(true);
    };

    const handleOpenDeleteModal = (insumo: Insumo) => {
        setSelectedInsumo(insumo);
        setIsDeleteModalOpen(true);
    };

    const handleCloseModals = () => {
        setIsFormModalOpen(false);
        setIsDeleteModalOpen(false);
        setSelectedInsumo(null);
    };

    const handleSaveInsumo = (formData: Omit<Insumo, 'id'>, id?: string) => {
        if (id) {
            // Editar
            setStockItems(stockItems.map(i => i.id === id ? { id, ...formData } : i));
        } else {
            // Crear
            const newInsumo: Insumo = {
                id: Date.now().toString(),
                ...formData,
                categoria: 'Insumo', // Solo se crean insumos desde aquí
            };
            setStockItems([...stockItems, newInsumo]);
        }
        handleCloseModals();
    };

    const handleDeleteConfirm = () => {
        if (selectedInsumo) {
            setStockItems(stockItems.filter(i => i.id !== selectedInsumo.id));
        }
        handleCloseModals();
    };

    const tableHeaders = ['Nombre', 'Categoría', 'Stock', 'Costo', 'Tags', 'Acciones'];

    return (
        <>
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Stock / Inventario</h1>
                        <p className="text-muted-foreground">Gestiona todos tus insumos y productos terminados disponibles.</p>
                    </div>
                    <Button className="flex items-center gap-2" onClick={handleOpenCreateModal}>
                        <PlusIcon />
                        Agregar Insumo
                    </Button>
                </div>

                <Card title="Listado de Inventario">
                    <div className="flex space-x-2 mb-4 border-b border-border">
                        {(['Todos', 'Insumo', 'Producto'] as FilterCategory[]).map(filter => (
                            <button key={filter} onClick={() => setActiveFilter(filter)} className={`px-4 py-2 -mb-px border-b-2 text-sm font-medium ${activeFilter === filter ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                                {filter}s
                            </button>
                        ))}
                    </div>
                    <Table headers={tableHeaders}>
                        {filteredItems.map((item) => (
                            <tr key={item.id}>
                                <td className="px-6 py-4 font-medium">{item.nombre}</td>
                                <td className="px-6 py-4">
                                    <Badge variant={item.categoria === 'Producto' ? 'primary' : 'secondary'}>{item.categoria}</Badge>
                                </td>
                                <td className="px-6 py-4 font-semibold">{item.stock} <span className="text-xs text-muted-foreground">{item.unidad}</span></td>
                                <td className="px-6 py-4">${item.costoPorUnidad.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {item.tags?.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-4">
                                        <button className="text-primary hover:underline" onClick={() => handleOpenEditModal(item)}>Editar</button>
                                        <button className="text-destructive hover:underline" onClick={() => handleOpenDeleteModal(item)}>Eliminar</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </Table>
                </Card>
            </div>

            {isFormModalOpen && (
                <InsumoFormModal
                    isOpen={isFormModalOpen}
                    onClose={handleCloseModals}
                    onSave={handleSaveInsumo}
                    initialData={selectedInsumo}
                    allTags={allTags}
                    onAllTagsChange={setAllTags}
                />
            )}
            
            {isDeleteModalOpen && selectedInsumo && (
                 <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={handleCloseModals}
                    onConfirm={handleDeleteConfirm}
                    itemName={selectedInsumo.nombre}
                 />
            )}
        </>
    );
};

export default Stock;
