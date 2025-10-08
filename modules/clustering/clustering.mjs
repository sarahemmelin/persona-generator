// Clustering Algorithm Module
import { CONFIG } from '../core/config.mjs';
import { calculateClusterSimilarity } from './similarity.mjs';

// Main clustering function
export function clusterSurveyResponses(responses, customThreshold = null) {
    if (responses.length === 0) return [];
    if (responses.length === 1) return [responses];

    const clusters = [];
    let SIMILARITY_THRESHOLD = customThreshold;
    
    if (SIMILARITY_THRESHOLD === null) {
        const thresholdSlider = document.getElementById('similarity-threshold');
        SIMILARITY_THRESHOLD = thresholdSlider ? parseFloat(thresholdSlider.value) : CONFIG.DEFAULT_SIMILARITY_THRESHOLD;
    }

    console.log('Using similarity threshold:', SIMILARITY_THRESHOLD);
    console.log('Clustering', responses.length, 'responses');
    
    // Log each response's attributes for debugging
    responses.forEach((response, index) => {
        console.log(`Response ${index + 1} attributes:`, response.dynamicAttributes);
    });

    responses.forEach(response => {
        let bestCluster = null;
        let bestSimilarity = 0;

        // Find the most similar existing cluster
        clusters.forEach(cluster => {
            const similarity = calculateClusterSimilarity(response, cluster);
            if (similarity > bestSimilarity && similarity >= SIMILARITY_THRESHOLD) {
                bestSimilarity = similarity;
                bestCluster = cluster;
            }
        });

        if (bestCluster) {
            bestCluster.push(response);
        } else {
            clusters.push([response]);
        }
    });

    console.log(`Created ${clusters.length} clusters from ${responses.length} responses`);
    return clusters;
}

// Find optimal similarity threshold to create target number of personas
export function findOptimalThreshold(responses, targetCount) {
    const maxResponses = responses.length;
    
    console.log(`Finding threshold for ${targetCount} personas from ${maxResponses} responses`);

    if (targetCount >= maxResponses) {
        return CONFIG.MIN_SIMILARITY_THRESHOLD;
    }

    if (targetCount === 1) {
        return CONFIG.MAX_SIMILARITY_THRESHOLD;
    }

    let bestThreshold = null;
    let bestDifference = Infinity;
    
    // Test thresholds from 0.1 to 0.9 in steps of 0.05
    for (let threshold = CONFIG.MIN_SIMILARITY_THRESHOLD; threshold <= CONFIG.MAX_SIMILARITY_THRESHOLD; threshold += 0.05) {
        const clusters = clusterSurveyResponses(responses, threshold);
        const personaCount = clusters.length;
        const difference = Math.abs(personaCount - targetCount);
        
        console.log(`Threshold ${threshold.toFixed(2)} produces ${personaCount} personas (difference: ${difference})`);
        
        if (difference === 0) {
            bestThreshold = threshold;
            break;
        }
        
        if (difference < bestDifference) {
            bestDifference = difference;
            bestThreshold = threshold;
        }
    }
    
    // Refine search if needed
    if (bestDifference > 1 && bestThreshold !== null) {
        console.log(`Refining search around ${bestThreshold.toFixed(2)}`);
        
        const start = Math.max(CONFIG.MIN_SIMILARITY_THRESHOLD, bestThreshold - 0.1);
        const end = Math.min(CONFIG.MAX_SIMILARITY_THRESHOLD, bestThreshold + 0.1);
        
        for (let threshold = start; threshold <= end; threshold += 0.01) {
            const clusters = clusterSurveyResponses(responses, threshold);
            const personaCount = clusters.length;
            const difference = Math.abs(personaCount - targetCount);
            
            if (difference === 0) {
                bestThreshold = threshold;
                break;
            }
            
            if (difference < bestDifference) {
                bestDifference = difference;
                bestThreshold = threshold;
            }
        }
    }
    
    console.log(`Best threshold: ${bestThreshold?.toFixed(2)}, difference: ${bestDifference}`);
    
    // Accept if we're within 1 persona of target
    if (bestDifference <= 1) {
        return bestThreshold;
    }
    
    return null;
}