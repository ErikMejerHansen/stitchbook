import React from 'react';
import { Category } from '../types';

type Props = {
    categories: Category[];
    selectedOptions: Record<string, string>;
    onBack: () => void;
};

export default function CrochetPattern({ categories, selectedOptions, onBack }: Props) {
    const lines: string[] = [];

    lines.push('Crochet Pattern');
    lines.push('================');
    lines.push('');

    categories.forEach(cat => {
        const sel = selectedOptions[cat.name];
        const label = sel ? cat.options.find(o => o.value === sel)?.label ?? sel : 'None';
        lines.push(`${cat.name}: ${label}`);
    });

    lines.push('');
    lines.push('Pattern notes:');
    lines.push('- Follow the stitch counts for each selected part.');
    lines.push('- Adjust yarn and hook size to match gauge.');

    const patternText = lines.join('\n');

    return (
        <div className="crochet-pattern">
            <header className="app-header">
                <h1>Crochet Pattern</h1>
            </header>
            <div className="preview" style={{ maxWidth: 800 }}>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>{patternText}</pre>
            </div>
            <div style={{ textAlign: 'center', marginTop: 20 }}>
                <button onClick={onBack} className="generate-button">Back to Builder</button>
            </div>
        </div>
    );
}
