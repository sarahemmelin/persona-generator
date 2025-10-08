// NEW Persona Display Module - Stats Button Working
console.log('Loading NEW personaDisplay module - FRESH VERSION');

// Import from app.mjs
import { getSurveyResponses, getGeneratedPersonas, setGeneratedPersonas, setGeneratedStories, showTab } from '../core/app.mjs';
import { createPersonasFromSurvey } from '../personas/personaGenerator.mjs';
import { createUserStories } from '../stories/storyGenerator.mjs';

// Initialize persona display functionality
export function initializePersonaDisplay() {
    console.log('Initializing NEW persona display...');
    
    // Make functions globally available AFTER module loads
    setTimeout(() => {
        window.getGeneratedPersonas = getGeneratedPersonas;
        window.displayPersonas = displayPersonas;
        window.displayUserStories = displayUserStories;
        window.generatePersonasFromPDF = generatePersonasFromPDF;
        console.log('Global functions assigned successfully');
    }, 100);
    
    console.log('NEW persona display initialized');
}

// Generate personas from uploaded data
function generatePersonasFromPDF() {
    console.log('generatePersonasFromPDF called');
    const surveyResponses = getSurveyResponses();
    if (!surveyResponses || surveyResponses.length === 0) {
        alert('No survey data found. Please upload a file first.');
        return;
    }

    console.log('Generating personas from', surveyResponses.length, 'survey responses');

    try {
        // Generate personas
        const personas = createPersonasFromSurvey();
        setGeneratedPersonas(personas);

        // Generate user stories
        const stories = createUserStories(personas);
        setGeneratedStories(stories);

        // Display results
        displayPersonas(personas);
        displayUserStories(stories);

        // Switch to personas tab
        showTab('personas');

        alert(`Generated ${personas.length} personas from ${surveyResponses.length} survey responses!`);
    } catch (error) {
        console.error('Error generating personas:', error);
        alert('Error generating personas: ' + error.message);
    }
}

