import { useEffect, useState } from 'react';
import './App.css';
import Categories from './components/Categories';
import CharacterGraphic from './components/CharacterGraphic';
import CrochetPattern from './components/CrochetPattern';
import { Category } from './types';

const CHARACTER_NAMES = [
  "Sir Loops-a-Lot",
  "Knitasha Fierce",
  "Hooklyn the Rogue",
  "Threadrick the Bold",
  "Yarnald the Unraveled",
  "Crochetop the Barbariknit",
  "Needlejuice",
  "Purlock Holmes",
  "Thimbledore the Wise",
  "Stitch Cassidy",
  "Knotorious B.I.G.",
  "Looprah Winfrey",
  "Bobbin Fett",
  "Knitney Spears",
  "Crochet Guevara",
  "Sir Tanglemore",
  "Yarnie McYarnface",
  "The Great Cthulhupurl",
  "Hook Norris",
  "Lady Knottingham",
  "Bobbin Hood",
  "Knitwick the Wise",
  "Crochelius Maximus",
  "Loop Skythreader",
  "Stitchard the Bold",
  "Yarn Solo",
  "Hooklyn the Rogue",
  "Threadora the Mighty",
  "Sir Tanglefoot",
  "Knotilda"
];

const getRandomName = () => CHARACTER_NAMES[Math.floor(Math.random() * CHARACTER_NAMES.length)];

export function App() {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [view, setView] = useState<'builder' | 'pattern'>('builder');
  const [characterName, setCharacterName] = useState<string>(getRandomName());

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
      name: 'Hair',
      options: [
        { label: 'Bald', value: 'bald', enabled: true },
        { label: 'Short', value: 'short' },
        { label: 'Long', value: 'long' },
      ],
    },
    {
      name: 'Facial Hair',
      options: [
        { label: 'None', value: 'none', enabled: true },
        { label: 'Full Beard', value: 'full_beard', enabled: true },
        { label: 'Mustache', value: 'mustache' },
      ],
    },
    {
      name: 'Torso',
      options: [
        { label: 'Cloak', value: 'cloak', enabled: true },
        { label: 'Plate', value: 'plate' },
        { label: 'Mail', value: 'mail' },
        { label: 'Gown', value: 'gown' },
      ],
    },
    {
      name: 'Legs',
      options: [
        { label: 'Low Boots', value: 'low_boots', enabled: true },
        { label: 'High Boots', value: 'high_boots', enabled: true },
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
      const url = `#pattern?${params.toString()}`;
      window.history.pushState({ selectedOptions }, '', url);
    } catch (e) {
      // ignore history failures
    }
  };

  // Helpers to serialize/parse selections to/from query string
  const serializeSelections = (selections: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(selections).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    return params.toString();
  };

  const parseSelections = (search: string) => {
    const params = new URLSearchParams(search);
    const out: Record<string, string> = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return out;
  };

  // On mount, restore selections and view from the URL if present. Also handle back/forward.
  useEffect(() => {
    const applyFromUrl = () => {
      // Parse hash-based URL: #pattern?Race=human&Hair=bald
      const hash = window.location.hash;
      const searchStart = hash.indexOf('?');
      const search = searchStart >= 0 ? hash.substring(searchStart) : '';
      const view = hash.startsWith('#pattern') ? 'pattern' : 'builder';
      
      const fromQuery = parseSelections(search);
      const validated: Record<string, string> = {};
      Object.entries(fromQuery).forEach(([catName, val]) => {
        const cat = categories.find(c => c.name === catName);
        if (!cat) return;
        const option = cat.options.find(o => o.value === val);
        if (!option) return;
        validated[catName] = val;
      });

      // Only update state if something actually changed to avoid re-render loops
      setSelectedOptions(prev => {
        const prevKeys = Object.keys(prev);
        const validKeys = Object.keys(validated);
        if (prevKeys.length === validKeys.length && prevKeys.every(k => prev[k] === validated[k])) {
          return prev; // no change
        }
        return validated;
      });

      setView(prev => (prev === view ? prev : view));
    };

    applyFromUrl();

    const onPop = () => {
      applyFromUrl();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
    // categories is intentionally omitted: categories are static in this app and
    // including it here caused the effect to re-run on every render (categories recreated),
    // which led to update loops. Using an empty dependency array is fine for static data.
  }, []);

  return (
    <div className="character-creator">
      {view === 'builder' ? (
        <>
          <header className="app-header">
            <h1>The Adventurer's Stitchbook</h1>
          </header>
          <div className="preview">
            <div className="character-name-section">
              <div className="character-name-group">
                <input
                  type="text"
                  className="character-name-input"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="Character Name"
                />
                <button
                  className="name-button"
                  onClick={() => setCharacterName(getRandomName())}
                  title="Generate random name"
                >
                  🎲
                </button>
              </div>
            </div>
            <div className="preview-content">
              <div className="preview-selections">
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
              <div className="preview-divider"></div>
              <div className="preview-graphic">
                <CharacterGraphic selectedOptions={selectedOptions} />
              </div>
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
          characterName={characterName}
          onBack={() => {
            setView('builder');
            // restore URL
            try { window.history.pushState({}, '', '#'); } catch { }
          }}
        />
      )}
    </div>
  );
}
