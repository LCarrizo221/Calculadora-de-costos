import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import TagInput from '../ui/TagInput';
import { Insumo } from '../../types';

interface InsumoFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<Insumo, 'id'>, id?: string) => void;
    initialData?: Insumo | null;
    allTags: string[];
    onAllTagsChange: (tags: string[]) => void;
}

const InsumoFormModal: React.FC<InsumoFormModalProps> = ({ isOpen, onClose, onSave, initialData, allTags, onAllTagsChange }) => {
    const isEditing = !!initialData;
    const isProduct = initialData?.categoria === 'Producto';

    const getInitialState = () => {
        if (initialData) {
            return {
                nombre: initialData.nombre,
                proveedor: initialData.proveedor,
                stock: initialData.stock,
                unidad: initialData.unidad,
                costoPorUnidad: initialData.costoPorUnidad,
                fechaCompra: initialData.fechaCompra,
                tags: initialData.tags || [],
                categoria: initialData.categoria,
            };
        }
        return {
            nombre: '',
            proveedor: '',
            stock: 0,
            unidad: 'gr' as Insumo['unidad'],
            costoPorUnidad: 0,
            fechaCompra: new Date().toISOString(),
            tags: [],
            categoria: 'Insumo' as const,
        };
    };
    
    const [formData, setFormData] = useState(getInitialState);

    useEffect(() => {
        setFormData(getInitialState());
    }, [initialData, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isNumber = type === 'number';
        setFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || 0 : value }));
    };

    const handleTagsChange = (newTags: string[]) => {
        setFormData(prev => ({ ...prev, tags: newTags }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { categoria, ...saveData } = formData;
        onSave({ ...saveData, categoria }, initialData?.id);
    };

    const modalTitle = isEditing ? `Editar ${initialData.categoria}` : 'Agregar Nuevo Insumo';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={modalTitle}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Nombre"
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    placeholder={isProduct ? "Ej: Aros Corazón" : "Ej: Resina Epoxi"}
                    required
                />
                
                {!isProduct && (
                    <Input
                        label="Proveedor"
                        id="proveedor"
                        name="proveedor"
                        value={formData.proveedor}
                        onChange={handleChange}
                        placeholder="Ej: Proveedor A"
                    />
                )}

                <div className="grid grid-cols-2 gap-4">
                     <Input
                        label="Stock Actual"
                        id="stock"
                        name="stock"
                        type="number"
                        value={formData.stock}
                        onChange={handleChange}
                        required
                    />
                    <Select
                        label="Unidad"
                        id="unidad"
                        name="unidad"
                        value={formData.unidad}
                        onChange={handleChange}
                        required
                        disabled={isProduct}
                    >
                        <option value="gr">Gramos (gr)</option>
                        <option value="ml">Mililitros (ml)</option>
                        <option value="cm">Centímetros (cm)</option>
                        <option value="unidad">Unidad</option>
                    </Select>
                </div>
                <Input
                    label={isProduct ? "Costo Total ($)" : "Costo por Unidad ($)"}
                    id="costoPorUnidad"
                    name="costoPorUnidad"
                    type="number"
                    step={isProduct ? "0.01" : "0.0001"}
                    value={formData.costoPorUnidad}
                    onChange={handleChange}
                    required
                />

                <TagInput 
                    label="Etiquetas (Tags)"
                    allTags={allTags}
                    selectedTags={formData.tags}
                    onSelectedTagsChange={handleTagsChange}
                    onAllTagsChange={onAllTagsChange}
                />

                <div className="flex justify-end gap-4 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="submit">
                        Guardar Cambios
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default InsumoFormModal;
