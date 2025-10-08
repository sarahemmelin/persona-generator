// User Story Generation Module
import { analyzePersonaRoles, analyzePersonaBehaviors, analyzePersonaNeeds } from './storyAnalysis.mjs';

// Create user stories for all personas
export function createUserStories(personas) {
    const stories = [];

    personas.forEach(persona => {
        stories.push(...createStoriesForPersona(persona));
    });

    return stories;
}

// Create user stories for a single persona
function createStoriesForPersona(persona) {
    const stories = [];

    // Analyze persona's survey data to create tailored user stories
    const roleAnalysis = analyzePersonaRoles(persona);
    const behaviorAnalysis = analyzePersonaBehaviors(persona);
    const needsAnalysis = analyzePersonaNeeds(persona);

    // Generate role-based stories
    roleAnalysis.forEach((roleStory) => {
        if (roleStory) stories.push(roleStory);
    });

    // Generate behavior-based stories
    behaviorAnalysis.forEach((behaviorStory) => {
        if (behaviorStory) stories.push(behaviorStory);
    });

    // Generate need-based stories
    needsAnalysis.forEach((needStory) => {
        if (needStory) stories.push(needStory);
    });

    return stories;
}

// Helper function to get persona attribute by keyword
export function getPersonaAttribute(persona, keyword) {
    const attrKey = Object.keys(persona.dynamicAttributes).find(attr => 
        attr.toLowerCase().includes(keyword.toLowerCase())
    );
    return attrKey ? persona.dynamicAttributes[attrKey] : null;
}

// Create role-based user story
export function createRoleBasedStory(persona, commitment, count) {
    let role = "student";
    let behavior = "";
    let benefit = "";
    
    // Analyze commitment to determine role and needs
    const commitmentLower = commitment.toLowerCase();
    
    if (commitmentLower.includes('jobb') || commitmentLower.includes('job')) {
        role = "working student";
        behavior = "coordinate my work schedule with my study schedule";
        benefit = "I can avoid conflicts and manage both responsibilities effectively";
    } else if (commitmentLower.includes('familie') || commitmentLower.includes('family')) {
        role = "student with family responsibilities";
        behavior = "balance family time with study time";
        benefit = "I can fulfill both my academic and family obligations";
    } else if (commitmentLower.includes('frivillig') || commitmentLower.includes('volunteer')) {
        role = "student volunteer";
        behavior = "manage my volunteer commitments alongside my studies";
        benefit = "I can contribute to causes I care about without compromising my education";
    } else if (commitmentLower.includes('ingen') || commitmentLower.includes('no')) {
        role = "full-time student";
        behavior = "focus entirely on my academic work and personal development";
        benefit = "I can maximize my learning and academic performance";
    } else {
        // Handle complex commitments
        role = "student with multiple commitments";
        behavior = "juggle multiple responsibilities and maintain work-life balance";
        benefit = "I can succeed in all areas of my life without burning out";
    }
    
    return {
        id: Date.now() + Math.random(),
        persona: persona.name,
        title: `Role Management: ${commitment}`,
        asA: role,
        iWant: behavior,
        soThat: benefit,
        acceptanceCriteria: [
            "Can input and track multiple types of commitments",
            "Provides scheduling suggestions that respect all commitments",
            "Alerts when commitments conflict",
            "Shows balanced view of all responsibilities"
        ],
        priority: "High",
        dataSource: "Commitments Analysis"
    };
}

// Create behavior-based user story
export function createBehaviorBasedStory(persona, planningAttitude, planningDifficulty, controlLevel) {
    const attitude = planningAttitude.mostCommon;
    const difficulty = planningDifficulty.mostCommon;
    const control = controlLevel ? controlLevel.mostCommon : null;
    
    let role = "student";
    let behavior = "";
    let benefit = "";
    
    // Analyze planning patterns (using numeric values 1-4)
    const attitudeNum = parseInt(attitude);
    const difficultyNum = parseInt(difficulty);
    const controlNum = control ? parseInt(control) : null;
    
    if (attitudeNum >= 3 && difficultyNum <= 2) {
        role = "student who likes planning but finds it difficult";
        behavior = "get guided support for creating effective plans";
        benefit = "I can enjoy planning without getting overwhelmed by the complexity";
    } else if (attitudeNum <= 2 && controlNum && controlNum <= 2) {
        role = "student who struggles with planning and control";
        behavior = "have simple, automated planning assistance";
        benefit = "I can stay organized without having to actively plan everything myself";
    } else if (attitudeNum >= 3 && controlNum && controlNum >= 3) {
        role = "organized student";
        behavior = "have advanced planning tools that match my systematic approach";
        benefit = "I can optimize my already good planning habits";
    }
    
    if (behavior) {
        return {
            id: Date.now() + Math.random(),
            persona: persona.name,
            title: `Planning Behavior: ${attitude} + ${difficulty}`,
            asA: role,
            iWant: behavior,
            soThat: benefit,
            acceptanceCriteria: [
                "Matches user's planning style and preferences",
                "Provides appropriate level of guidance",
                "Adapts to user's skill level",
                "Improves planning effectiveness over time"
            ],
            priority: "Medium",
            dataSource: "Planning Behavior Analysis"
        };
    }
    
    return null;
}

