// Main Application Module
import { initializeFileProcessing } from '../data/fileProcessing.mjs';
import { initializeControls } from '../ui/controls.mjs';
import { initializePersonaDisplay } from '../ui/personaDisplay.mjs';
import { initializeExport } from '../ui/export.mjs';

// Global state
export let surveyResponses = [];
export let generatedPersonas = [];
export let generatedStories = [];
export let prioritySettings = { secondary: 'planlegge', additional: [] };

// State setters
export function setSurveyResponses(responses) {
    surveyResponses = responses;
}

export function setGeneratedPersonas(personas) {
    generatedPersonas = personas;
}

export function setGeneratedStories(stories) {
    generatedStories = stories;
}

export function setPrioritySettings(settings) {
    prioritySettings = settings;
}

// State getters
export function getSurveyResponses() {
    return surveyResponses;
}

export function getGeneratedPersonas() {
    return generatedPersonas;
}

export function getGeneratedStories() {
    return generatedStories;
}

export function getPrioritySettings() {
    return prioritySettings;
}

// Initialize application
export function initializeApp() {
    console.log('Initializing Persona Generator App...');
    
    try {
        // Initialize compatibility layer first
        console.log('Initializing compatibility layer...');
        import('../utils/compatibility.mjs').then(({ initializeCompatibility }) => {
            initializeCompatibility();
        });
        
        // Initialize core functionality
        console.log('Initializing range sliders...');
        initializeRangeSliders();
        
        console.log('Initializing file processing...');
        initializeFileProcessing();
        
        console.log('Initializing controls...');
        initializeControls();
        
        console.log('Initializing persona display...');
        initializePersonaDisplay();
        
        console.log('Initializing export...');
        initializeExport();
        
        console.log('Initializing tab navigation...');
        initializeTabNavigation();
        
        // Load sample data if needed
        // loadSampleData();
        
        console.log('App initialization complete');
        
        // Test if file input exists
        const fileInput = document.getElementById('pdf-input');
        console.log('File input element found:', !!fileInput);
        if (fileInput) {
            console.log('File input accept attribute:', fileInput.accept);
        }
        
    } catch (error) {
        console.error('Error during app initialization:', error);
    }
}

// Initialize range sliders
function initializeRangeSliders() {
    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        const valueSpan = document.getElementById(slider.id + '-value');
        if (valueSpan) {
            slider.addEventListener('input', function() {
                valueSpan.textContent = this.value;
            });
        }
    });
}

// Initialize tab navigation
function initializeTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.textContent.toLowerCase().replace(/\s+/g, '');
            showTab(getTabId(targetTab));
        });
    });
}

// Map button text to tab IDs
function getTabId(buttonText) {
    const mapping = {
        'uploadpdf': 'upload',
        'manualinput': 'survey',
        'personas': 'personas',
        'userstories': 'stories',
        'export': 'export'
    };
    return mapping[buttonText] || buttonText;
}

// Show specific tab
export function showTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show target tab
    const targetTab = document.getElementById(tabId);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Activate corresponding button
    const buttonMapping = {
        'upload': 0,
        'survey': 1,
        'personas': 2,
        'stories': 3,
        'export': 4
    };
    
    const buttonIndex = buttonMapping[tabId];
    if (buttonIndex !== undefined) {
        const buttons = document.querySelectorAll('.tab-button');
        if (buttons[buttonIndex]) {
            buttons[buttonIndex].classList.add('active');
        }
    }
}

// Initialize app when DOM is loaded
console.log('App module loaded, document ready state:', document.readyState);

if (document.readyState === 'loading') {
    console.log('Waiting for DOM to load...');
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM loaded, initializing app...');
        initializeApp();
    });
} else {
    console.log('DOM already loaded, initializing app immediately...');
    initializeApp();
}