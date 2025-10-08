// File Processing Module
import { CONFIG } from '../core/config.mjs';
import { setSurveyResponses } from '../core/app.mjs';

// Initialize file processing functionality
export function initializeFileProcessing() {
    console.log('Initializing file processing...');
    
    // Make functions globally available for onclick handlers
    window.processFile = processFile;
    window.resetUpload = resetUpload;
    
    // Initialize upload area if it exists
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('pdf-input');
    
    console.log('Upload area found:', !!uploadArea);
    console.log('File input found:', !!fileInput);
    
    if (uploadArea && fileInput) {
        console.log('Setting up file processing event handlers...');
        setupDragAndDrop(uploadArea, fileInput);
        setupFileInput(fileInput);
        setupClickToUpload(uploadArea, fileInput);
        console.log('File processing setup complete');
    } else {
        console.error('Could not find upload area or file input elements');
    }
}

// Setup drag and drop functionality
function setupDragAndDrop(uploadArea, fileInput) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    });
}

// Setup file input change handler
function setupFileInput(fileInput) {
    fileInput.addEventListener('change', (e) => {
        console.log('File input changed, files:', e.target.files);
        if (e.target.files.length > 0) {
            console.log('Processing file:', e.target.files[0].name);
            processFile(e.target.files[0]);
        }
    });
}

// Setup click to upload
function setupClickToUpload(uploadArea, fileInput) {
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
}

// Main file processing function
export async function processFile(file) {
    console.log('processFile called with:', file);
    
    if (!file) {
        console.error('No file provided to processFile');
        alert('No file selected. Please choose a file to upload.');
        return;
    }
    
    const fileName = file.name.toLowerCase();
    const fileType = file.type;
    
    console.log('Processing file:', fileName, 'Type:', fileType, 'Size:', file.size);
    
    // Check file size
    if (file.size > CONFIG.MAX_FILE_SIZE) {
        alert('File is too large. Please select a file smaller than 50MB.');
        return;
    }
    
    try {
        if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
            console.log('Processing as PDF');
            await processPDF(file);
        } else if (CONFIG.SUPPORTED_FILE_TYPES.EXCEL.includes(fileType) || 
                   fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
            console.log('Processing as Excel');
            await processExcel(file);
        } else if (CONFIG.SUPPORTED_FILE_TYPES.CSV.includes(fileType) || fileName.endsWith('.csv')) {
            console.log('Processing as CSV');
            await processCSV(file);
        } else {
            console.log('Unsupported file type:', fileType, 'for file:', fileName);
            alert(`Unsupported file type: ${fileType}. Please upload a PDF, Excel (.xlsx/.xls), or CSV file.`);
            resetUpload();
        }
    } catch (error) {
        console.error('Error processing file:', error);
        alert('Error processing file: ' + error.message);
        resetUpload();
    }
}

// Process PDF files
async function processPDF(file) {
    showProcessingUI('Loading PDF library...');
    
    // This is a placeholder - full PDF processing will be implemented later
    alert('PDF processing not yet implemented in modular version. Please use Excel or CSV files for now.');
    resetUpload();
}

// Process Excel files
async function processExcel(file) {
    console.log('Starting Excel processing for file:', file.name);
    showProcessingUI('Loading Excel library...');
    
    try {
        // Load SheetJS library
        if (!window.XLSX) {
            console.log('Loading SheetJS library...');
            await loadSheetJS();
            console.log('SheetJS library loaded successfully');
        }

        updateProgress(30, 'Reading Excel file...');
        console.log('Reading Excel file as array buffer...');
        
        const arrayBuffer = await file.arrayBuffer();
        console.log('Array buffer size:', arrayBuffer.byteLength);
        
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        console.log('Workbook loaded, sheets:', workbook.SheetNames);
        
        updateProgress(50, 'Parsing survey data...');
        
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        console.log('JSON data extracted, rows:', jsonData.length);
        
        updateProgress(70, 'Processing survey responses...');
        
        const surveyData = parseExcelData(jsonData);
        console.log('Survey data processed, responses:', surveyData.responses.length);
        
        updateProgress(100, 'Processing complete!');
        
        // Store the responses
        setSurveyResponses(surveyData.responses);
        console.log('Survey responses stored in app state');
        
        // Show results
        showExtractionResults(surveyData);
        console.log('Results displayed to user');
        
    } catch (error) {
        console.error('Error processing Excel file:', error);
        alert('Error processing Excel file: ' + error.message);
        resetUpload();
    }
}

// Process CSV files
async function processCSV(file) {
    showProcessingUI('Reading CSV file...');
    
    try {
        const text = await file.text();
        updateProgress(60, 'Parsing CSV data...');
        
        const lines = text.split('\n').filter(line => line.trim());
        const csvData = lines.map(line => {
            const result = [];
            let current = '';
            let inQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    result.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current.trim());
            return result;
        });
        
        updateProgress(80, 'Processing survey responses...');
        
        const surveyData = parseExcelData(csvData);
        
        updateProgress(100, 'Processing complete!');
        
        // Store the responses
        setSurveyResponses(surveyData.responses);
        
        // Show results
        showExtractionResults(surveyData);
        
    } catch (error) {
        console.error('Error processing CSV file:', error);
        alert('Error processing CSV file: ' + error.message);
        resetUpload();
    }
}

