// Persona Generation Module
import { CONFIG } from '../core/config.mjs';
import { getSurveyResponses } from '../core/app.mjs';
import { clusterSurveyResponses } from '../clustering/clustering.mjs';
import { generatePersonaName } from './nameGenerator.mjs';
import { generatePersonaBackground } from './backgroundGenerator.mjs';

// Create personas based on survey analysis using dynamic clustering
export function createPersonasFromSurvey(customThreshold = null) {
    const surveyResponses = getSurveyResponses();
    if (surveyResponses.length === 0) return [];

    // Use dynamic clustering to group similar responses
    const clusters = clusterSurveyResponses(surveyResponses, customThreshold);

    // Create personas from clusters
    const personas = clusters.map((cluster, index) => {
        return createPersonaFromCluster(cluster, index);
    });

    return personas;
}

// Create a single persona from a cluster of responses
function createPersonaFromCluster(cluster, clusterIndex) {
    const clusterSize = cluster.length;
    const totalResponses = getSurveyResponses().length;
    const prevalence = Math.round((clusterSize / totalResponses) * 100);

    // Analyze dynamic attributes from the cluster
    const dynamicProfile = analyzeDynamicAttributes(cluster);

    // Generate persona based on dynamic attributes
    const personaName = generatePersonaName(dynamicProfile, clusterIndex);
    const personaImage = selectRepresentativeImage(cluster, 'dynamic', dynamicProfile.mostCommonGender);

    return {
        name: personaName,
        image: personaImage,
        ageRange: determineAgeRange(cluster),
        background: generatePersonaBackground(dynamicProfile),
        characteristics: dynamicProfile.characteristics,
        commonResponses: dynamicProfile.commonResponses,
        goals: generateDynamicGoals(dynamicProfile),
        frustrations: generateDynamicFrustrations(dynamicProfile),
        keyNeeds: generateDynamicNeeds(dynamicProfile),
        quote: generateDynamicQuote(dynamicProfile),
        prevalence: prevalence,
        clusterSize: clusterSize,
        responses: cluster.map(r => r.name),
        dynamicAttributes: dynamicProfile.attributes,
        surveyQuestions: dynamicProfile.questions
    };
}

// Analyze dynamic attributes from a cluster
function analyzeDynamicAttributes(cluster) {
    const profile = {
        attributes: {},
        characteristics: [],
        commonResponses: {},
        questions: [],
        mostCommonGender: null
    };

    // Get all unique attributes across the cluster
    const allAttributes = new Set();
    cluster.forEach(response => {
        if (response.dynamicAttributes) {
            Object.keys(response.dynamicAttributes).forEach(attr => {
                if (!attr.startsWith('raw_')) {
                    allAttributes.add(attr);
                }
            });
        }
    });

    // Analyze each attribute
    allAttributes.forEach(attributeName => {
        const values = [];
        const rawData = [];

        cluster.forEach(response => {
            const value = response.dynamicAttributes[attributeName];
            const rawValue = response.dynamicAttributes[`raw_${attributeName}`];
            
            if (value !== undefined) {
                values.push(value);
                if (rawValue) {
                    rawData.push(rawValue);
                }
            }
        });

        if (values.length > 0) {
            const distribution = calculateDistribution(values);
            const mostCommon = getMostCommon(values);
            
            profile.attributes[attributeName] = {
                mostCommon: mostCommon,
                distribution: distribution,
                sampleSize: values.length
            };

            // Create characteristic entry
            if (rawData.length > 0) {
                const confidence = Math.round((distribution[mostCommon] / values.length) * 100);
                const questionText = rawData[0].question;
                
                profile.characteristics.push({
                    question: questionText,
                    answer: formatAnswerForDisplay(mostCommon),
                    confidence: confidence
                });

                // Add to questions list
                profile.questions.push({
                    attribute: attributeName,
                    question: questionText,
                    mostCommonAnswer: mostCommon
                });
            }

            // Check if this might be gender for image selection
            if (attributeName.includes('kjønn') || attributeName.includes('gender')) {
                profile.mostCommonGender = mostCommon;
            }
        }
    });

    return profile;
}

// Calculate distribution of values
function calculateDistribution(values) {
    const distribution = {};
    values.forEach(value => {
        const key = value.toString();
        distribution[key] = (distribution[key] || 0) + 1;
    });
    return distribution;
}

// Get most common value from array
function getMostCommon(values) {
    const distribution = calculateDistribution(values);
    let maxCount = 0;
    let mostCommon = values[0];
    
    Object.entries(distribution).forEach(([value, count]) => {
        if (count > maxCount) {
            maxCount = count;
            mostCommon = isNaN(value) ? value : (Number.isInteger(Number(value)) ? parseInt(value) : parseFloat(value));
        }
    });
    
    return mostCommon;
}

// Format answer for display
function formatAnswerForDisplay(answer) {
    if (typeof answer === 'number') {
        return answer.toString();
    }
    
    const mappings = {
        'male': 'Male',
        'female': 'Female',
        'full_time': 'Full-time',
        'part_time': 'Part-time',
        'yes': 'Yes',
        'no': 'No'
    };
    
    return mappings[answer] || answer;
}

