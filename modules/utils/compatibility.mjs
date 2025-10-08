// Compatibility layer for old function references in HTML

// Initialize compatibility functions
export function initializeCompatibility() {
    console.log('Initializing compatibility layer...');
    
    // Placeholder functions for HTML onclick handlers that haven't been migrated yet
    window.reviewExtractions = function() {
        alert('Review & Edit functionality not yet implemented in modular version.');
    };
    
    window.showManualInput = function() {
        alert('Manual input functionality not yet implemented in modular version.');
    };
    
    window.generatePersonasFromManualInput = function() {
        alert('Manual input persona generation not yet implemented in modular version.');
    };
    
    window.toggleSurveyAnalysisEdit = function() {
        alert('Survey analysis editing not yet implemented in modular version.');
    };
    
    window.addSurveyResponse = function() {
        alert('Manual survey response addition not yet implemented in modular version.');
    };
    
    window.generatePersonas = function() {
        // Redirect to the working function
        if (window.generatePersonasFromPDF) {
            window.generatePersonasFromPDF();
        } else {
            alert('Persona generation not available. Please upload survey data first.');
        }
    };
    
    window.savePersonaEdits = function() {
        alert('Persona editing not yet implemented in modular version.');
    };
    
    window.closeEditModal = function() {
        const modal = document.getElementById('edit-persona-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    };
    
    window.exportJSON = function() {
        alert('JSON export not yet implemented in modular version.');
    };
    
    window.exportMarkdown = function() {
        alert('Markdown export not yet implemented in modular version.');
    };
    
    window.printReport = function() {
        alert('Print report not yet implemented in modular version.');
    };
    
    // Refresh persona display with Stats buttons
    window.refreshPersonaDisplay = function() {
        console.log('Refreshing persona display...');
        const personas = window.getGeneratedPersonas ? window.getGeneratedPersonas() : [];
        
        if (personas.length > 0) {
            console.log('Found', personas.length, 'personas. Refreshing display with Stats buttons...');
            
            if (window.displayPersonas) {
                window.displayPersonas(personas);
                console.log('✅ Personas refreshed! Stats buttons should now be visible.');
                alert('Personas refreshed with Stats buttons!');
            } else {
                console.error('displayPersonas function not available');
                alert('Error: Display function not available. Please refresh the page.');
            }
        } else {
            console.log('No personas found to refresh');
            alert('No personas found. Please generate personas first.');
        }
    };
    
    console.log('Compatibility layer initialized');
}