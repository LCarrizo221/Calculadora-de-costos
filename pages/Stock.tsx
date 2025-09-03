import React, { useState, useMemo, useEffect } from 'react';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import { Insumo, Categoria } from '../types';
import InsumoFormModal from '../components/forms/InsumoFormModal';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import Badge from '../components/ui/Badge';
import { insumoService, tagService } from '../services/firestoreService.js';

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>
);

type FilterCategory = Categoria | 'Todos';

const Stock: React.FC = () => {
    const [stockItems, setStockItems] = useState<Insumo[]>([]);
    const [allTags, setAllTags] = useState<string[]>([]);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedInsumo, setSelectedInsumo] = useState<Insumo | null>(null);
    const [activeFilter, setActiveFilter] = useState<FilterCategory>('Todos');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'nombre' | 'stock' | 'costoPorUnidad' | 'proveedor' | 'fechaCompra'>('nombre');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [selectedProveedor, setSelectedProveedor] = useState<string>('Todos');
    const [proveedores, setProveedores] = useState<string[]>([]);

    // Cargar datos desde Firestore
    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true);
                setError(null);
                
                // Cargar insumos y tags en paralelo
                const [insumos, tags] = await Promise.all([
                    insumoService.getAll(),
                    tagService.getAll()
                ]);
                
                setStockItems(insumos);
                setAllTags(tags);
                
                // Extraer proveedores únicos
                const proveedoresUnicos = Array.from(new Set(insumos.map(insumo => insumo.proveedor)));
                setProveedores(proveedoresUnicos);
            } catch (err) {
                console.error('Error cargando datos:', err);
                setError('Error al cargar los datos del inventario');
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const filteredItems = useMemo(() => {
        let filtered = stockItems;

        // Filtrar por categoría
        if (activeFilter !== 'Todos') {
            filtered = filtered.filter(item => item.categoria === activeFilter);
        }

        // Filtrar por proveedor
        if (selectedProveedor !== 'Todos') {
            filtered = filtered.filter(item => item.proveedor === selectedProveedor);
        }

        // Filtrar por término de búsqueda
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(item => 
                item.nombre.toLowerCase().includes(term) ||
                item.proveedor.toLowerCase().includes(term) ||
                item.tags?.some(tag => tag.toLowerCase().includes(term))
            );
        }

        // Ordenar
        filtered.sort((a, b) => {
            let aValue: any, bValue: any;
            
            switch (sortBy) {
                case 'nombre':
                    aValue = a.nombre.toLowerCase();
                    bValue = b.nombre.toLowerCase();
                    break;
                case 'stock':
                    aValue = a.stock;
                    bValue = b.stock;
                    break;
                case 'costoPorUnidad':
                    aValue = a.costoPorUnidad;
                    bValue = b.costoPorUnidad;
                    break;
                case 'proveedor':
                    aValue = a.proveedor.toLowerCase();
                    bValue = b.proveedor.toLowerCase();
                    break;
                case 'fechaCompra':
                    aValue = new Date(a.fechaCompra);
                    bValue = new Date(b.fechaCompra);
                    break;
                default:
                    return 0;
            }

            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return filtered;
    }, [stockItems, activeFilter, selectedProveedor, searchTerm, sortBy, sortOrder]);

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

    const handleSaveInsumo = async (formData: Omit<Insumo, 'id'>, id?: string) => {
        try {
            if (id) {
                // Editar
                await insumoService.update(id, formData);
                setStockItems(prev => prev.map(i => i.id === id ? { id, ...formData } : i));
            } else {
                // Crear
                const newInsumo = await insumoService.create({
                    ...formData,
                    categoria: 'Insumo', // Solo se crean insumos desde aquí
                });
                setStockItems(prev => [...prev, newInsumo]);
            }

            // Actualizar tags globales si hay nuevos tags
            if (formData.tags && formData.tags.length > 0) {
                const newTags = formData.tags.filter(tag => !allTags.includes(tag));
                if (newTags.length > 0) {
                    const updatedTags = [...allTags, ...newTags];
                    await tagService.updateAll(updatedTags);
                    setAllTags(updatedTags);
                }
            }

            handleCloseModals();
        } catch (err) {
            console.error('Error guardando insumo:', err);
            setError('Error al guardar el insumo');
        }
    };

    const handleDeleteConfirm = async () => {
        if (selectedInsumo) {
            try {
                await insumoService.delete(selectedInsumo.id);
                setStockItems(prev => prev.filter(i => i.id !== selectedInsumo.id));
                handleCloseModals();
            } catch (err) {
                console.error('Error eliminando insumo:', err);
                setError('Error al eliminar el insumo');
            }
        }
    };

    const tableHeaders = ['Nombre', 'Categoría', 'Stock', 'Costo', 'Proveedor', 'Fecha Compra', 'Tags', 'Acciones'];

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
                        <span className="ml-2 text-muted-foreground">Cargando inventario...</span>
                    </div>
                )}

                {/* Estadísticas del Inventario */}
                {!isLoading && stockItems.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card title="Total de Items">
                            <p className="text-2xl font-bold text-primary">{stockItems.length}</p>
                            <p className="text-sm text-muted-foreground">Elementos en inventario</p>
                        </Card>
                        <Card title="Insumos">
                            <p className="text-2xl font-bold text-chart-1">
                                {stockItems.filter(item => item.categoria === 'Insumo').length}
                            </p>
                            <p className="text-sm text-muted-foreground">Materias primas</p>
                        </Card>
                        <Card title="Productos">
                            <p className="text-2xl font-bold text-chart-2">
                                {stockItems.filter(item => item.categoria === 'Producto').length}
                            </p>
                            <p className="text-sm text-muted-foreground">Productos terminados</p>
                        </Card>
                        <Card title="Valor Total">
                            <p className="text-2xl font-bold text-chart-3">
                                ${stockItems.reduce((total, item) => total + (item.stock * item.costoPorUnidad), 0).toFixed(2)}
                            </p>
                            <p className="text-sm text-muted-foreground">Valor del inventario</p>
                        </Card>
                    </div>
                )}

                <Card title="Listado de Inventario">
                    {/* Filtros y Búsqueda */}
                    <div className="space-y-4 mb-6">
                        {/* Filtros por categoría */}
                        <div className="flex space-x-2 border-b border-border">
                            {(['Todos', 'Insumo', 'Producto'] as FilterCategory[]).map(filter => (
                                <button key={filter} onClick={() => setActiveFilter(filter)} className={`px-4 py-2 -mb-px border-b-2 text-sm font-medium ${activeFilter === filter ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                                    {filter}s
                                </button>
                            ))}
                        </div>

                        {/* Filtros adicionales */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre, proveedor o tags..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>
                            <div className="flex gap-2">
                                <select
                                    value={selectedProveedor}
                                    onChange={(e) => setSelectedProveedor(e.target.value)}
                                    className="px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="Todos">Todos los proveedores</option>
                                    {proveedores.map(proveedor => (
                                        <option key={proveedor} value={proveedor}>{proveedor}</option>
                                    ))}
                                </select>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as 'nombre' | 'stock' | 'costoPorUnidad' | 'proveedor' | 'fechaCompra')}
                                    className="px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="nombre">Ordenar por nombre</option>
                                    <option value="stock">Ordenar por stock</option>
                                    <option value="costoPorUnidad">Ordenar por costo</option>
                                    <option value="proveedor">Ordenar por proveedor</option>
                                    <option value="fechaCompra">Ordenar por fecha</option>
                                </select>
                                <button
                                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                    className="px-3 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 flex items-center gap-1"
                                >
                                    {sortOrder === 'asc' ? '↑' : '↓'}
                                </button>
                            </div>
                        </div>
                    </div>
                    {!isLoading && filteredItems.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-muted-foreground mb-4">
                                <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                                <h3 className="text-lg font-medium mb-2">No hay elementos en el inventario</h3>
                                <p className="text-sm text-muted-foreground mb-4">
                                    {activeFilter === 'Todos' 
                                        ? 'Comienza agregando tu primer insumo o producto.'
                                        : `No hay ${activeFilter.toLowerCase()}s en el inventario.`
                                    }
                                </p>
                                {activeFilter === 'Todos' && (
                                    <Button onClick={handleOpenCreateModal} className="flex items-center gap-2 mx-auto">
                                        <PlusIcon />
                                        Agregar Primer Insumo
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <Table headers={tableHeaders}>
                            {filteredItems.map((item) => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 font-medium">{item.nombre}</td>
                                    <td className="px-6 py-4">
                                        <Badge variant={item.categoria === 'Producto' ? 'primary' : 'secondary'}>{item.categoria}</Badge>
                                    </td>
                                    <td className="px-6 py-4 font-semibold">{item.stock} <span className="text-xs text-muted-foreground">{item.unidad}</span></td>
                                    <td className="px-6 py-4">${item.costoPorUnidad.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">{item.proveedor}</td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {new Date(item.fechaCompra).toLocaleDateString('es-ES')}
                                    </td>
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
                    )}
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
