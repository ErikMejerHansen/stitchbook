import React, { useState } from 'react';
import { Category } from '../types';
import CharacterGraphic from './CharacterGraphic';

// Map of selection combinations to preview images
const PREVIEW_IMAGES: Record<string, string> = {
    'human_bald_fullbeard_mail_boots_sword_shield_none': new URL('../assets/first_preview.png', import.meta.url).toString(),
    'human_bald_fullbeard_mail_boots_shield_sword_none': new URL('../assets/second_preview.png', import.meta.url).toString(),
    'dwarf_shortcurls_none_plate_sabatons_empty_empty_hood': new URL('../assets/dwarf_shortcurls_none_plate_sabatons_empty_empty_hood_preview.webp', import.meta.url).toString(),
    'dwarf_shortcurls_none_plate_sabatons_empty_empty_none': new URL('../assets/dwarf_shortcurls_none_plate_sabatons_empty_empty_none_preview.webp', import.meta.url).toString(),
    'dwarf_shortcurls_none_plate_sabatons_shield_sword_none': new URL('../assets/dwarf_shortcurls_none_plate_sabatons_shield_sword_none_preview.webp', import.meta.url).toString(),
    'dwarf_shortcurls_none_plate_sabatons_sword_shield_none': new URL('../assets/dwarf_shortcurls_none_plate_sabatons_sword_shield_none_preview.webp', import.meta.url).toString(),
};

// Helper function to generate a key from selections
function getPreviewKey(selections: Record<string, string>): string {
    // Create a consistent key from selections in a specific order
    const keys = ['Race', 'Hair', 'Facial Hair', 'Torso', 'Legs', 'Left Arm', 'Right Arm', 'Accessories'];
    const key = keys
        .map(key => selections[key] || 'none')
        .join('_')
        .toLowerCase()
        .replace(/\s+/g, '_');

    console.log('Preview key:', key); // Debug log
    return key;
}

type Props = {
    categories: Category[];
    characterName: string;
    onCharacterNameChange: (name: string) => void;
    onComplete: (selections: Record<string, string>) => void;
    initialSelections?: Record<string, string>;
    initialStep?: number;
};

export default function CardBuilder({ categories, characterName, onCharacterNameChange, onComplete, initialSelections = {}, initialStep = 0 }: Props) {
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [selections, setSelections] = useState<Record<string, string>>(initialSelections);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    const isPreviewStep = currentStep === categories.length;
    const currentCategory = !isPreviewStep ? categories[currentStep] : null;

    const handleSelect = (value: string) => {
        if (!currentCategory) return;

        const newSelections = {
            ...selections,
            [currentCategory.name]: value
        };
        setSelections(newSelections);

        // Auto-advance to next step
        if (currentStep < categories.length) {
            setTimeout(() => {
                setCurrentStep(currentStep + 1);
            }, 300);
        }
    };

    const handleNext = () => {
        if (currentStep < categories.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleEditCategory = (categoryName: string) => {
        const categoryIndex = categories.findIndex(cat => cat.name === categoryName);
        if (categoryIndex !== -1) {
            setCurrentStep(categoryIndex);
        }
    };

    const handleGeneratePattern = () => {
        onComplete(selections);
    };

    if (isPreviewStep) {
        return (
            <div className="card-builder">
                <div className="card preview-card">
                    <div className="character-name-input-container">
                        <input
                            type="text"
                            value={characterName}
                            onChange={(e) => onCharacterNameChange(e.target.value)}
                            className="character-name-input"
                            placeholder="Character Name"
                        />
                    </div>

                    <div className="preview-graphic-container">
                        {(() => {
                            const previewKey = getPreviewKey(selections);
                            const previewImageUrl = PREVIEW_IMAGES[previewKey];

                            return previewImageUrl ? (
                                <>
                                    <div
                                        style={{
                                            display: 'inline-block',
                                            padding: '1rem',
                                            background: 'rgba(255, 255, 255, 0.6)',
                                            borderRadius: '12px',
                                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => setLightboxOpen(true)}
                                        title="Click to enlarge"
                                    >
                                        <img
                                            src={previewImageUrl}
                                            alt="Your finished character preview"
                                            style={{ maxWidth: '300px', width: '100%', height: 'auto', borderRadius: '8px', display: 'block' }}
                                        />
                                    </div>
                                    {lightboxOpen && (
                                        <div
                                            style={{
                                                position: 'fixed',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                bottom: 0,
                                                backgroundColor: 'rgba(0, 0, 0, 0.9)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                zIndex: 9999,
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => setLightboxOpen(false)}
                                        >
                                            <img
                                                src={previewImageUrl}
                                                alt="Your finished character preview (enlarged)"
                                                style={{
                                                    maxWidth: '90vw',
                                                    maxHeight: '90vh',
                                                    objectFit: 'contain'
                                                }}
                                            />
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={{
                                    padding: '2rem',
                                    textAlign: 'center',
                                    color: '#666',
                                    fontStyle: 'italic'
                                }}>
                                    No preview available for this combination yet
                                </div>
                            );
                        })()}
                    </div>

                    <h3 className="preview-heading">Your Choices:</h3>

                    <div className="selections-grid">
                        {categories.map((cat) => {
                            const selectedValue = selections[cat.name];
                            const selectedOption = cat.options.find(opt => opt.value === selectedValue);

                            return (
                                <div key={cat.name} className="selection-item">
                                    <span className="selection-category">{cat.name}:</span>
                                    <span className="selection-value">
                                        {selectedOption?.label || 'Not selected'}
                                    </span>
                                    <button
                                        onClick={() => handleEditCategory(cat.name)}
                                        className="edit-button"
                                    >
                                        Edit
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="card-actions">
                        <button onClick={handleBack} className="secondary-button">
                            Back
                        </button>
                        <button onClick={handleGeneratePattern} className="generate-button">
                            Generate Pattern
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="card-builder">
            <div className="card">
                <div className="card-header">
                    <div className="progress-indicator">
                        Step {currentStep + 1} of {categories.length + 1}
                    </div>
                    <h2 className="card-title">{currentCategory?.name}</h2>
                </div>

                <div className="card-options">
                    {currentCategory?.options.map((option) => {
                        const isSelected = selections[currentCategory.name] === option.value;
                        const isDisabled = option.enabled !== true;

                        return (
                            <button
                                key={option.value}
                                onClick={() => !isDisabled && handleSelect(option.value)}
                                disabled={isDisabled}
                                className={`option-card ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                            >
                                <span className="option-label">{option.label}</span>
                                {isSelected && <span className="checkmark">✓</span>}
                            </button>
                        );
                    })}
                </div>

                <div className="card-actions">
                    <button
                        onClick={handleBack}
                        disabled={currentStep === 0}
                        className="secondary-button"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleNext}
                        disabled={!selections[currentCategory?.name || '']}
                        className="primary-button"
                    >
                        {currentStep === categories.length - 1 ? 'Preview' : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    );
}
