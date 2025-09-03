
import React from 'react';

interface TableProps {
    headers: string[];
    children: React.ReactNode;
}

const Table: React.FC<TableProps> = ({ headers, children }) => {
    return (
        <div className="w-full overflow-x-auto bg-card border border-border rounded-lg shadow-base">
            <table className="w-full text-left">
                <thead className="bg-secondary">
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index} className="px-6 py-3 text-sm font-semibold text-secondary-foreground uppercase tracking-wider">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {children}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
