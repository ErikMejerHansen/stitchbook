import { useState } from 'react';
import './App.css';
import Categories from './components/Categories';
import CrochetPattern from './components/CrochetPattern';
import { Category } from './types';

export function App() {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [view, setView] = useState<'builder' | 'pattern'>('builder');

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
    // navigate to the Crochet Pattern view
    setView('pattern');
    // optionally update the URL so the user can bookmark/share
    try {
      const params = new URLSearchParams();
      Object.entries(selectedOptions).forEach(([k, v]) => params.set(k, v));
      const url = `/pattern?${params.toString()}`;
      window.history.pushState({ selectedOptions }, '', url);
    } catch (e) {
      // ignore history failures
    }
  };

  return (
    <div className="character-creator">
      {view === 'builder' ? (
        <>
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
          <Categories categories={categories} selectedOptions={selectedOptions} onSelect={handleOptionSelect} />
          <div className="generate-section">
            <button
              className="generate-button"
              onClick={handleGeneratePattern}
            >
              Generate Pattern
            </button>
          </div>
        </>
      ) : (
        <CrochetPattern
          categories={categories}
          selectedOptions={selectedOptions}
          onBack={() => {
            setView('builder');
            // restore URL
            try { window.history.pushState({}, '', '/'); } catch { }
          }}
        />
      )}
    </div>
  );
}
