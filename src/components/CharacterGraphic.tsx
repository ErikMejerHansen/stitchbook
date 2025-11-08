import React from 'react';

type Props = {
    selectedOptions: Record<string, string>;
};

export default function CharacterGraphic({ selectedOptions }: Props) {
    return (
        <div className="character-graphic">
            <p>Character visual preview</p>
            {/* TODO: Layer and position images based on selectedOptions */}
        </div>
    );
}
