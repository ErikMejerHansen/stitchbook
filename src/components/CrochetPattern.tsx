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

    // (combined plain-text pattern removed)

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

                {/* combined plain-text view removed */}
            </div>

            <div style={{ textAlign: 'center', marginTop: 20 }}>
                <button onClick={onBack} className="generate-button">Back to Builder</button>
            </div>
        </div>
    );
}
