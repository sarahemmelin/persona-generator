// Quick test script to generate sample personas and show Stats buttons
// Run this in the browser console to test

// Sample survey data
const sampleData = [
    {
        name: "Respondent 1",
        gender: "female",
        studentStatus: "full-time",
        otherCommitments: "part-time",
        planningAttitude: 3,
        planningDifficulty: 2,
        followThrough: 2,
        weekControl: 3,
        planningTools: ["google-calendar", "notes"],
        planningStressors: ["deadlines", "forgetting"],
        forgetFrequency: "sometimes",
        desiredFeatures: ["unified-calendar", "auto-suggestions"]
    },
    {
        name: "Respondent 2", 
        gender: "male",
        studentStatus: "full-time",
        otherCommitments: "no",
        planningAttitude: 2,
        planningDifficulty: 3,
        followThrough: 3,
        weekControl: 2,
        planningTools: ["microsoft-todo", "trello"],
        planningStressors: ["social", "housework"],
        forgetFrequency: "often",
        desiredFeatures: ["goal-overview", "prioritization"]
    }
];

// Add sample data and generate personas
console.log('Adding sample survey data...');
window.setSurveyResponses(sampleData);

console.log('Generating personas...');
window.generatePersonasFromPDF();

console.log('Sample personas generated! Check the Personas tab for Stats buttons.');