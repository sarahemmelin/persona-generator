// Similarity Calculation Module
import { CONFIG, NORWEGIAN_PATTERNS } from '../core/config.mjs';
import { getPrioritySettings } from '../core/app.mjs';

// Calculate similarity between two survey responses
export function calculateResponseSimilarity(response1, response2) {
    if (response1.dynamicAttributes && response2.dynamicAttributes) {
        return calculateDynamicSimilarity(response1, response2);
    }
    return calculateTraditionalSimilarity(response1, response2);
}

// Calculate similarity between a response and a cluster
export function calculateClusterSimilarity(response, cluster) {
    const similarities = cluster.map(clusterResponse =>
        calculateResponseSimilarity(response, clusterResponse)
    );
    return similarities.reduce((sum, sim) => sum + sim, 0) / similarities.length;
}

// Calculate weighted similarity using dynamic attributes
function calculateDynamicSimilarity(response1, response2) {
    const attrs1 = response1.dynamicAttributes || {};
    const attrs2 = response2.dynamicAttributes || {};

    const allAttributes = new Set([
        ...Object.keys(attrs1).filter(key => !key.startsWith('raw_')),
        ...Object.keys(attrs2).filter(key => !key.startsWith('raw_'))
    ]);

    if (allAttributes.size === 0) {
        return 0;
    }

    let weightedSimilarity = 0;
    let totalWeight = 0;

    allAttributes.forEach(attr => {
        const value1 = attrs1[attr];
        const value2 = attrs2[attr];

        if (value1 === undefined || value2 === undefined) {
            return;
        }

        const weight = getQuestionWeight(attr);
        const similarity = calculateAttributeSimilarity(value1, value2, attr);
        
        weightedSimilarity += similarity * weight;
        totalWeight += weight;
    });

    return totalWeight > 0 ? weightedSimilarity / totalWeight : 0;
}

// Assign weights to different questions based on priority settings
export function getQuestionWeight(attributeName) {
    const attrLower = attributeName.toLowerCase();
    const priorities = getPrioritySettings();
    
    // Priority 1: Commitments (always highest weight)
    if (NORWEGIAN_PATTERNS.QUESTIONS.COMMITMENTS.some(pattern => attrLower.includes(pattern))) {
        return CONFIG.WEIGHTS.COMMITMENTS;
    }
    
    // Priority 2: User-selected secondary priority
    if (priorities.secondary) {
        if (priorities.secondary === 'planlegge' && 
            NORWEGIAN_PATTERNS.QUESTIONS.PLANNING_ATTITUDE.every(pattern => attrLower.includes(pattern))) {
            return CONFIG.WEIGHTS.SECONDARY_PRIORITY;
        }
        if (priorities.secondary === 'kontroll' && attrLower.includes('kontroll')) {
            return CONFIG.WEIGHTS.SECONDARY_PRIORITY;
        }
        if (priorities.secondary === 'vanskelig' && 
            NORWEGIAN_PATTERNS.QUESTIONS.PLANNING_DIFFICULTY.every(pattern => attrLower.includes(pattern))) {
            return CONFIG.WEIGHTS.SECONDARY_PRIORITY;
        }
        if (priorities.secondary === 'følge' && attrLower.includes('følge')) {
            return CONFIG.WEIGHTS.SECONDARY_PRIORITY;
        }
    }
    
    // Priority 3: User-selected additional priorities
    if (priorities.additional && priorities.additional.length > 0) {
        for (const priority of priorities.additional) {
            if (priority === 'verktøy' && attrLower.includes('verktøy')) {
                return CONFIG.WEIGHTS.ADDITIONAL_PRIORITY;
            }
            if (priority === 'stress' && attrLower.includes('stress')) {
                return CONFIG.WEIGHTS.ADDITIONAL_PRIORITY;
            }
            if (priority === 'funksjoner' && attrLower.includes('funksjoner')) {
                return CONFIG.WEIGHTS.ADDITIONAL_PRIORITY;
            }
        }
    }
    
    // Priority 4: Other planning-related questions
    if (attrLower.includes('planlegg') || attrLower.includes('vanskelig') || 
        attrLower.includes('kontroll') || attrLower.includes('følge')) {
        return CONFIG.WEIGHTS.PLANNING_QUESTIONS;
    }
    
    // Priority 5: Demographics
    if (attrLower.includes('kjønn') || attrLower.includes('gender') ||
        attrLower.includes('utdanning') || attrLower.includes('education')) {
        return CONFIG.WEIGHTS.DEMOGRAPHICS;
    }
    
    return CONFIG.WEIGHTS.DEFAULT;
}

