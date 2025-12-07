import race_human from './race/human.json';
import race_dwarf from './race/dwarf.json';
import race_elf from './race/elf.json';
import torso_cloak from './torso/human/cloak.json';
import torso_chain_mail from './torso/human/chain.json';
import torso_human_plate from './torso/human/plate.json';
import torso_dwarf_plate from './torso/dwarf/plate.json';
import torso_elf_chain from './torso/elf/chain.json';
import legs_low_boots from './legs/human/boots.json';
import legs_human_sabatons from './legs/human/sabatons.json';
import legs_dwarf_boots from './legs/dwarf/boots.json';
import legs_dwarf_sabatons from './legs/dwarf/sabatons.json';
import legs_elf_boots from './legs/elf/boots.json';
import legs_elf_sabatons from './legs/elf/sabatons.json';
import left_arm_sword from './left_arm/sword.json';
import left_arm_shield from './left_arm/shield.json';
import right_arm_sword from './right_arm/sword.json';
import right_arm_shield from './right_arm/shield.json';
import accessories_none from './accessories/none.json';
import accessories_hood from './accessories/hood.json';
import hair_bald from './hair/bald.json';
import hair_short from './hair/short.json';
import hair_long from './hair/long.json';
import hair_monk from './hair/monk.json';
import hair_short_curls from './hair/short_curls.json';
import facial_hair_none from './facial_hair/none.json';
import facial_hair_full_beard from './facial_hair/full_beard.json';
import facial_hair_mustache from './facial_hair/mustache.json';

export type Pattern = {
    title: string;
    description?: string;
    stitches?: Array<{ step: string; image?: string; subsection?: string }>;
    notes?: string;
};

const PATTERNS: Record<string, Pattern> = {
    'race/human': race_human as any,
    'race/dwarf': race_dwarf as any,
    'race/elf': race_elf as any,
    'torso/human/cloak': torso_cloak as any,
    'torso/human/mail': torso_chain_mail as any,
    'torso/human/plate': torso_human_plate as any,
    'torso/dwarf/plate': torso_dwarf_plate as any,
    'torso/elf/mail': torso_elf_chain as any,
    'legs/human/boots': legs_low_boots as any,
    'legs/human/sabatons': legs_human_sabatons as any,
    'legs/dwarf/boots': legs_dwarf_boots as any,
    'legs/dwarf/sabatons': legs_dwarf_sabatons as any,
    'legs/elf/boots': legs_elf_boots as any,
    'legs/elf/sabatons': legs_elf_sabatons as any,
    'left_arm/sword': left_arm_sword as any,
    'left_arm/shield': left_arm_shield as any,
    'right_arm/sword': right_arm_sword as any,
    'right_arm/shield': right_arm_shield as any,
    'accessories/none': accessories_none as any,
    'accessories/hood': accessories_hood as any,
    'hair/bald': hair_bald as any,
    'hair/short': hair_short as any,
    'hair/long': hair_long as any,
    'hair/monk': hair_monk as any,
    'hair/short_curls': hair_short_curls as any,
    'hair/shortcurls': hair_short_curls as any,  // Alias for shortcurls without underscore
    'facial_hair/none': facial_hair_none as any,
    'facial_hair/full_beard': facial_hair_full_beard as any,
    'facial_hair/fullbeard': facial_hair_full_beard as any,  // Alias for fullbeard without underscore
    'facial_hair/mustache': facial_hair_mustache as any,
};

export function getPattern(category: string, value: string, race?: string): Pattern | null {
    const cat = category.toLowerCase().replace(/\s+/g, '_');

    // For torso and legs, check race-specific patterns first
    if ((cat === 'torso' || cat === 'legs') && race) {
        const raceSpecificKey = `${cat}/${race.toLowerCase()}/${value}`;
        if (PATTERNS[raceSpecificKey]) {
            return PATTERNS[raceSpecificKey];
        }
    }

    // Fallback to regular pattern lookup
    const key = `${cat}/${value}`;
    return PATTERNS[key] ?? null;
}

export function listAvailablePatterns() {
    return Object.keys(PATTERNS);
}