// Create tool-based user story
export function createToolBasedStory(persona, toolUsage) {
    const preferredTool = toolUsage.mostCommon;
    
    let role = "student";
    let behavior = "";
    let benefit = "";
    
    if (preferredTool.includes('Kalender') || preferredTool.includes('Calendar')) {
        role = "calendar-using student";
        behavior = "integrate planning features with my existing calendar workflow";
        benefit = "I can enhance my current system without changing my habits";
    } else if (preferredTool.includes('Notater') || preferredTool.includes('Notes')) {
        role = "note-taking student";
        behavior = "convert my notes and lists into actionable plans";
        benefit = "I can build on my natural note-taking habits";
    } else if (preferredTool.includes('ikke') || preferredTool.includes('not')) {
        role = "student who doesn't use planning tools";
        behavior = "start with the simplest possible planning system";
        benefit = "I can begin organizing my life without overwhelming complexity";
    }
    
    if (behavior) {
        return {
            id: Date.now() + Math.random(),
            persona: persona.name,
            title: `Tool Integration: ${preferredTool}`,
            asA: role,
            iWant: behavior,
            soThat: benefit,
            acceptanceCriteria: [
                `Integrates with ${preferredTool}`,
                "Respects existing workflow patterns",
                "Minimal learning curve",
                "Enhances rather than replaces current tools"
            ],
            priority: "High",
            dataSource: "Tool Usage Analysis"
        };
    }
    
    return null;
}

// Create stress-based user story
export function createStressBasedStory(persona, stressFactors) {
    const mainStressor = stressFactors.mostCommon;
    
    let role = "student";
    let behavior = "";
    let benefit = "";
    
    if (mainStressor.includes('glemmer') || mainStressor.includes('forget')) {
        role = "student who forgets important things";
        behavior = "have reliable reminders and memory aids";
        benefit = "I can trust that I won't miss important deadlines or commitments";
    } else if (mainStressor.includes('husarbeid') || mainStressor.includes('home')) {
        role = "student managing household responsibilities";
        behavior = "coordinate household tasks with my academic schedule";
        benefit = "I can maintain my living space without sacrificing study time";
    } else if (mainStressor.includes('skole') || mainStressor.includes('school')) {
        role = "academically-focused student";
        behavior = "better manage academic deadlines and workload";
        benefit = "I can reduce academic stress and improve my performance";
    }
    
    if (behavior) {
        return {
            id: Date.now() + Math.random(),
            persona: persona.name,
            title: `Stress Relief: ${mainStressor}`,
            asA: role,
            iWant: behavior,
            soThat: benefit,
            acceptanceCriteria: [
                `Directly addresses ${mainStressor}`,
                "Provides proactive solutions",
                "Reduces cognitive load",
                "Measurably decreases stress levels"
            ],
            priority: "High",
            dataSource: "Stress Factor Analysis"
        };
    }
    
    return null;
}

// Create feature-based user story
export function createFeatureBasedStory(persona, desiredFeatures) {
    const topFeature = desiredFeatures.mostCommon;
    
    let role = "student";
    let behavior = "";
    let benefit = "";
    
    if (topFeature.includes('prioritere') || topFeature.includes('priority')) {
        role = "student who needs help with prioritization";
        behavior = "easily prioritize my tasks and commitments";
        benefit = "I can focus on what matters most and make better decisions about my time";
    } else if (topFeature.includes('oversikt') || topFeature.includes('overview')) {
        role = "student seeking comprehensive planning";
        behavior = "see both my short-term and long-term goals in one place";
        benefit = "I can make decisions that align with my bigger picture while handling daily tasks";
    } else if (topFeature.includes('forslag') || topFeature.includes('suggestions')) {
        role = "student who wants personalized guidance";
        behavior = "receive intelligent suggestions based on my patterns and behavior";
        benefit = "I can improve my planning skills and make better choices over time";
    }
    
    if (behavior) {
        return {
            id: Date.now() + Math.random(),
            persona: persona.name,
            title: `Feature Request: ${topFeature}`,
            asA: role,
            iWant: behavior,
            soThat: benefit,
            acceptanceCriteria: [
                `Implements ${topFeature} functionality`,
                "Intuitive and easy to use",
                "Provides clear value",
                "Integrates well with other features"
            ],
            priority: "Medium",
            dataSource: "Feature Request Analysis"
        };
    }
    
    return null;
}