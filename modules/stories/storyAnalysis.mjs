// Story Analysis Module
import { 
    getPersonaAttribute, 
    createRoleBasedStory, 
    createBehaviorBasedStory, 
    createToolBasedStory, 
    createStressBasedStory, 
    createFeatureBasedStory 
} from './storyGenerator.mjs';

// Analyze persona roles from survey responses
export function analyzePersonaRoles(persona) {
    const stories = [];
    
    // Extract role information from commitments question
    const commitmentsAttr = Object.keys(persona.dynamicAttributes).find(attr => 
        attr.includes('forpliktelser') || attr.includes('commitments')
    );
    
    if (commitmentsAttr && persona.dynamicAttributes[commitmentsAttr]) {
        const commitments = persona.dynamicAttributes[commitmentsAttr].distribution;
        
        Object.keys(commitments).forEach(commitment => {
            const count = commitments[commitment];
            if (count > 0) {
                const roleStory = createRoleBasedStory(persona, commitment, count);
                if (roleStory) stories.push(roleStory);
            }
        });
    }
    
    return stories;
}

// Analyze persona behaviors from survey responses
export function analyzePersonaBehaviors(persona) {
    const stories = [];
    
    // Analyze planning attitude and behaviors
    const planningAttitude = getPersonaAttribute(persona, 'planlegge');
    const planningDifficulty = getPersonaAttribute(persona, 'vanskelig');
    const controlLevel = getPersonaAttribute(persona, 'kontroll');
    const toolUsage = getPersonaAttribute(persona, 'verktøy');
    
    // Create behavior-based stories
    if (planningAttitude && planningDifficulty) {
        const behaviorStory = createBehaviorBasedStory(persona, planningAttitude, planningDifficulty, controlLevel);
        if (behaviorStory) stories.push(behaviorStory);
    }
    
    if (toolUsage) {
        const toolStory = createToolBasedStory(persona, toolUsage);
        if (toolStory) stories.push(toolStory);
    }
    
    return stories;
}

// Analyze persona needs from survey responses
export function analyzePersonaNeeds(persona) {
    const stories = [];
    
    // Extract stress factors and desired features
    const stressFactors = getPersonaAttribute(persona, 'stress');
    const desiredFeatures = getPersonaAttribute(persona, 'funksjoner');
    
    if (stressFactors) {
        const stressStory = createStressBasedStory(persona, stressFactors);
        if (stressStory) stories.push(stressStory);
    }
    
    if (desiredFeatures) {
        const featureStory = createFeatureBasedStory(persona, desiredFeatures);
        if (featureStory) stories.push(featureStory);
    }
    
    return stories;
}