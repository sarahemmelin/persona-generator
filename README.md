# Persona & User Story Generator
NB! This is a WIP and is thrown together in a few hours using Kiro. Kiro is an AI - IDE tool which can either be used to vibe-code with, or more structured with planning before the AI does the coding.
A web-based tool for generating user personas and user stories from survey data. Upload Excel files containing survey responses and automatically generate detailed personas with statistics and user stories.

## Features

**Survey Data Processing**: Upload Excel (.xlsx/.xls), PDF, or CSV files
**Persona Generation**: Automatically cluster survey responses into personas
**Detailed Statistics**: View comprehensive stats for each persona with confidence levels
**Inline Editing**: Edit all persona fields directly in the interface
**User Stories**: Generate user stories grouped by persona
**Similarity Controls**: Adjust clustering threshold or target specific number of personas
**Export Options**: Export personas and stories in various formats

## Getting Started

### Live server via gitHub
1. [Try it out: DEMO](https://sarahemmelin.github.io/persona-generator/)

### Option 1: Local Development
1. Clone this repository
2. Start a local server:
   ```bash
   # Using Node.js
   npx serve . -p 8000
   ```
3. Open `http://localhost:8000` in your browser

## Usage

1. **Upload Survey Data**
   - Go to "Upload PDF or xlsx" tab
   - Upload your survey file (Excel, PDF, or CSV)
   - The system will automatically extract and process responses

2. **Generate Personas**
   - Click "Generate Personas" after uploading
   - Adjust similarity threshold if needed
   - View generated personas in the "Personas" tab

3. **View Statistics**
   - Click the Stats button on any persona card
   - See detailed breakdown of survey responses
   - View confidence levels and distribution charts

4. **Edit Personas**
   - Click any text field to edit inline
   - Add/remove goals, frustrations, and needs
   - Changes are saved automatically

5. **User Stories**
   - View generated user stories in the "User Stories" tab
   - Stories are grouped by persona and prioritized

## Supported File Formats

- **Excel Files**: .xlsx, .xls
- **CSV Files**: .csv
- **PDF Files**: Survey exports from Google Forms, Microsoft Forms, SurveyMonkey, etc.

## Project Structure

```
├── index.html              # Main application page
├── modules/
│   ├── core/              # Core application logic
│   ├── ui/                # User interface components
│   ├── data/              # Data processing
│   ├── personas/          # Persona generation
│   ├── stories/           # User story generation
│   ├── clustering/        # Response clustering algorithms
│   └── utils/             # Utility functions
└── styles/                # CSS stylesheets
```

## Technologies Used

- **Frontend**: Vanilla JavaScript (ES6 modules), HTML5, CSS3
- **File Processing**: SheetJS for Excel files, PDF.js for PDF parsing
- **Clustering**: Custom similarity algorithms for persona generation
- **Architecture**: Modular ES6 structure for maintainability

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built for UX research and product development teams
- Supports Norwegian survey data and international formats
- Designed for ease of use and comprehensive persona analysis
