import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'destructive' | 'outline';
    className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'secondary', className }) => {
    const baseClasses = "px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide";

    const variantClasses = {
        primary: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "bg-transparent border border-border text-muted-foreground",
    };

    return (
        <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
