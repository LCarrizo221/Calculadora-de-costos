import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    children: React.ReactNode;
}

const Select: React.FC<SelectProps> = ({ label, id, className, children, ...props }) => {
    return (
        <div className="w-full">
            <label htmlFor={id} className="block text-sm font-medium text-muted-foreground mb-1">
                {label}
            </label>
            <select
                id={id}
                className={`w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring text-foreground ${className}`}
                {...props}
            >
                {children}
            </select>
        </div>
    );
};

export default Select;
