export type CharacterOption = {
    label: string;
    value: string;
    enabled?: boolean;
};

export type Category = {
    name: string;
    options: CharacterOption[];
};