// Parse Excel/CSV data into survey responses
function parseExcelData(data) {
    console.log('Parsing Excel/CSV data:', data);
    
    if (!data || data.length < 2) {
        throw new Error('Invalid data: Need at least header row and one data row');
    }
    
    const headers = data[0];
    const dataRows = data.slice(1).filter(row => row.some(cell => cell && cell.toString().trim()));
    
    console.log('Headers:', headers);
    console.log('Data rows:', dataRows.length);
    
    const responses = [];
    
    dataRows.forEach((row, index) => {
        const response = {
            id: Date.now() + index,
            name: `Survey Respondent ${index + 1}`,
            synthetic: false,
            dynamicAttributes: {}
        };
        
        headers.forEach((header, colIndex) => {
            if (header && row[colIndex] !== undefined && row[colIndex] !== null && row[colIndex] !== '') {
                const headerStr = header.toString();
                
                // Skip technical metadata fields
                if (headerStr.startsWith('$') || 
                    headerStr.includes('submission_id') ||
                    headerStr.includes('created') ||
                    headerStr.includes('answer_time') ||
                    headerStr.toLowerCase().includes('timestamp') ||
                    headerStr.toLowerCase().includes('response_id')) {
                    return;
                }
                
                const attributeName = generateAttributeName(headerStr);
                const rawValue = row[colIndex].toString().trim();
                const normalizedValue = normalizeAnswerValue(rawValue, headerStr);
                
                response.dynamicAttributes[attributeName] = normalizedValue;
                response.dynamicAttributes[`raw_${attributeName}`] = {
                    question: headerStr,
                    answer: rawValue,
                    questionId: colIndex
                };
            }
        });
        
        if (Object.keys(response.dynamicAttributes).length > 0) {
            responses.push(response);
        }
    });
    
    console.log('Generated responses from Excel/CSV:', responses);
    
    return {
        responses: responses,
        confidence: 95,
        rawText: JSON.stringify(data, null, 2),
        dataType: 'individual'
    };
}

// Utility functions (simplified versions)
function generateAttributeName(questionText) {
    return questionText
        .toLowerCase()
        .replace(/[?!.,:;]/g, '')
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_æøå]/g, '')
        .replace(/^_+|_+$/g, '')
        .substring(0, 50);
}

function normalizeAnswerValue(answerText, questionText) {
    const answerLower = answerText.toLowerCase().trim();
    
    // Detect rating scales (preserve numeric values)
    const ratingMatch = answerLower.match(/^(\d+)(?:\s*\/\s*\d+)?$/);
    if (ratingMatch) {
        return parseInt(ratingMatch[1]);
    }
    
    // Basic mappings
    const mappings = {
        'mann': 'male',
        'kvinne': 'female',
        'annet': 'other',
        'heltid': 'full_time',
        'deltid': 'part_time',
        'ja': 'yes',
        'nei': 'no',
        'fulltid': 'full_time_commitments'
    };
    
    return mappings[answerLower] || answerText;
}

// UI helper functions
function showProcessingUI(status) {
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('pdf-processing').style.display = 'block';
    updateProgress(10, status);
}

function updateProgress(percentage, status) {
    const progressFill = document.getElementById('progress-fill');
    const statusText = document.getElementById('processing-status');
    
    if (progressFill) progressFill.style.width = percentage + '%';
    if (statusText) statusText.textContent = status;
}

function showExtractionResults(surveyData) {
    document.getElementById('pdf-processing').style.display = 'none';
    document.getElementById('pdf-results').style.display = 'block';
    
    // Update summary
    const countSpan = document.getElementById('extracted-count');
    const confidenceSpan = document.getElementById('extraction-confidence');
    const dataTypeSpan = document.getElementById('data-type');
    
    if (countSpan) countSpan.textContent = surveyData.responses.length;
    if (confidenceSpan) {
        confidenceSpan.textContent = surveyData.confidence + '%';
        confidenceSpan.className = surveyData.confidence >= 70 ? 'confidence-high' :
            surveyData.confidence >= 40 ? 'confidence-medium' : 'confidence-low';
    }
    if (dataTypeSpan) {
        dataTypeSpan.textContent = 'Individual Responses';
        dataTypeSpan.className = 'data-type-individual';
    }
    
    // Show preview
    const extractedDataDiv = document.getElementById('extracted-data');
    if (extractedDataDiv) {
        let previewText = JSON.stringify(surveyData.responses.slice(0, 3), null, 2);
        if (surveyData.responses.length > 3) {
            previewText += `\n\n// ... and ${surveyData.responses.length - 3} more responses`;
        }
        extractedDataDiv.textContent = previewText;
    }
}

function resetUpload() {
    document.getElementById('upload-area').style.display = 'block';
    document.getElementById('pdf-processing').style.display = 'none';
    document.getElementById('pdf-results').style.display = 'none';
    
    const fileInput = document.getElementById('pdf-input');
    if (fileInput) fileInput.value = '';
    
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) progressFill.style.width = '0%';
}

// Load SheetJS library
function loadSheetJS() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = CONFIG.LIBRARIES.SHEETJS;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load SheetJS library'));
        document.head.appendChild(script);
    });
}