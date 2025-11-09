import React from 'react';

type Props = {
    selectedOptions: Record<string, string>;
};

export default function CharacterGraphic({ selectedOptions }: Props) {
    // Determine which image to show based on selections
    const getCharacterImage = () => {
        const { Race, Torso } = selectedOptions;

        if (Race === 'human' && Torso === 'mail') {
            const imageUrl = new URL(
                '../assets/human_chain.jpg',
                import.meta.url
            );
            return imageUrl.toString();
        }

        if (Race === 'human') {
            const imageUrl = new URL(
                '../assets/human_blank.jpg',
                import.meta.url
            );
            return imageUrl.toString();
        }

        return null;
    };

    const imageSrc = getCharacterImage();

    return (
        <div className="character-graphic">
            {/* {imageSrc ? (
                <img src={imageSrc} alt="Character preview" style={{ maxWidth: '100%', height: 'auto' }} />
            ) : (
                <p>Character visual preview</p>
            )} */}
            <p>Character visual preview</p>
        </div>
    );
}
