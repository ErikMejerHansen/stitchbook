import { useState } from 'react';
import './App.css';

type CharacterOption = {
  label: string;
  value: string;
  enabled?: boolean;  // Optional to maintain compatibility, defaults to false
};

type Category = {
  name: string;
  options: CharacterOption[];
};

export function App() {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  const categories: Category[] = [
    {
      name: 'Race',
      options: [
        { label: 'Human', value: 'human', enabled: true },
        { label: 'Elf', value: 'elf' },
        { label: 'Halfling', value: 'halfling' },
        { label: 'Dwarf', value: 'dwarf' },
      ],
    },
    {
      name: 'Torso',
      options: [
        { label: 'Cloak', value: 'cloak', enabled: true },
        { label: 'Plate', value: 'plate' },
        { label: 'Mail', value: 'mail' },
      ],
    },
    {
      name: 'Legs',
      options: [
        { label: 'Low Boots', value: 'low_boots', enabled: true },
        { label: 'High Boots', value: 'high_boots' },
        { label: 'Mail', value: 'mail' },
        { label: 'Bare Feet', value: 'bare_feet' },
      ],
    },
    {
      name: 'Left Arm',
      options: [
        { label: 'Sword', value: 'sword', enabled: true },
        { label: 'Shield', value: 'shield', enabled: true },
        { label: 'Empty', value: 'empty', enabled: true },
        { label: 'Staff', value: 'staff' },
        { label: 'Axe', value: 'axe' },
        { label: 'Bow', value: 'bow' },
      ],
    },
    {
      name: 'Right Arm',
      options: [
        { label: 'Sword', value: 'sword', enabled: true },
        { label: 'Shield', value: 'shield', enabled: true },
        { label: 'Empty', value: 'empty', enabled: true },
        { label: 'Staff', value: 'staff' },
        { label: 'Axe', value: 'axe' },
        { label: 'Bow', value: 'bow' },
      ],
    },
    {
      name: 'Accessories',
      options: [
        { label: 'Belt', value: 'belt' },
        { label: 'Necklace', value: 'necklace' },
        { label: 'Cape', value: 'cape' },
        { label: 'Backpack', value: 'backpack' },
        { label: 'None', value: 'none', enabled: true },
      ],
    },
  ];

  const handleOptionSelect = (category: string, value: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [category]: value
    }));
  };

  const handleGeneratePattern = () => {
    // Check if all categories have been selected
    const missingSelections = categories
      .filter(category => !selectedOptions[category.name])
      .map(category => category.name);

    if (missingSelections.length > 0) {
      alert(`Please select options for: ${missingSelections.join(', ')}`);
      return;
    }

    // TODO: Implement pattern generation logic
    console.log('Generating pattern with selections:', selectedOptions);
  };

  return (
    <div className="character-creator">
      <header className="app-header">
        <h1>The Adventurer's Stitchbook</h1>
      </header>
      <div className="preview">
        <h2>Character Preview</h2>
        <div className="preview-content">
          {categories.map(category => (
            <div key={category.name} className="preview-item">
              <div className="preview-label">{category.name}</div>
              <div className="preview-value">
                {selectedOptions[category.name]
                  ? category.options.find(opt => opt.value === selectedOptions[category.name])?.label
                  : '—'}
              </div>
            </div>
          ))}
        </div>
      </div>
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
                    onClick={() => option.enabled && handleOptionSelect(category.name, option.value)}
                    onKeyDown={(e) => {
                      if (!option.enabled) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOptionSelect(category.name, option.value);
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
      <div className="generate-section">
        <button
          className="generate-button"
          onClick={handleGeneratePattern}
        >
          Generate Pattern
        </button>
      </div>
    </div>
  );
}
