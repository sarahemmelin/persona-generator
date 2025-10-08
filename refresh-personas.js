// Quick script to refresh existing personas with Stats buttons
// Run this in browser console

console.log('Refreshing personas to add Stats buttons...');

// Get current personas
const personas = window.getGeneratedPersonas ? window.getGeneratedPersonas() : [];

if (personas.length > 0) {
    console.log('Found', personas.length, 'personas. Refreshing display...');
    
    // Re-display personas with updated template
    if (window.displayPersonas) {
        window.displayPersonas(personas);
        console.log('Personas refreshed! Stats buttons should now be visible.');
    } else {
        console.log('displayPersonas function not found');
    }
} else {
    console.log('No personas found to refresh');
}