// Complete display function with all persona information
export function displayPersonas(personas) {
    console.log('Displaying personas:', personas);
    const container = document.getElementById('personas-container');
    if (!container) return;
    
    if (!personas || personas.length === 0) {
        container.innerHTML = '<p class="placeholder">No personas generated yet.</p>';
        return;
    }
    
    let html = '';
    personas.forEach((persona, index) => {
        html += `
            <div class="persona-card" data-persona-index="${index}">
                <div class="persona-front">
                    <div class="persona-image" onclick="alert('Image editing not implemented')">
                        ${persona.image && persona.image.startsWith('data:') ?
                            `<img src="${persona.image}" alt="${persona.name}">` :
                            `<span class="persona-image-placeholder">${persona.image || '👤'}</span>`
                        }
                    </div>
                    <div class="persona-title-section">
                        <h3 class="editable-text" onclick="editText(this, ${index}, 'name')">${persona.name}</h3>
                        <p class="persona-age-range editable-text" onclick="editText(this, ${index}, 'ageRange')">${persona.ageRange} years old</p>
                    </div>
                    <div class="persona-actions">
                        <button onclick="flipPersonaCard(${index})" class="btn-secondary flip-btn">View Data</button>
                        <button onclick="showPersonaStats(${index})" class="btn-secondary">📊 Stats</button>
                        <button onclick="alert('Edit not implemented')" class="btn-secondary">✏️ Edit</button>
                        <button onclick="alert('Export not implemented')" class="btn-secondary">💾 Export</button>
                    </div>
                    <div class="persona-content">
                        <div class="persona-section">
                            <h4>Background</h4>
                            <p class="editable-text" onclick="editText(this, ${index}, 'background')">${persona.background}</p>
                        </div>
                        <div class="persona-section">
                            <h4>Quote</h4>
                            <p class="persona-quote editable-text" onclick="editText(this, ${index}, 'quote')">"${persona.quote}"</p>
                        </div>
                        <div class="persona-section">
                            <h4>Goals <button onclick="addListItem(${index}, 'goals')" class="btn-small">+ Add</button></h4>
                            <ul class="persona-list editable-list" data-field="goals">
                                ${persona.goals ? persona.goals.map((goal, goalIndex) => `
                                    <li class="editable-list-item" onclick="editListItem(this, ${index}, 'goals', ${goalIndex})">
                                        ${goal}
                                        <button onclick="removeListItem(event, ${index}, 'goals', ${goalIndex})" class="remove-btn">×</button>
                                    </li>
                                `).join('') : '<li class="placeholder-item">Click + Add to add goals</li>'}
                            </ul>
                        </div>
                        <div class="persona-section">
                            <h4>Frustrations <button onclick="addListItem(${index}, 'frustrations')" class="btn-small">+ Add</button></h4>
                            <ul class="persona-list editable-list" data-field="frustrations">
                                ${persona.frustrations ? persona.frustrations.map((frustration, frustIndex) => `
                                    <li class="editable-list-item" onclick="editListItem(this, ${index}, 'frustrations', ${frustIndex})">
                                        ${frustration}
                                        <button onclick="removeListItem(event, ${index}, 'frustrations', ${frustIndex})" class="remove-btn">×</button>
                                    </li>
                                `).join('') : '<li class="placeholder-item">Click + Add to add frustrations</li>'}
                            </ul>
                        </div>
                        <div class="persona-section">
                            <h4>Key Needs <button onclick="addListItem(${index}, 'keyNeeds')" class="btn-small">+ Add</button></h4>
                            <ul class="persona-list editable-list" data-field="keyNeeds">
                                ${persona.keyNeeds ? persona.keyNeeds.map((need, needIndex) => `
                                    <li class="editable-list-item" onclick="editListItem(this, ${index}, 'keyNeeds', ${needIndex})">
                                        ${need}
                                        <button onclick="removeListItem(event, ${index}, 'keyNeeds', ${needIndex})" class="remove-btn">×</button>
                                    </li>
                                `).join('') : '<li class="placeholder-item">Click + Add to add key needs</li>'}
                            </ul>
                        </div>
                        <div class="persona-stats">
                            <span class="stat">Represents ${persona.prevalence}% of users</span>
                            <span class="stat">Based on ${persona.clusterSize} responses</span>
                        </div>
                    </div>
                </div>
                <div class="persona-back">
                    <div class="persona-back-header">
                        <h3>${persona.name} - Survey Data</h3>
                        <button onclick="flipPersonaCard(${index})" class="btn-secondary">← Back</button>
                    </div>
                    <div class="persona-data">
                        <pre>${JSON.stringify(persona, null, 2)}</pre>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Add the flipPersonaCard function
window.flipPersonaCard = function(index) {
    const card = document.querySelector(`[data-persona-index="${index}"]`);
    if (card) {
        card.classList.toggle('flipped');
    }
};

// Text editing functionality
window.editText = function(element, personaIndex, field) {
    const personas = getGeneratedPersonas();
    const persona = personas[personaIndex];
    
    if (!persona) return;
    
    const currentValue = field === 'ageRange' ? persona[field] : 
                        field === 'quote' ? persona[field] : 
                        persona[field];
    
    // Create input element
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentValue;
    input.style.cssText = `
        width: 100%;
        padding: 4px;
        border: 2px solid #007bff;
        border-radius: 4px;
        font-size: inherit;
        font-family: inherit;
    `;
    
    // Replace element content with input
    const originalContent = element.innerHTML;
    element.innerHTML = '';
    element.appendChild(input);
    input.focus();
    input.select();
    
    // Save on Enter or blur
    const saveEdit = () => {
        const newValue = input.value.trim();
        if (newValue && newValue !== currentValue) {
            // Update persona data
            persona[field] = newValue;
            
            // Update display
            if (field === 'ageRange') {
                element.innerHTML = `${newValue} years old`;
            } else if (field === 'quote') {
                element.innerHTML = `"${newValue}"`;
            } else {
                element.innerHTML = newValue;
            }
            
            // Update stored personas
            personas[personaIndex] = persona;
            window.setGeneratedPersonas(personas);
            
            console.log(`Updated ${field} for ${persona.name}: ${newValue}`);
        } else {
            // Restore original content
            element.innerHTML = originalContent;
        }
    };
    
    // Cancel on Escape
    const cancelEdit = () => {
        element.innerHTML = originalContent;
    };
    
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    });
    
    input.addEventListener('blur', saveEdit);
};

// List item editing functionality
window.editListItem = function(element, personaIndex, field, itemIndex) {
    const personas = getGeneratedPersonas();
    const persona = personas[personaIndex];
    
    if (!persona || !persona[field] || !persona[field][itemIndex]) return;
    
    const currentValue = persona[field][itemIndex];
    
    // Create input element
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentValue;
    input.style.cssText = `
        width: calc(100% - 30px);
        padding: 4px;
        border: 2px solid #007bff;
        border-radius: 4px;
        font-size: inherit;
        font-family: inherit;
        margin-right: 5px;
    `;
    
    // Store original content
    const removeBtn = element.querySelector('.remove-btn');
    const originalText = element.textContent.replace('×', '').trim();
    
    // Replace content
    element.innerHTML = '';
    element.appendChild(input);
    element.appendChild(removeBtn);
    input.focus();
    input.select();
    
    // Save function
    const saveEdit = () => {
        const newValue = input.value.trim();
        if (newValue && newValue !== currentValue) {
            // Update persona data
            persona[field][itemIndex] = newValue;
            
            // Update display
            element.innerHTML = `${newValue} <button onclick="removeListItem(event, ${personaIndex}, '${field}', ${itemIndex})" class="remove-btn">×</button>`;
            
            // Update stored personas
            personas[personaIndex] = persona;
            window.setGeneratedPersonas(personas);
            
            console.log(`Updated ${field}[${itemIndex}] for ${persona.name}: ${newValue}`);
        } else {
            // Restore original
            element.innerHTML = `${originalText} <button onclick="removeListItem(event, ${personaIndex}, '${field}', ${itemIndex})" class="remove-btn">×</button>`;
        }
    };
    
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            element.innerHTML = `${originalText} <button onclick="removeListItem(event, ${personaIndex}, '${field}', ${itemIndex})" class="remove-btn">×</button>`;
        }
    });
    
    input.addEventListener('blur', saveEdit);
};

// Add new list item
window.addListItem = function(personaIndex, field) {
    const newItem = prompt(`Add new ${field.slice(0, -1)}:`);
    if (!newItem || !newItem.trim()) return;
    
    const personas = getGeneratedPersonas();
    const persona = personas[personaIndex];
    
    if (!persona) return;
    
    // Initialize array if it doesn't exist
    if (!persona[field]) {
        persona[field] = [];
    }
    
    // Add new item
    persona[field].push(newItem.trim());
    
    // Update stored personas
    personas[personaIndex] = persona;
    window.setGeneratedPersonas(personas);
    
    // Refresh display
    displayPersonas(personas);
    
    console.log(`Added ${field} item for ${persona.name}: ${newItem}`);
};

// Remove list item
window.removeListItem = function(event, personaIndex, field, itemIndex) {
    event.stopPropagation();
    
    if (!confirm('Remove this item?')) return;
    
    const personas = getGeneratedPersonas();
    const persona = personas[personaIndex];
    
    if (!persona || !persona[field]) return;
    
    // Remove item
    persona[field].splice(itemIndex, 1);
    
    // Update stored personas
    personas[personaIndex] = persona;
    window.setGeneratedPersonas(personas);
    
    // Refresh display
    displayPersonas(personas);
    
    console.log(`Removed ${field}[${itemIndex}] from ${persona.name}`);
};

// Make setGeneratedPersonas available globally
window.setGeneratedPersonas = setGeneratedPersonas;

// Display user stories in the UI grouped by persona
export function displayUserStories(stories) {
    console.log('Displaying user stories:', stories);
    const container = document.getElementById('stories-container');
    if (!container) return;
    
    if (!stories || stories.length === 0) {
        container.innerHTML = '<p class="placeholder">No user stories generated yet. Generate personas first to see user stories here.</p>';
        return;
    }
    
    // Group stories by persona
    const storiesByPersona = {};
    stories.forEach(story => {
        if (!storiesByPersona[story.persona]) {
            storiesByPersona[story.persona] = [];
        }
        storiesByPersona[story.persona].push(story);
    });
    
    let html = `
        <div class="stories-header">
            <h2>User Stories</h2>
            <div class="stories-summary">
                <p><strong>Total Stories:</strong> ${stories.length}</p>
                <p><strong>Personas:</strong> ${Object.keys(storiesByPersona).length}</p>
                <p>Stories are grouped by persona and prioritized by importance.</p>
            </div>
        </div>
    `;
    
    // Display stories grouped by persona
    Object.keys(storiesByPersona).forEach(personaName => {
        const personaStories = storiesByPersona[personaName];
        
        html += `
            <div class="persona-stories-section">
                <div class="persona-stories-header">
                    <h3 class="persona-stories-title">👤 ${personaName}</h3>
                    <span class="story-count">${personaStories.length} stories</span>
                </div>
                <div class="stories-grid">
                    ${personaStories.map((story, index) => createStoryCard(story, index)).join('')}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Create HTML for a single story card
function createStoryCard(story, index) {
    const priorityClass = story.priority ? story.priority.toLowerCase() : 'medium';
    const priorityIcon = getPriorityIcon(story.priority);
    
    return `
        <div class="story-card priority-${priorityClass}">
            <div class="story-header">
                <h4>${story.title}</h4>
                <div class="story-meta">
                    <span class="story-priority ${priorityClass}">
                        ${priorityIcon} ${story.priority || 'Medium'}
                    </span>
                </div>
            </div>
            <div class="story-content">
                <div class="story-text">
                    <p><strong>As a</strong> ${story.asA}</p>
                    <p><strong>I want</strong> ${story.iWant}</p>
                    <p><strong>So that</strong> ${story.soThat}</p>
                </div>
                ${story.acceptanceCriteria && story.acceptanceCriteria.length > 0 ? `
                    <div class="story-criteria">
                        <h5>Acceptance Criteria:</h5>
                        <ul>
                            ${story.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
            <div class="story-footer">
                ${story.dataSource ? `<small class="data-source">Source: ${story.dataSource}</small>` : ''}
                <div class="story-actions">
                    <button onclick="alert('Story editing not implemented')" class="btn-small">✏️ Edit</button>
                    <button onclick="alert('Story export not implemented')" class="btn-small">💾 Export</button>
                </div>
            </div>
        </div>
    `;
}

// Get priority icon
function getPriorityIcon(priority) {
    switch(priority?.toLowerCase()) {
        case 'high': return '🔴';
        case 'medium': return '🟡';
        case 'low': return '🟢';
        default: return '🟡';
    }
}

// Stats function - defined after a delay to ensure getGeneratedPersonas is available
setTimeout(() => {
    window.showPersonaStats = function(index) {
        console.log('Showing detailed stats for persona', index);
        
        // Use the imported function directly
        const personas = getGeneratedPersonas();
        const persona = personas[index];
        
        if (!persona) {
            alert('Persona data not found');
            return;
        }
        
        // Create detailed stats modal
        createStatsModal(persona, index);
    };
    console.log('showPersonaStats function defined');
}, 200);

// Create detailed statistics modal
function createStatsModal(persona, index) {
    const totalSurveyResponses = getSurveyResponses().length;
    
    let statsHTML = `
        <div class="stats-modal-overlay">
            <div class="stats-modal-content">
                <div class="stats-modal-header">
                    <h2>📊 ${persona.name} - Detailed Statistics</h2>
                    <button onclick="this.closest('.stats-modal-overlay').remove()" class="close-btn">✕</button>
                </div>
                
                <div class="stats-overview">
                    <div class="stat-card">
                        <h3>Representation</h3>
                        <div class="stat-number">${persona.clusterSize}</div>
                        <div class="stat-label">out of ${totalSurveyResponses} total respondents</div>
                        <div class="stat-percentage">${persona.prevalence}%</div>
                    </div>
                </div>
                
                <div class="stats-sections">
                    <div class="stats-section">
                        <h3>Survey Question Breakdown</h3>
                        <div class="questions-list">
    `;
    
    // Add survey questions if available
    if (persona.surveyQuestions && persona.dynamicAttributes) {
        persona.surveyQuestions.forEach(questionData => {
            const attribute = persona.dynamicAttributes[questionData.attribute];
            if (!attribute) return;
            
            const confidence = Math.round((Math.max(...Object.values(attribute.distribution)) / attribute.sampleSize) * 100);
            const mostCommonCount = Math.max(...Object.values(attribute.distribution));
            
            statsHTML += `
                <div class="question-stat">
                    <div class="question-header">
                        <h4>${questionData.question}</h4>
                        <span class="confidence-badge">${confidence}% consensus</span>
                    </div>
                    <div class="question-details">
                        <div class="most-common-answer">
                            <strong>Most common answer:</strong> ${formatAnswerForDisplay(questionData.mostCommonAnswer)}
                            <span class="answer-count">(${mostCommonCount}/${attribute.sampleSize} respondents)</span>
                        </div>
                        <div class="answer-distribution">
                            <h5>All responses:</h5>
                            ${createDistributionBars(attribute.distribution, attribute.sampleSize)}
                        </div>
                    </div>
                </div>
            `;
        });
    } else {
        statsHTML += '<p>Detailed question breakdown not available for this persona.</p>';
    }
    
    statsHTML += `
                        </div>
                    </div>
                    
                    <div class="stats-section">
                        <h3>Individual Respondents (${persona.clusterSize})</h3>
                        <div class="respondents-list">
    `;
    
    // Add individual respondents
    if (persona.responses && persona.responses.length > 0) {
        persona.responses.forEach((respondentName, idx) => {
            statsHTML += `
                <div class="respondent-item">
                    <span class="respondent-name">${respondentName}</span>
                    <span class="respondent-number">#${idx + 1}</span>
                </div>
            `;
        });
    } else {
        statsHTML += '<p>Individual respondent data not available.</p>';
    }
    
    statsHTML += `
                        </div>
                    </div>
                    
                    <div class="stats-section">
                        <h3>Persona Characteristics</h3>
                        <div class="characteristics-grid">
                            <div class="characteristic">
                                <strong>Age Range:</strong> ${persona.ageRange} years old
                            </div>
                            <div class="characteristic">
                                <strong>Background:</strong> ${persona.background}
                            </div>
                            <div class="characteristic">
                                <strong>Quote:</strong> "${persona.quote}"
                            </div>
                        </div>
                        
                        <div class="goals-frustrations">
                            <div class="goals-section">
                                <h4>Goals (${persona.goals.length})</h4>
                                <ul>
                                    ${persona.goals.map(goal => `<li>${goal}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="frustrations-section">
                                <h4>Frustrations (${persona.frustrations.length})</h4>
                                <ul>
                                    ${persona.frustrations.map(frustration => `<li>${frustration}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="needs-section">
                                <h4>Key Needs (${persona.keyNeeds.length})</h4>
                                <ul>
                                    ${persona.keyNeeds.map(need => `<li>${need}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.innerHTML = statsHTML;
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        padding: 20px;
        box-sizing: border-box;
    `;
    
    // Style the modal content
    const modalContent = modal.querySelector('.stats-modal-content');
    modalContent.style.cssText = `
        background: white;
        border-radius: 12px;
        padding: 0;
        width: 90%;
        max-width: 800px;
        height: 80vh;
        max-height: 600px;
        overflow-y: auto;
        overflow-x: hidden;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        position: relative;
        display: flex;
        flex-direction: column;
    `;
    
    // Style the header
    const header = modal.querySelector('.stats-modal-header');
    header.style.cssText = `
        background: #f8f9fa;
        padding: 20px;
        border-bottom: 1px solid #dee2e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-radius: 12px 12px 0 0;
    `;
    
    // Style the close button
    const closeBtn = modal.querySelector('.close-btn');
    closeBtn.style.cssText = `
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    // Add content styling
    const sections = modal.querySelector('.stats-sections');
    sections.style.cssText = `
        padding: 20px;
        flex: 1;
        overflow-y: auto;
    `;
    
    // Style individual sections for better readability
    const statSections = modal.querySelectorAll('.stats-section');
    statSections.forEach(section => {
        section.style.cssText = `
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #e9ecef;
        `;
    });
    
    // Style the overview section
    const overview = modal.querySelector('.stats-overview');
    if (overview) {
        overview.style.cssText = `
            padding: 20px;
            background: #f8f9fa;
            border-bottom: 1px solid #dee2e6;
        `;
    }
    
    // Style stat cards
    const statCards = modal.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.style.cssText = `
            text-align: center;
            padding: 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        `;
    });
    
    document.body.appendChild(modal);
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Helper functions for stats display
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

function createDistributionBars(distribution, total) {
    return Object.entries(distribution)
        .sort(([,a], [,b]) => b - a)
        .map(([answer, count]) => {
            const percentage = Math.round((count / total) * 100);
            return `
                <div class="distribution-bar" style="margin: 5px 0;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                        <span>${formatAnswerForDisplay(answer)}</span>
                        <span>${count} (${percentage}%)</span>
                    </div>
                    <div style="background: #e9ecef; border-radius: 4px; height: 8px;">
                        <div style="background: #007bff; height: 100%; border-radius: 4px; width: ${percentage}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
}

console.log('NEW personaDisplay module loaded completely');