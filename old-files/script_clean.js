// Global variables
let surveyResponses = [];
let generatedPersonas = [];
let generatedStories = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    initializeControls();
    initializePDFUpload();
    loadSampleData();
});

// Initialize all controls
function initializeControls() {
    // Range sliders
    const ranges = ['planning-attitude', 'planning-difficulty', 'follow-through', 'week-control'];
    ranges.forEach(id => {
        const slider = document.getElementById(id);
        const valueSpan = document.getElementById(id + '-value');
        if (slider && valueSpan) {
            slider.addEventListener('input', function () {
                valueSpan.textContent = this.value;
            });
        }
    });

    // Similarity threshold control
    const thresholdSlider = document.getElementById('similarity-threshold');
    const thresholdValue = document.getElementById('similarity-value');
    if (thresholdSlider && thresholdValue) {
        thresholdSlider.addEventListener('input', function() {
            thresholdValue.textContent = Math.round(this.value * 100) + '%';
        });
    }

    // Image upload
    const imageInput = document.getElementById('respondent-image');
    const imagePreview = document.getElementById('image-preview');
    if (imageInput && imagePreview) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Profile">`;
                    imagePreview.dataset.imageData = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
        imagePreview.addEventListener('click', () => imageInput.click());
    }
}

// Tab functionality
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-button').forEach(button => button.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// PDF Upload and Processing
function initializePDFUpload() {
    const uploadArea = document.getElementById('upload-area');
    const pdfInput = document.getElementById('pdf-input');
    
    if (!uploadArea || !pdfInput) return;

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'application/pdf') {
            processPDF(files[0]);
        }
    });

    pdfInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) processPDF(e.target.files[0]);
    });
    uploadArea.addEventListener('click', () => pdfInput.click());
}

async function processPDF(file) {
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('pdf-processing').style.display = 'block';
    
    try {
        if (!window.pdfjsLib) await loadPDFJS();
        
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        
        let extractedText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            updateProgress((i / pdf.numPages) * 100, `Processing page ${i}/${pdf.numPages}...`);
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            extractedText += textContent.items.map(item => item.str).join(' ') + '\n';
        }
        
        const surveyData = parseSurveyText(extractedText);
        showExtractionResults(surveyData, extractedText);
        
    } catch (error) {
        console.error('PDF processing error:', error);
        alert('Error processing PDF. Please try manual input.');
        resetUpload();
    }
}

function loadPDFJS() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        script.onload = () => {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve();
        };
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

function updateProgress(percentage, status) {
    const progressFill = document.getElementById('progress-fill');
    const progressStatus = document.getElementById('processing-status');
    if (progressFill) progressFill.style.width = percentage + '%';
    if (progressStatus) progressStatus.textContent = status;
}

// Survey Data Parsing
function parseSurveyText(text) {
    const isAggregated = text.includes('Number of submissions') || text.includes('Count') && text.includes('%');
    
    if (isAggregated) {
        return {
            responses: parseAggregatedData(text),
            confidence: 75,
            dataType: 'aggregated'
        };
    }
    
    return {
        responses: [],
        confidence: 0,
        dataType: 'individual'
    };
}

function parseAggregatedData(text) {
    const questions = extractNorwegianQuestions(text);
    const totalRespondents = questions.length > 0 ? 
        questions[0].answers.reduce((sum, answer) => sum + answer.count, 0) : 0;
    
    const responses = [];
    for (let i = 0; i < totalRespondents; i++) {
        const response = {
            id: Date.now() + i,
            name: `Survey Respondent ${i + 1}`,
            synthetic: true,
            dynamicAttributes: {}
        };
        
        questions.forEach(question => {
            const attributeName = question.text.toLowerCase()
                .replace(/[?!.,:;]/g, '')
                .replace(/\s+/g, '_')
                .substring(0, 30);
            
            const answer = assignAnswerToRespondent(question, i);
            if (answer) {
                response.dynamicAttributes[attributeName] = normalizeAnswer(answer.text, question.text);
                response.dynamicAttributes[`raw_${attributeName}`] = {
                    question: question.text,
                    answer: answer.text,
                    questionId: question.id
                };
            }
        });
        
        responses.push(response);
    }
    
    return responses;
}

