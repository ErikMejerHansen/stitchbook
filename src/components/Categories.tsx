import React from 'react';

type CharacterOption = {
    label: string;
    value: string;
    enabled?: boolean;
};

type Category = {
    name: string;
    options: CharacterOption[];
};

type Props = {
    categories: Category[];
    selectedOptions: Record<string, string>;
    onSelect: (category: string, value: string) => void;
};

export default function Categories({ categories, selectedOptions, onSelect }: Props) {
    return (
        <div className="categories">
            {categories.map(category => (
                <div key={category.name} className="category">
                    <h2>{category.name}</h2>
                    <div className="options">
                        {category.options.map(option => {
                            const isSelected = selectedOptions[category.name] === option.value;
                            const classes = `option-text ${isSelected ? 'selected' : ''} ${option.enabled ? 'enabled' : 'disabled'}`;
                            return (
                                <div
                                    key={option.value}
                                    className={classes}
                                    role="button"
                                    tabIndex={option.enabled ? 0 : -1}
                                    onClick={() => option.enabled && onSelect(category.name, option.value)}
                                    onKeyDown={(e) => {
                                        if (!option.enabled) return;
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            onSelect(category.name, option.value);
                                        }
                                    }}
                                    title={option.enabled ? undefined : 'Pattern not yet available'}
                                >
                                    {option.label}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
