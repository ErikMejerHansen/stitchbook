import { useState } from 'react';
import './App.css';

type CharacterOption = {
  label: string;
  value: string;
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
        { label: 'Human', value: 'human' },
        { label: 'Elf', value: 'elf' },
        { label: 'Halfling', value: 'halfling' },
        { label: 'Dwarf', value: 'dwarf' },
      ],
    },
    {
      name: 'Torso',
      options: [
        { label: 'Cloak', value: 'cloak' },
        { label: 'Plate', value: 'plate' },
        { label: 'Mail', value: 'mail' },
      ],
    },
    {
      name: 'Legs',
      options: [
        { label: 'Low Boots', value: 'low_boots' },
        { label: 'High Boots', value: 'high_boots' },
        { label: 'Mail', value: 'mail' },
        { label: 'Bare Feet', value: 'bare_feet' },
      ],
    },
    {
      name: 'Left Arm',
      options: [
        { label: 'Sword', value: 'sword' },
        { label: 'Shield', value: 'shield' },
        { label: 'Empty', value: 'empty' },
        { label: 'Staff', value: 'staff' },
      ],
    },
    {
      name: 'Right Arm',
      options: [
        { label: 'Sword', value: 'sword' },
        { label: 'Axe', value: 'axe' },
        { label: 'Empty', value: 'empty' },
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
        { label: 'None', value: 'none' },
      ],
    },
  ];

  const handleOptionSelect = (category: string, value: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [category]: value
    }));
  };

  return (
    <div className="character-creator">
      <header className="app-header">
        <h1>The Adventurer's Stitchbook</h1>
      </header>
      <div className="categories">
        {categories.map(category => (
          <div key={category.name} className="category">
            <h2>{category.name}</h2>
            <div className="options">
              {category.options.map(option => (
                <button
                  key={option.value}
                  className={selectedOptions[category.name] === option.value ? 'selected' : ''}
                  onClick={() => handleOptionSelect(category.name, option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="preview">
        {/* Preview will go here */}
      </div>
    </div>
  );
}
