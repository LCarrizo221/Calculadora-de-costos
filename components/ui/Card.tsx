
import React from 'react';

interface CardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
    icon?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, children, className, icon }) => {
    return (
        <div className={`bg-card p-6 rounded-lg border border-border shadow-base ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-card-foreground">{title}</h3>
                {icon && <div className="text-muted-foreground">{icon}</div>}
            </div>
            <div>{children}</div>
        </div>
    );
};

export default Card;
