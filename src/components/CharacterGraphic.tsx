import React from 'react';

type Props = {
    selectedOptions: Record<string, string>;
};

export default function CharacterGraphic({ selectedOptions }: Props) {
    // Determine which image to show based on selections

    return (
        <div className="character-graphic">

            <p>Character visual preview</p>
        </div>
    );
}
