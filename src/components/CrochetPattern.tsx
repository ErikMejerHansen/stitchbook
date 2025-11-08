import React from 'react';
import { Category } from '../types';
import { getPattern, Pattern } from '../patterns';

type Props = {
    categories: Category[];
    selectedOptions: Record<string, string>;
    characterName: string;
    onBack: () => void;
};

export default function CrochetPattern({ categories, selectedOptions, characterName, onBack }: Props) {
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
                <h1>Crochet Pattern: {characterName}</h1>
            </header>

            <div className="preview pattern-preview">
                {sections.map((s) => (
                    <section key={s.category} className="pattern-section">
                        <h3 className="pattern-heading">{s.category}</h3>
                        {!s.value ? (
                            <div className="preview-empty">No selection</div>
                        ) : !s.pattern ? (
                            <div className="preview-empty">Pattern not available for '{s.value}'</div>
                        ) : (
                            <div className="pattern-content">
                                <div className="pattern-title">{s.pattern.title}</div>
                                {s.pattern.description && <div className="pattern-description">{s.pattern.description}</div>}
                                {s.pattern.stitches && s.pattern.stitches.length > 0 && (
                                    <ol className="pattern-steps">
                                        {s.pattern.stitches.map((st, i) => (
                                            <li key={i} className="pattern-step">{st.step}</li>
                                        ))}
                                    </ol>
                                )}
                                {s.pattern.notes && <div className="pattern-notes"><strong>Notes:</strong> {s.pattern.notes}</div>}
                            </div>
                        )}
                    </section>
                ))}
            </div>

            <div className="pattern-actions">
                <button onClick={onBack} className="generate-button">Back to Builder</button>
            </div>
        </div>
    );
}