function extractNorwegianQuestions(text) {
    const questions = [];
    
    // Gender question
    const genderMatch = text.match(/Hvilket kjønn er du\?[\s\S]*?Mann\s+(\d+)\s+\d+%[\s\S]*?Kvinne\s+(\d+)\s+\d+%[\s\S]*?Annet\s+(\d+)\s+\d+%/i);
    if (genderMatch) {
        const answers = [];
        if (parseInt(genderMatch[1]) > 0) answers.push({ text: 'Mann', count: parseInt(genderMatch[1]) });
        if (parseInt(genderMatch[2]) > 0) answers.push({ text: 'Kvinne', count: parseInt(genderMatch[2]) });
        if (parseInt(genderMatch[3]) > 0) answers.push({ text: 'Annet', count: parseInt(genderMatch[3]) });
        if (answers.length > 0) questions.push({ id: 0, text: 'Hvilket kjønn er du?', answers });
    }
    
    // Student status question
    const studentMatch = text.match(/studentsituasjon\?[\s\S]*?Heltid\s+(\d+)\s+\d+%[\s\S]*?Deltid\s+(\d+)\s+\d+%/i);
    if (studentMatch) {
        const answers = [];
        if (parseInt(studentMatch[1]) > 0) answers.push({ text: 'Heltid', count: parseInt(studentMatch[1]) });
        if (parseInt(studentMatch[2]) > 0) answers.push({ text: 'Deltid', count: parseInt(studentMatch[2]) });
        if (answers.length > 0) questions.push({ id: 1, text: 'Hva beskriver din nåværende studentsituasjon?', answers });
    }
    
    // Commitments question
    const commitmentsMatch = text.match(/forpliktelser.*?studiene[\s\S]*?Fulltid\s+(\d+)\s+\d+%[\s\S]*?Deltid\s+(\d+)\s+\d+%/i);
    if (commitmentsMatch) {
        const answers = [];
        if (parseInt(commitmentsMatch[1]) > 0) answers.push({ text: 'Fulltid', count: parseInt(commitmentsMatch[1]) });
        if (parseInt(commitmentsMatch[2]) > 0) answers.push({ text: 'Deltid', count: parseInt(commitmentsMatch[2]) });
        if (answers.length > 0) questions.push({ id: 2, text: 'Har du andre forpliktelser ved siden av studiene dine?', answers });
    }
    
    return questions;
}

function assignAnswerToRespondent(question, respondentIndex) {
    let currentIndex = 0;
    for (const answer of question.answers) {
        if (respondentIndex >= currentIndex && respondentIndex < currentIndex + answer.count) {
            return answer;
        }
        currentIndex += answer.count;
    }
    return question.answers[0];
}

function normalizeAnswer(answerText, questionText) {
    const mappings = {
        'mann': 'male', 'kvinne': 'female', 'annet': 'other',
        'heltid': 'full_time', 'deltid': 'part_time',
        'fulltid': 'full_time_commitments'
    };
    return mappings[answerText.toLowerCase()] || answerText;
}

// Persona Generation
function generatePersonas() {
    if (surveyResponses.length === 0) {
        alert('Please add survey responses first');
        return;
    }
    
    const threshold = parseFloat(document.getElementById('similarity-threshold')?.value || 0.4);
    const clusters = clusterResponses(surveyResponses, threshold);
    
    generatedPersonas = clusters.map((cluster, index) => createPersona(cluster, index));
    generatedStories = createUserStories();
    
    displayPersonas();
    displayUserStories();
    showTab('personas');
}

