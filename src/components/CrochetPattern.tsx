import React from 'react';
import { Category } from '../types';
import { getPattern, Pattern } from '../patterns';

type Props = {
    categories: Category[];
    selectedOptions: Record<string, string>;
    onBack: () => void;
};

export default function CrochetPattern({ categories, selectedOptions, onBack }: Props) {
    // Build an array of pattern sections based on selected options
    const sections: Array<{ category: string; value: string; pattern: Pattern | null }> = categories.map(cat => {
        const sel = selectedOptions[cat.name];
        if (!sel) return { category: cat.name, value: '', pattern: null };
        const p = getPattern(cat.name, sel);
        return { category: cat.name, value: sel, pattern: p };
    });

    // helper to produce plain-text combined pattern for download or sharing
    const combinedText = sections.map(s => {
        if (!s.value) return `${s.category}: (none)`;
        if (!s.pattern) return `${s.category}: ${s.value} (pattern not available)`;
        const parts = [s.pattern.title || s.value, s.pattern.description || ''];
        if (s.pattern.stitches && s.pattern.stitches.length) {
            parts.push('');
            s.pattern.stitches.forEach((st, idx) => parts.push(`${idx + 1}. ${st.step}`));
        }
        if (s.pattern.notes) parts.push('', `Notes: ${s.pattern.notes}`);
        return parts.join('\n');
    }).join('\n\n----\n\n');

    return (
        <div className="crochet-pattern">
            <header className="app-header">
                <h1>Crochet Pattern</h1>
            </header>

            <div className="preview" style={{ maxWidth: 900 }}>
                {sections.map((s) => (
                    <section key={s.category} style={{ marginBottom: 16 }}>
                        <h3 style={{ margin: '0 0 8px 0', color: '#d45d1c' }}>{s.category}</h3>
                        {!s.value ? (
                            <div className="preview-empty">No selection</div>
                        ) : !s.pattern ? (
                            <div className="preview-empty">Pattern not available for '{s.value}'</div>
                        ) : (
                            <div>
                                <div style={{ fontWeight: 700 }}>{s.pattern.title}</div>
                                {s.pattern.description && <div style={{ color: '#666' }}>{s.pattern.description}</div>}
                                {s.pattern.stitches && s.pattern.stitches.length > 0 && (
                                    <ol style={{ marginTop: 8 }}>
                                        {s.pattern.stitches.map((st, i) => (
                                            <li key={i} style={{ marginBottom: 6 }}>{st.step}</li>
                                        ))}
                                    </ol>
                                )}
                                {s.pattern.notes && <div style={{ marginTop: 8, color: '#666' }}><strong>Notes:</strong> {s.pattern.notes}</div>}
                            </div>
                        )}
                    </section>
                ))}

                <div style={{ marginTop: 12 }}>
                    <h3 style={{ marginBottom: 8 }}>Combined Pattern (plain text)</h3>
                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', maxHeight: 280, overflow: 'auto' }}>{combinedText}</pre>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: 20 }}>
                <button onClick={onBack} className="generate-button">Back to Builder</button>
            </div>
        </div>
    );
}
