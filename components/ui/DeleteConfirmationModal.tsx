import React from 'react';
import Modal from './Modal';
import Button from './Button';

interface DeleteConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemName: string;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ isOpen, onClose, onConfirm, itemName }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Confirmar Eliminación">
            <div className="space-y-6">
                <p className="text-muted-foreground">
                    ¿Estás seguro de que deseas eliminar el insumo <strong className="text-foreground">{itemName}</strong>? Esta acción no se puede deshacer.
                </p>
                <div className="flex justify-end gap-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="button" variant="destructive" onClick={onConfirm}>
                        Sí, Eliminar
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default DeleteConfirmationModal;
