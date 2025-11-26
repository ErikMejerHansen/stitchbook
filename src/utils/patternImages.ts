// Import images statically so Parcel can bundle them
export const STEP_IMAGES: Record<string, string> = {
    'human_torso_mail.jpg': new URL('../assets/human_torso_mail.jpg', import.meta.url).toString(),
    'human_full_beard.jpg': new URL('../assets/human_full_beard.jpg', import.meta.url).toString(),
    'sword.png': new URL('../assets/sword.png', import.meta.url).toString(),
};
