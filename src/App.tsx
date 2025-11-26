import { useEffect, useState } from 'react';
import './App.css';
import CardBuilder from './components/CardBuilder';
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
  const [view, setView] = useState<'intro' | 'builder' | 'pattern'>('intro');
  const [characterName, setCharacterName] = useState<string>(getRandomName());

  const categories: Category[] = [
    {
      name: 'Race',
      options: [
        { label: 'Human', value: 'human', enabled: true },
        { label: 'Elf', value: 'elf', enabled: true },
        { label: 'Halfling', value: 'halfling' },
        { label: 'Dwarf', value: 'dwarf', enabled: true },
      ],
    },
    {
      name: 'Hair',
      options: [
        { label: 'Bald', value: 'bald', enabled: true },
        { label: 'Short', value: 'short' },
        { label: 'Long', value: 'long' },
        { label: 'Monk', value: 'monk', enabled: true },
        { label: 'Short Curls', value: 'short_curls', enabled: true },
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
        { label: 'Cloak', value: 'cloak' },
        { label: 'Plate', value: 'plate', enabled: true },
        { label: 'Mail', value: 'mail', enabled: true },
        { label: 'Gown', value: 'gown' },
      ],
    },
    {
      name: 'Legs',
      options: [
        { label: 'Boots', value: 'boots', enabled: true },
        { label: 'Sabatons', value: 'sabatons', enabled: true },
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
        { label: 'Warhammer', value: 'warhammer' },
        { label: 'Buckler', value: 'buckler' },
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
        { label: 'Warhammer', value: 'warhammer' },
        { label: 'Buckler', value: 'buckler' },
      ],
    },
    {
      name: 'Accessories',
      options: [
        { label: 'Belt', value: 'belt' },
        { label: 'Necklace', value: 'necklace' },
        { label: 'Cape', value: 'cape' },
        { label: 'Backpack', value: 'backpack' },
        { label: 'Hood', value: 'hood', enabled: true },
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

  const handleGeneratePattern = (selections?: Record<string, string>) => {
    // Use provided selections or fall back to state
    const selectionsToCheck = selections || selectedOptions;

    // Check if all categories with enabled options have been selected
    const missingSelections = categories
      .filter(category => category.options.some(opt => opt.enabled === true))
      .filter(category => !selectionsToCheck[category.name])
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
      Object.entries(selectionsToCheck).forEach(([k, v]) => params.set(k, v));
      params.set('name', characterName);
      const url = `#pattern?${params.toString()}`;
      window.history.pushState({ selectedOptions: selectionsToCheck, characterName }, '', url);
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

      let view: 'intro' | 'builder' | 'pattern' = 'intro';
      if (hash.startsWith('#pattern')) {
        view = 'pattern';
      } else if (hash.startsWith('#builder')) {
        view = 'builder';
      }

      const fromQuery = parseSelections(search);
      const validated: Record<string, string> = {};
      let nameFromUrl = '';

      Object.entries(fromQuery).forEach(([catName, val]) => {
        if (catName === 'name') {
          nameFromUrl = val;
          return;
        }
        const cat = categories.find(c => c.name === catName);
        if (!cat) return;
        const option = cat.options.find(o => o.value === val);
        if (!option) return;
        validated[catName] = val;
      });

      // Restore character name from URL if present
      if (nameFromUrl) {
        setCharacterName(nameFromUrl);
      }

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
      {view === 'intro' ? (
        <>
          <header className="app-header">
            <h1>The Adventurer's Stitchbook</h1>
          </header>
          <div className="card-builder">
            <div className="card intro-card">
              <div className="intro-content">
                <p className="intro-text">
                  Welcome, brave crafter! Within these pages lies the power to bring your own
                  heroic companion to life, one stitch at a time.
                </p>
                <p className="intro-text">
                  Whether you seek a noble knight in shining armor, a cunning rogue with daggers
                  drawn, or a wise wizard with staff in hand, the choice is yours. Select from
                  various races, hairstyles, weapons, and accessories to create a truly unique
                  crochet adventurer.
                </p>
                <p className="intro-text">
                  Each pattern is carefully crafted with detailed instructions to guide you from
                  the first magic ring to the final embellishment. Your creation awaits!
                </p>
              </div>
              <button
                onClick={() => {
                  setView('builder');
                  try { window.history.pushState({}, '', '#builder'); } catch { }
                }}
                className="primary-button design-button"
              >
                Design Your Own Adventurer
              </button>
            </div>
          </div>
        </>
      ) : view === 'builder' ? (
        <>
          <header className="app-header">
            <h1>The Adventurer's Stitchbook</h1>
          </header>
          <CardBuilder
            categories={categories}
            characterName={characterName}
            onCharacterNameChange={setCharacterName}
            initialSelections={selectedOptions}
            initialStep={Object.keys(selectedOptions).length > 0 ? categories.length : 0}
            onComplete={(selections) => {
              setSelectedOptions(selections);
              handleGeneratePattern(selections);
            }}
          />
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