// Calculate similarity between two attribute values
export function calculateAttributeSimilarity(value1, value2, attributeName = '') {
    if (value1 === value2) {
        return 1.0;
    }

    // Numeric values
    if (typeof value1 === 'number' && typeof value2 === 'number') {
        const maxVal = Math.max(Math.abs(value1), Math.abs(value2), 5);
        const diff = Math.abs(value1 - value2);
        return Math.max(0, 1 - (diff / maxVal));
    }

    // String values
    if (typeof value1 === 'string' && typeof value2 === 'string') {
        const str1 = value1.toLowerCase().trim();
        const str2 = value2.toLowerCase().trim();

        if (str1 === str2) return 1.0;

        // Special handling for commitment responses
        if (attributeName.toLowerCase().includes('forpliktelser')) {
            return calculateCommitmentSimilarity(str1, str2);
        }

        // Check for common patterns
        const commonPatterns = [
            NORWEGIAN_PATTERNS.GENDER.MALE.concat(['yes', 'ja']),
            NORWEGIAN_PATTERNS.GENDER.FEMALE.concat(['no', 'nei']),
            NORWEGIAN_PATTERNS.STUDENT_STATUS.FULL_TIME,
            NORWEGIAN_PATTERNS.STUDENT_STATUS.PART_TIME,
            ['always', 'alltid'], ['never', 'aldri'],
            ['often', 'ofte'], ['sometimes', 'av_og_til']
        ];

        for (const pattern of commonPatterns) {
            if (pattern.includes(str1) && pattern.includes(str2)) {
                return 1.0;
            }
        }

        // Partial string similarity
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.includes(shorter)) {
            return 0.7;
        }

        return 0.0;
    }

    return 0.0;
}

// Enhanced fuzzy matching for commitment responses
function calculateCommitmentSimilarity(str1, str2) {
    const terms1 = extractCommitmentTerms(str1);
    const terms2 = extractCommitmentTerms(str2);
    
    const allTerms = new Set([...terms1, ...terms2]);
    const commonTerms = terms1.filter(term => terms2.includes(term));
    
    if (allTerms.size === 0) return 0.0;
    
    const overlapRatio = commonTerms.length / Math.max(terms1.length, terms2.length);
    
    if (commonTerms.length > 0) {
        return Math.min(1.0, 0.6 + (overlapRatio * 0.4));
    }
    
    return calculateSemanticCommitmentSimilarity(terms1, terms2);
}

// Extract key terms from commitment text
function extractCommitmentTerms(text) {
    const normalized = text.toLowerCase()
        .replace(/[.,!?;]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    
    const keyTerms = [];
    
    // Check each commitment type
    Object.entries(NORWEGIAN_PATTERNS.COMMITMENTS).forEach(([type, patterns]) => {
        const regex = new RegExp(`\\b(${patterns.join('|')})\\b`);
        if (regex.test(normalized)) {
            keyTerms.push(type.toLowerCase());
        }
    });
    
    return keyTerms;
}

// Calculate semantic similarity between commitment term sets
function calculateSemanticCommitmentSimilarity(terms1, terms2) {
    const semanticGroups = [
        ['job'], ['family'], ['job', 'family'], 
        ['job', 'activities'], ['family', 'activities'], 
        ['job', 'family', 'activities'], ['volunteer'], 
        ['social'], ['none']
    ];
    
    let bestSimilarity = 0.0;
    
    for (const group of semanticGroups) {
        const similarity1 = calculateGroupOverlap(terms1, group);
        const similarity2 = calculateGroupOverlap(terms2, group);
        
        if (similarity1 > 0.5 && similarity2 > 0.5) {
            bestSimilarity = Math.max(bestSimilarity, Math.min(similarity1, similarity2));
        }
    }
    
    return bestSimilarity;
}

// Calculate overlap between terms and semantic group
function calculateGroupOverlap(terms, group) {
    if (terms.length === 0 || group.length === 0) return 0.0;
    
    const matches = terms.filter(term => group.includes(term)).length;
    return matches / Math.max(terms.length, group.length);
}

// Legacy similarity calculation for backward compatibility
function calculateTraditionalSimilarity(response1, response2) {
    let totalWeight = 0;
    let weightedSimilarity = 0;

    const fields = [
        { name: 'planningAttitude', weight: 3, type: 'numeric', max: 4 },
        { name: 'planningDifficulty', weight: 2, type: 'numeric', max: 4 },
        { name: 'followThrough', weight: 3, type: 'numeric', max: 4 },
        { name: 'weekControl', weight: 2, type: 'numeric', max: 4 },
        { name: 'studentStatus', weight: 1, type: 'exact' },
        { name: 'otherCommitments', weight: 1, type: 'exact' },
        { name: 'gender', weight: 1, type: 'exact' }
    ];

    fields.forEach(field => {
        const value1 = response1[field.name];
        const value2 = response2[field.name];

        if (value1 !== undefined && value2 !== undefined) {
            let similarity = 0;

            if (field.type === 'numeric') {
                const diff = Math.abs(value1 - value2);
                similarity = Math.max(0, 1 - (diff / field.max));
            } else if (field.type === 'exact') {
                similarity = value1 === value2 ? 1 : 0;
            }

            weightedSimilarity += similarity * field.weight;
            totalWeight += field.weight;
        }
    });

    return totalWeight > 0 ? weightedSimilarity / totalWeight : 0;
}