// Generate random age between 19-40
function determineAgeRange(cluster) {
    const randomAge = Math.floor(Math.random() * (CONFIG.MAX_AGE - CONFIG.MIN_AGE + 1)) + CONFIG.MIN_AGE;
    return randomAge.toString();
}

// Generate goals based on dynamic profile
function generateDynamicGoals(profile) {
    const goals = [];
    
    // Analyze survey responses to generate relevant goals
    profile.characteristics.forEach(characteristic => {
        const question = characteristic.question.toLowerCase();
        const answer = characteristic.answer.toString().toLowerCase();
        
        if (question.includes('planlegg') || question.includes('plan')) {
            if (answer.includes('1') || answer.includes('2')) {
                goals.push('Develop better planning habits');
                goals.push('Find simple planning solutions');
            } else {
                goals.push('Optimize existing planning system');
                goals.push('Better time management');
            }
        }
        
        if (question.includes('kontroll') || question.includes('control')) {
            if (answer.includes('1') || answer.includes('2')) {
                goals.push('Gain better control over schedule');
            } else {
                goals.push('Maintain current level of organization');
            }
        }
        
        if (question.includes('tid') || question.includes('time')) {
            goals.push('Better time management');
        }
    });
    
    // Add default goals if none found
    if (goals.length === 0) {
        goals.push('Balance academic and personal commitments');
        goals.push('Improve planning and organization skills');
    }
    
    // Remove duplicates and limit to 5
    return [...new Set(goals)].slice(0, 5);
}

// Generate frustrations based on dynamic profile
function generateDynamicFrustrations(profile) {
    const frustrations = [];
    
    // Look for stress-related responses
    const stressAttr = Object.keys(profile.attributes).find(attr => 
        attr.toLowerCase().includes('stress')
    );
    
    if (stressAttr && profile.attributes[stressAttr]) {
        const stressFactor = profile.attributes[stressAttr].mostCommon;
        if (typeof stressFactor === 'string') {
            frustrations.push(`Challenges related to ${stressFactor.toLowerCase()}`);
        }
    }
    
    // Look for difficulty-related responses
    profile.characteristics.forEach(characteristic => {
        const question = characteristic.question.toLowerCase();
        const answer = characteristic.answer.toString().toLowerCase();
        
        if (question.includes('vanskelig') || question.includes('difficult')) {
            if (answer.includes('3') || answer.includes('4')) {
                frustrations.push('Planning feels overwhelming and difficult');
            }
        }
        
        if (question.includes('glemmer') || question.includes('forget')) {
            if (!answer.includes('aldri') && !answer.includes('never')) {
                frustrations.push('Forgetting important tasks and deadlines');
            }
        }
    });
    
    // Add default frustration if none found
    if (frustrations.length === 0) {
        frustrations.push('Common challenges in survey domain');
    }
    
    return frustrations.slice(0, 3);
}

// Generate key needs based on dynamic profile
function generateDynamicNeeds(profile) {
    const needs = [];
    
    // Look for desired features
    const featuresAttr = Object.keys(profile.attributes).find(attr => 
        attr.toLowerCase().includes('funksjoner') || attr.toLowerCase().includes('features')
    );
    
    if (featuresAttr && profile.attributes[featuresAttr]) {
        const desiredFeature = profile.attributes[featuresAttr].mostCommon;
        if (typeof desiredFeature === 'string') {
            needs.push(desiredFeature);
        }
    }
    
    // Add default needs
    if (needs.length === 0) {
        needs.push('Better tools and resources');
        needs.push('Improved user experience');
    }
    
    return needs.slice(0, 3);
}

// Generate quote based on dynamic profile
function generateDynamicQuote(profile) {
    const quotes = [
        "I want to be heard and have my feedback make a difference in product development.",
        "As someone who cares about my studies and academic life, I want solutions that truly understand my needs.",
        "I'm looking for tools that work with my lifestyle, not against it.",
        "Planning should make my life easier, not more complicated.",
        "I need solutions that adapt to how I actually work and think."
    ];
    
    // Select a random quote
    return quotes[Math.floor(Math.random() * quotes.length)];
}

// Select representative image for persona
function selectRepresentativeImage(cluster, archetype, gender) {
    // First, try to find an uploaded image from the cluster
    const imagesFromCluster = cluster.filter(r => r.image).map(r => r.image);
    if (imagesFromCluster.length > 0) {
        return imagesFromCluster[0];
    }

    // Generate placeholder based on gender
    return generatePersonaPlaceholder(archetype, gender);
}

// Generate persona placeholder
function generatePersonaPlaceholder(archetype, gender) {
    const placeholders = {
        'dynamic': {
            'male': '👨‍🎓',
            'female': '👩‍🎓',
            'other': '🧑‍🎓'
        }
    };
    
    const archetypePlaceholders = placeholders[archetype] || placeholders['dynamic'];
    return archetypePlaceholders[gender] || archetypePlaceholders['other'];
}