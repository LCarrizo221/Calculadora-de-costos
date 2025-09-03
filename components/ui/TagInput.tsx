import React, { useState } from 'react';
import Badge from './Badge';

interface TagInputProps {
    label: string;
    allTags: string[];
    selectedTags: string[];
    onSelectedTagsChange: (tags: string[]) => void;
    onAllTagsChange: (tags: string[]) => void;
}

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>
);

const TagInput: React.FC<TagInputProps> = ({ label, allTags, selectedTags, onSelectedTagsChange, onAllTagsChange }) => {
    const [isCreating, setIsCreating] = useState(false);
    const [newTag, setNewTag] = useState('');

    const availableOptions = allTags.filter(tag => !selectedTags.includes(tag));

    const handleSelectTag = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const tag = e.target.value;
        if (tag && !selectedTags.includes(tag)) {
            onSelectedTagsChange([...selectedTags, tag]);
        }
        e.target.value = ''; // Reset select
    };

    const handleRemoveTag = (tagToRemove: string) => {
        onSelectedTagsChange(selectedTags.filter(tag => tag !== tagToRemove));
    };

    const handleCreateNewTag = () => {
        if (newTag.trim() && !allTags.includes(newTag.trim())) {
            const trimmedTag = newTag.trim();
            onAllTagsChange([...allTags, trimmedTag]);
            onSelectedTagsChange([...selectedTags, trimmedTag]);
            setNewTag('');
            setIsCreating(false);
        }
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-muted-foreground mb-1">
                {label}
            </label>
            <div className="flex flex-wrap gap-2 p-2 bg-input border border-border rounded-md min-h-[40px]">
                {selectedTags.map(tag => (
                    <Badge key={tag} variant="primary" className="flex items-center gap-1.5">
                        {tag}
                        <button type="button" onClick={() => handleRemoveTag(tag)} className="text-primary-foreground/70 hover:text-primary-foreground">
                           &#x2715;
                        </button>
                    </Badge>
                ))}
            </div>
            <div className="flex gap-2 mt-2">
                <select 
                    onChange={handleSelectTag} 
                    className="flex-grow w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                    defaultValue=""
                >
                    <option value="" disabled>Seleccionar tag...</option>
                    {availableOptions.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                </select>
                <button 
                    type="button" 
                    onClick={() => setIsCreating(!isCreating)} 
                    className="p-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90"
                >
                    <PlusIcon />
                </button>
            </div>
            {isCreating && (
                <div className="flex gap-2 mt-2">
                    <input 
                        type="text" 
                        value={newTag} 
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Nombre del nuevo tag"
                        className="flex-grow w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                    />
                    <button type="button" onClick={handleCreateNewTag} className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
                        Crear
                    </button>
                </div>
            )}
        </div>
    );
};

export default TagInput;
