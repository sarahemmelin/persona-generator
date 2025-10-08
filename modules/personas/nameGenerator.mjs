// Name Generation Module
import { NAME_POOLS } from '../core/config.mjs';

// Generate persona name based on profile
export function generatePersonaName(profile, index) {
    // Try to find gender from profile
    const genderAttr = Object.keys(profile.attributes).find(attr =>
        attr.includes('kjønn') || attr.includes('gender')
    );

    const gender = genderAttr ? profile.attributes[genderAttr].mostCommon : 'other';

    // Map gender to name pool
    const genderKey = gender === 'male' ? 'MALE' : 
                     gender === 'female' ? 'FEMALE' : 'OTHER';
    
    const names = NAME_POOLS[genderKey];

    // Use random selection to avoid repetition
    const randomIndex = Math.floor(Math.random() * names.length);
    return names[randomIndex];
}