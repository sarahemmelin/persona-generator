// Application Configuration and Constants

export const CONFIG = {
    // Similarity thresholds
    DEFAULT_SIMILARITY_THRESHOLD: 0.4,
    MIN_SIMILARITY_THRESHOLD: 0.1,
    MAX_SIMILARITY_THRESHOLD: 0.9,
    
    // Clustering settings
    MAX_CLUSTERING_ITERATIONS: 20,
    THRESHOLD_PRECISION: 0.05,
    
    // Question weights
    WEIGHTS: {
        COMMITMENTS: 5.0,
        SECONDARY_PRIORITY: 3.0,
        ADDITIONAL_PRIORITY: 2.5,
        PLANNING_QUESTIONS: 2.0,
        DEMOGRAPHICS: 1.5,
        DEFAULT: 1.0
    },
    
    // Age generation
    MIN_AGE: 19,
    MAX_AGE: 40,
    
    // File processing
    MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
    SUPPORTED_FILE_TYPES: {
        PDF: ['application/pdf'],
        EXCEL: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'],
        CSV: ['text/csv']
    },
    
    // UI settings
    MAX_PREVIEW_LENGTH: 2000,
    PERSONA_CARD_FLIP_DURATION: 300,
    
    // Export settings
    EXPORT_FORMATS: ['json', 'markdown'],
    
    // Libraries
    LIBRARIES: {
        PDFJS: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
        PDFJS_WORKER: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
        SHEETJS: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
    }
};

export const NORWEGIAN_PATTERNS = {
    // Gender patterns
    GENDER: {
        MALE: ['mann', 'male'],
        FEMALE: ['kvinne', 'female', 'woman'],
        OTHER: ['annet', 'other']
    },
    
    // Student status patterns
    STUDENT_STATUS: {
        FULL_TIME: ['heltid', 'full-time', 'fulltime'],
        PART_TIME: ['deltid', 'part-time', 'parttime']
    },
    
    // Commitment patterns
    COMMITMENTS: {
        JOB: ['jobb', 'job', 'arbeid', 'work', 'deltidsjobb', 'heltidsjobb'],
        FAMILY: ['familie', 'family', 'barn', 'barnevakt', 'søsken', 'foreldre'],
        VOLUNTEER: ['frivillig', 'volunteer', 'styreverv', 'forening', 'organisasjon'],
        SOCIAL: ['sosialt', 'social', 'venner', 'friends', 'samboer', 'partner'],
        ACTIVITIES: ['sport', 'trening', 'aktivitet', 'klubb', 'lag', 'fyse'],
        NONE: ['ingen', 'no', 'ikke', 'not', 'bindende']
    },
    
    // Question identifiers
    QUESTIONS: {
        COMMITMENTS: ['forpliktelser', 'commitments'],
        PLANNING_ATTITUDE: ['synes', 'planlegge'],
        WEEK_CONTROL: ['kontroll'],
        PLANNING_DIFFICULTY: ['vanskelig', 'planlegg'],
        FOLLOW_THROUGH: ['følge'],
        TOOLS: ['verktøy'],
        STRESS: ['stress'],
        FEATURES: ['funksjoner']
    }
};

export const NAME_POOLS = {
    MALE: [
        'Alexander', 'Benjamin', 'Christopher', 'Daniel', 'Ethan', 'Felix', 'Gabriel', 'Henrik',
        'Isaac', 'Jacob', 'Kevin', 'Lucas', 'Magnus', 'Noah', 'Oliver', 'Patrick',
        'Quinn', 'Robert', 'Sebastian', 'Thomas', 'Victor', 'William', 'Xavier', 'Zachary',
        'Adrian', 'Blake', 'Connor', 'David', 'Eric', 'Finn', 'George', 'Hugo'
    ],
    FEMALE: [
        'Amelia', 'Beatrice', 'Charlotte', 'Diana', 'Emma', 'Fiona', 'Grace', 'Hannah',
        'Isabella', 'Julia', 'Katherine', 'Luna', 'Maya', 'Natalie', 'Olivia', 'Penelope',
        'Quinn', 'Rebecca', 'Sophia', 'Taylor', 'Victoria', 'Willow', 'Ximena', 'Zoe',
        'Alice', 'Brooke', 'Chloe', 'Delilah', 'Eva', 'Faith', 'Gabrielle', 'Hope'
    ],
    OTHER: [
        'Avery', 'Blake', 'Cameron', 'Drew', 'Emery', 'Finley', 'Gray', 'Harper',
        'Indigo', 'Jordan', 'Kai', 'Logan', 'Morgan', 'Nova', 'Ocean', 'Parker',
        'River', 'Sage', 'Taylor', 'Unity', 'Vale', 'Winter', 'Xen', 'Zen'
    ]
};

export default CONFIG;