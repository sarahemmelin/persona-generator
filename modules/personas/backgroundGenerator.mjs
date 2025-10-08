// Background Generation Module

// Generate persona background based on dynamic profile
export function generatePersonaBackground(profile) {
    let background = '';

    // Find key demographic information
    const genderAttr = Object.keys(profile.attributes).find(attr =>
        attr.includes('kjønn') || attr.includes('gender')
    );

    const studentAttr = Object.keys(profile.attributes).find(attr =>
        attr.includes('student') || attr.includes('studie')
    );

    // Start with basic demographic info
    if (genderAttr && profile.attributes[genderAttr].mostCommon) {
        const gender = profile.attributes[genderAttr].mostCommon;
        const genderText = gender === 'male' ? 'Male' : gender === 'female' ? 'Female' : 'Non-binary';
        background += `${genderText} `;
    }

    if (studentAttr && profile.attributes[studentAttr].mostCommon) {
        const studentStatus = profile.attributes[studentAttr].mostCommon;
        if (studentStatus.includes('full') || studentStatus.includes('heltid')) {
            background += 'full-time student';
        } else if (studentStatus.includes('part') || studentStatus.includes('deltid')) {
            background += 'part-time student';
        } else {
            background += 'student';
        }
    } else {
        background += 'student';
    }

    background += ' who participated in a research study.';

    // Add key characteristic if available
    const keyCharacteristic = profile.characteristics.find(char =>
        char.confidence > 60 &&
        !char.question.toLowerCase().includes('kjønn') &&
        !char.question.toLowerCase().includes('gender') &&
        !char.question.toLowerCase().includes('student')
    );

    if (keyCharacteristic) {
        const questionPart = extractQuestionKeyword(keyCharacteristic.question);
        const answerPart = formatAnswerNaturally(keyCharacteristic.answer, keyCharacteristic.question);
        
        if (questionPart && answerPart) {
            background += ` Regarding ${questionPart}, they typically ${answerPart}.`;
        }
    }

    return background;
}

// Extract key part of question for background
function extractQuestionKeyword(question) {
    const questionLower = question.toLowerCase();
    
    if (questionLower.includes('planlegg')) {
        return 'planning';
    }
    if (questionLower.includes('kontroll')) {
        return 'control over their schedule';
    }
    if (questionLower.includes('verktøy')) {
        return 'planning tools';
    }
    if (questionLower.includes('stress')) {
        return 'stress factors';
    }
    
    // Extract the main part of the question
    const cleanQuestion = question.replace(/^(Hva|Hvor|Hvilke|Synes)/i, '').trim();
    return cleanQuestion.length > 5 ? cleanQuestion : null;
}

// Format answer in natural language
function formatAnswerNaturally(answer, question) {
    const answerStr = answer.toString().toLowerCase();
    
    // Map common answers to more natural language
    const mappings = {
        'female': 'identify as female',
        'male': 'identify as male',
        'full_time': 'study full-time',
        'part_time': 'study part-time',
        '1': 'strongly disagree',
        '2': 'somewhat disagree', 
        '3': 'somewhat agree',
        '4': 'strongly agree'
    };
    
    // Check for numeric ratings in planning context
    if (question.toLowerCase().includes('planlegg') && /^[1-4]$/.test(answerStr)) {
        const planningMappings = {
            '1': 'dislike planning',
            '2': 'somewhat dislike planning',
            '3': 'somewhat like planning', 
            '4': 'love planning'
        };
        return planningMappings[answerStr];
    }
    
    return mappings[answerStr] || answerStr;
}