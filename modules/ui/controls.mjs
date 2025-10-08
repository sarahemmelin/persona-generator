// UI Controls Module
import { CONFIG } from '../core/config.mjs';
import { getSurveyResponses, setPrioritySettings, showTab } from '../core/app.mjs';
import { clusterSurveyResponses, findOptimalThreshold } from '../clustering/clustering.mjs';

// Initialize all control functionality
export function initializeControls() {
    initializeSimilarityControl();
    initializeControlTabs();
}

// Initialize similarity threshold control
function initializeSimilarityControl() {
    const slider = document.getElementById('similarity-threshold');
    const valueSpan = document.getElementById('similarity-value');

    if (slider && valueSpan) {
        slider.addEventListener('input', function () {
            const percentage = Math.round(this.value * 100);
            valueSpan.textContent = percentage + '%';
        });
    }
}

// Initialize control tab switching
function initializeControlTabs() {
    // Make functions globally available for onclick handlers
    window.switchControlMode = switchControlMode;
    window.regeneratePersonas = regeneratePersonas;
    window.generateTargetPersonas = generateTargetPersonas;
    window.applyPrioritySettings = applyPrioritySettings;
}

// Switch between control modes (threshold, target, priority)
function switchControlMode(mode) {
    // Update tab appearance
    document.querySelectorAll('.control-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelector(`[onclick="switchControlMode('${mode}')"]`).classList.add('active');
    
    // Hide all control panels
    document.getElementById('threshold-control').style.display = 'none';
    document.getElementById('target-control').style.display = 'none';
    document.getElementById('priority-control').style.display = 'none';
    
    // Hide all guides
    document.getElementById('threshold-guide').style.display = 'none';
    document.getElementById('target-guide').style.display = 'none';
    document.getElementById('priority-guide').style.display = 'none';
    
    // Show selected control panel and guide
    if (mode === 'threshold') {
        document.getElementById('threshold-control').style.display = 'block';
        document.getElementById('threshold-guide').style.display = 'block';
    } else if (mode === 'target') {
        document.getElementById('target-control').style.display = 'block';
        document.getElementById('target-guide').style.display = 'block';
    } else if (mode === 'priority') {
        document.getElementById('priority-control').style.display = 'block';
        document.getElementById('priority-guide').style.display = 'block';
    }
}

// Regenerate personas with current threshold
function regeneratePersonas() {
    const responses = getSurveyResponses();
    if (responses.length === 0) {
        alert('No survey data available. Please upload survey data first.');
        return;
    }

    const thresholdSlider = document.getElementById('similarity-threshold');
    const newThreshold = parseFloat(thresholdSlider.value);

    console.log('Regenerating personas with threshold:', newThreshold);
    
    // Import and use persona generation
    import('../personas/personaGenerator.mjs').then(({ createPersonasFromSurvey }) => {
        import('../stories/storyGenerator.mjs').then(({ createUserStories }) => {
            import('./personaDisplay.mjs').then(({ displayPersonas, displayUserStories }) => {
                import('../core/app.mjs').then(({ setGeneratedPersonas, setGeneratedStories }) => {
                    try {
                        const personas = createPersonasFromSurvey(newThreshold);
                        const stories = createUserStories(personas);
                        
                        setGeneratedPersonas(personas);
                        setGeneratedStories(stories);
                        
                        displayPersonas(personas);
                        displayUserStories(stories);
                        
                        const personaCount = personas.length;
                        const responseCount = responses.length;
                        alert(`Generated ${personaCount} persona${personaCount !== 1 ? 's' : ''} from ${responseCount} survey responses using ${Math.round(newThreshold * 100)}% similarity threshold.`);
                    } catch (error) {
                        console.error('Error regenerating personas:', error);
                        alert('Error regenerating personas: ' + error.message);
                    }
                });
            });
        });
    });
}

// Generate target number of personas
function generateTargetPersonas() {
    const responses = getSurveyResponses();
    if (responses.length === 0) {
        alert('No survey data available. Please upload survey data first.');
        return;
    }

    const targetInput = document.getElementById('target-personas');
    const targetCount = parseInt(targetInput.value);

    if (targetCount < 1 || targetCount > 10) {
        alert('Please enter a target between 1 and 10 personas.');
        return;
    }

    console.log('Finding optimal threshold for', targetCount, 'personas');
    
    const optimalThreshold = findOptimalThreshold(responses, targetCount);
    
    if (optimalThreshold === null) {
        // Try to give helpful feedback about what's possible
        const lowThresholdClusters = clusterSurveyResponses(responses, CONFIG.MIN_SIMILARITY_THRESHOLD);
        const highThresholdClusters = clusterSurveyResponses(responses, CONFIG.MAX_SIMILARITY_THRESHOLD);
        
        alert(`Unable to create exactly ${targetCount} personas. With your data, you can create between ${highThresholdClusters.length} and ${lowThresholdClusters.length} personas. Try a number in this range.`);
        return;
    }

    // Update the threshold slider to show the used threshold
    const thresholdSlider = document.getElementById('similarity-threshold');
    const similarityValue = document.getElementById('similarity-value');
    
    thresholdSlider.value = optimalThreshold;
    similarityValue.textContent = Math.round(optimalThreshold * 100) + '%';

    // Generate personas with optimal threshold
    import('../personas/personaGenerator.mjs').then(({ createPersonasFromSurvey }) => {
        import('../stories/storyGenerator.mjs').then(({ createUserStories }) => {
            import('./personaDisplay.mjs').then(({ displayPersonas, displayUserStories }) => {
                import('../core/app.mjs').then(({ setGeneratedPersonas, setGeneratedStories }) => {
                    try {
                        const personas = createPersonasFromSurvey(optimalThreshold);
                        const stories = createUserStories(personas);
                        
                        setGeneratedPersonas(personas);
                        setGeneratedStories(stories);
                        
                        displayPersonas(personas);
                        displayUserStories(stories);
                        
                        const personaCount = personas.length;
                        const responseCount = responses.length;
                        alert(`Successfully generated ${personaCount} personas from ${responseCount} survey responses using ${Math.round(optimalThreshold * 100)}% similarity threshold.`);
                    } catch (error) {
                        console.error('Error generating target personas:', error);
                        alert('Error generating personas: ' + error.message);
                    }
                });
            });
        });
    });
}

// Apply priority settings and regenerate personas
function applyPrioritySettings() {
    const responses = getSurveyResponses();
    if (responses.length === 0) {
        alert('No survey data available. Please upload survey data first.');
        return;
    }
    
    // Get selected priorities
    const secondaryPriority = document.querySelector('input[name="secondary-priority"]:checked')?.value;
    const additionalPriorities = Array.from(document.querySelectorAll('.priority-control input[type="checkbox"]:checked'))
        .map(cb => cb.value)
        .filter(val => val);
    
    console.log('Applied priorities:', { secondary: secondaryPriority, additional: additionalPriorities });
    
    // Store priority settings
    setPrioritySettings({
        secondary: secondaryPriority,
        additional: additionalPriorities
    });
    
    // Regenerate personas with new priorities
    import('../personas/personaGenerator.mjs').then(({ createPersonasFromSurvey }) => {
        import('../stories/storyGenerator.mjs').then(({ createUserStories }) => {
            import('./personaDisplay.mjs').then(({ displayPersonas, displayUserStories }) => {
                import('../core/app.mjs').then(({ setGeneratedPersonas, setGeneratedStories }) => {
                    try {
                        const personas = createPersonasFromSurvey();
                        const stories = createUserStories(personas);
                        
                        setGeneratedPersonas(personas);
                        setGeneratedStories(stories);
                        
                        displayPersonas(personas);
                        displayUserStories(stories);
                        
                        const personaCount = personas.length;
                        const responseCount = responses.length;
                        alert(`Regenerated ${personaCount} personas from ${responseCount} survey responses with custom priorities!`);
                    } catch (error) {
                        console.error('Error applying priority settings:', error);
                        alert('Error regenerating personas: ' + error.message);
                    }
                });
            });
        });
    });
}