function clusterResponses(responses, threshold) {
    if (responses.length <= 1) return [responses];
    
    const clusters = [];
    
    responses.forEach(response => {
        let bestCluster = null;
        let bestSimilarity = 0;
        
        clusters.forEach(cluster => {
            const similarity = calculateSimilarity(response, cluster[0]);
            if (similarity > bestSimilarity && similarity >= threshold) {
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
    
    return clusters;
}

function calculateSimilarity(response1, response2) {
    if (!response1.dynamicAttributes || !response2.dynamicAttributes) return 0;
    
    const attrs1 = response1.dynamicAttributes;
    const attrs2 = response2.dynamicAttributes;
    const commonAttrs = Object.keys(attrs1).filter(key => 
        !key.startsWith('raw_') && attrs2[key] !== undefined
    );
    
    if (commonAttrs.length === 0) return 0;
    
    const matches = commonAttrs.filter(attr => attrs1[attr] === attrs2[attr]).length;
    return matches / commonAttrs.length;
}

function createPersona(cluster, index) {
    const profile = analyzeCluster(cluster);
    const names = {
        'male': ['Alexander', 'Benjamin', 'Christopher', 'Daniel', 'Ethan', 'Felix'],
        'female': ['Amelia', 'Beatrice', 'Charlotte', 'Diana', 'Emma', 'Fiona'],
        'other': ['Avery', 'Blake', 'Cameron', 'Drew', 'Emery', 'Finley']
    };
    
    const genderKey = profile.gender || 'other';
    const namePool = names[genderKey] || names['other'];
    const randomName = namePool[Math.floor(Math.random() * namePool.length)];
    
    return {
        name: `${randomName} the ${profile.descriptor}`,
        image: profile.image,
        background: profile.background,
        characteristics: profile.characteristics,
        goals: generateGoals(profile),
        frustrations: generateFrustrations(profile),
        keyNeeds: generateNeeds(profile),
        quote: generateQuote(profile),
        prevalence: Math.round((cluster.length / surveyResponses.length) * 100),
        clusterSize: cluster.length,
        responses: cluster.map(r => r.name)
    };
}

function analyzeCluster(cluster) {
    const profile = { characteristics: [] };
    
    // Find most common gender
    const genders = cluster.map(r => r.dynamicAttributes?.hvilket_kjønn_er_du).filter(Boolean);
    profile.gender = getMostCommon(genders);
    
    // Find most common student status
    const studentStatus = cluster.map(r => r.dynamicAttributes?.hva_beskriver_din_nåværende_studentsituasjon).filter(Boolean);
    const commonStatus = getMostCommon(studentStatus);
    
    // Generate descriptor
    if (commonStatus === 'full_time') {
        profile.descriptor = 'Full-time Student';
    } else if (commonStatus === 'part_time') {
        profile.descriptor = 'Part-time Student';
    } else {
        profile.descriptor = 'Survey Participant';
    }
    
    // Create background
    const genderText = profile.gender === 'male' ? 'Male' : profile.gender === 'female' ? 'Female' : '';
    profile.background = `${genderText} ${profile.descriptor.toLowerCase()} who participated in a research study.`;
    
    // Extract characteristics
    const allAttrs = new Set();
    cluster.forEach(response => {
        Object.keys(response.dynamicAttributes || {}).forEach(attr => {
            if (!attr.startsWith('raw_')) allAttrs.add(attr);
        });
    });
    
    allAttrs.forEach(attr => {
        const values = cluster.map(r => r.dynamicAttributes?.[attr]).filter(Boolean);
        if (values.length > 0) {
            const mostCommon = getMostCommon(values);
            const rawAttr = cluster.find(r => r.dynamicAttributes?.[`raw_${attr}`]);
            if (rawAttr) {
                profile.characteristics.push({
                    question: rawAttr.dynamicAttributes[`raw_${attr}`].question,
                    answer: rawAttr.dynamicAttributes[`raw_${attr}`].answer,
                    confidence: Math.round((values.filter(v => v === mostCommon).length / values.length) * 100)
                });
            }
        }
    });
    
    return profile;
}

function getMostCommon(arr) {
    if (arr.length === 0) return null;
    const counts = {};
    arr.forEach(item => counts[item] = (counts[item] || 0) + 1);
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
}

function generateGoals(profile) {
    return [
        'Achieve survey-related objectives',
        'Improve relevant skills and behaviors',
        'Balance academic and personal commitments'
    ];
}

function generateFrustrations(profile) {
    return [
        'Common challenges in survey domain',
        'Need for better solutions',
        'Time management difficulties'
    ];
}

function generateNeeds(profile) {
    return [
        'Relevant solutions and support',
        'Improved user experience',
        'Better tools and resources'
    ];
}

function generateQuote(profile) {
    const quotes = [
        '"I want tools that actually fit my lifestyle and needs."',
        '"Good design means understanding real users like me."',
        '"I appreciate when products reflect my specific situation."'
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
}

// User Stories
function createUserStories() {
    const stories = [];
    generatedPersonas.forEach(persona => {
        persona.goals.forEach((goal, index) => {
            stories.push({
                id: Date.now() + index,
                persona: persona.name,
                title: goal,
                asA: `${persona.name.split(' ')[0].toLowerCase()} user`,
                iWant: goal.toLowerCase(),
                soThat: 'I can work more effectively',
                acceptanceCriteria: [
                    `Implements ${goal.toLowerCase()}`,
                    'Provides clear value',
                    'Easy to use'
                ],
                priority: 'Medium'
            });
        });
    });
    return stories;
}

// Display Functions
function displayPersonas() {
    const container = document.getElementById('personas-container');
    if (!container) return;
    
    if (generatedPersonas.length === 0) {
        container.innerHTML = '<p class="placeholder">No personas generated yet.</p>';
        return;
    }
    
    container.innerHTML = generatedPersonas.map((persona, index) => `
        <div class="persona-card-container" id="persona-container-${index}">
            <div class="persona-card persona-front">
                <div class="persona-header">
                    <div class="persona-image">
                        ${persona.image && persona.image.startsWith('data:') ? 
                            `<img src="${persona.image}" alt="${persona.name}">` : 
                            `<span class="persona-image-placeholder">👤</span>`
                        }
                    </div>
                    <div class="persona-title-section">
                        <h3>${persona.name}</h3>
                        <p class="persona-age-range">Survey Participant</p>
                    </div>
                    <div class="persona-actions">
                        <button onclick="flipPersonaCard(${index})" class="btn-secondary">🔄 JSON</button>
                    </div>
                </div>
                
                <div class="persona-quote">${persona.quote}</div>
                
                <div class="persona-details">
                    <div class="persona-section">
                        <h4>Background</h4>
                        <p>${persona.background}</p>
                        <p><strong>Survey Prevalence:</strong> ${persona.prevalence}% (${persona.clusterSize} responses)</p>
                    </div>
                    
                    <div class="persona-section">
                        <h4>Survey Characteristics</h4>
                        ${persona.characteristics.map(char => `
                            <div class="characteristic-item">
                                <strong>${char.question}</strong>
                                <span class="characteristic-answer">${char.answer}</span>
                                <span class="characteristic-confidence">${char.confidence}%</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="persona-section">
                        <h4>Goals</h4>
                        <ul>${persona.goals.map(goal => `<li>${goal}</li>`).join('')}</ul>
                    </div>
                </div>
            </div>
            
            <div class="persona-card persona-back">
                <div class="json-header">
                    <h3>Persona JSON Data</h3>
                    <div class="json-actions">
                        <button onclick="copyPersonaJSON(${index})" class="btn-secondary">📋 Copy</button>
                        <button onclick="downloadPersonaJSON(${index})" class="btn-secondary">💾 Download</button>
                        <button onclick="flipPersonaCard(${index})" class="btn-secondary">🔄 Back</button>
                    </div>
                </div>
                <div class="json-content">
                    <pre><code>${JSON.stringify(persona, null, 2)}</code></pre>
                </div>
            </div>
        </div>
    `).join('');
}

function displayUserStories() {
    const container = document.getElementById('stories-container');
    if (!container || generatedStories.length === 0) return;
    
    container.innerHTML = generatedStories.map(story => `
        <div class="story-card">
            <h4>${story.title}</h4>
            <div class="story-text">
                <strong>As a</strong> ${story.asA},<br>
                <strong>I want</strong> ${story.iWant},<br>
                <strong>So that</strong> ${story.soThat}.
            </div>
            <div class="acceptance-criteria">
                <h5>Acceptance Criteria:</h5>
                <ul>${story.acceptanceCriteria.map(criteria => `<li>${criteria}</li>`).join('')}</ul>
            </div>
        </div>
    `).join('');
}

// Utility Functions
function flipPersonaCard(index) {
    const container = document.getElementById(`persona-container-${index}`);
    if (container) {
        container.classList.toggle('flipped');
    }
}

function copyPersonaJSON(index) {
    const persona = generatedPersonas[index];
    navigator.clipboard.writeText(JSON.stringify(persona, null, 2)).then(() => {
        alert('JSON copied to clipboard!');
    });
}

function downloadPersonaJSON(index) {
    const persona = generatedPersonas[index];
    const filename = `${persona.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    const blob = new Blob([JSON.stringify(persona, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function showExtractionResults(surveyData) {
    document.getElementById('pdf-processing').style.display = 'none';
    document.getElementById('pdf-results').style.display = 'block';
    document.getElementById('extracted-count').textContent = surveyData.responses.length;
    document.getElementById('extraction-confidence').textContent = surveyData.confidence + '%';
    document.getElementById('data-type').textContent = surveyData.dataType;
    
    window.extractedSurveyData = surveyData;
}

function generatePersonasFromPDF() {
    if (!window.extractedSurveyData) return;
    surveyResponses = window.extractedSurveyData.responses;
    generatePersonas();
}

function resetUpload() {
    document.getElementById('upload-area').style.display = 'block';
    document.getElementById('pdf-processing').style.display = 'none';
    document.getElementById('pdf-results').style.display = 'none';
}

// Control Functions
function switchControlMode(mode) {
    const thresholdControl = document.getElementById('threshold-control');
    const targetControl = document.getElementById('target-control');
    const tabs = document.querySelectorAll('.control-tab');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    
    if (mode === 'threshold') {
        thresholdControl.style.display = 'flex';
        targetControl.style.display = 'none';
        tabs[0].classList.add('active');
    } else {
        thresholdControl.style.display = 'none';
        targetControl.style.display = 'flex';
        tabs[1].classList.add('active');
    }
}

function regeneratePersonas() {
    generatePersonas();
}

function generateTargetPersonas() {
    const targetCount = parseInt(document.getElementById('target-personas').value);
    if (targetCount < 1 || targetCount > surveyResponses.length) {
        alert(`Please enter a number between 1 and ${surveyResponses.length}`);
        return;
    }
    
    // Find optimal threshold through binary search
    let low = 0.1, high = 0.9;
    for (let i = 0; i < 10; i++) {
        const mid = (low + high) / 2;
        const clusters = clusterResponses(surveyResponses, mid);
        if (clusters.length === targetCount) {
            document.getElementById('similarity-threshold').value = mid;
            document.getElementById('similarity-value').textContent = Math.round(mid * 100) + '%';
            break;
        } else if (clusters.length > targetCount) {
            low = mid;
        } else {
            high = mid;
        }
    }
    
    generatePersonas();
}

// Sample data
function loadSampleData() {
    // Empty for now - users will upload their own data
}