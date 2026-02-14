# AI Code Review Platform

<div align="center">

![AI Code Review](https://images.pexels.com/photos/4164418/pexels-photo-4164418.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop)

**An intelligent, AI-powered code review platform with real-time analysis and suggestions**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

[Demo](#demo) • [Features](#features) • [Installation](#installation) • [Usage](#usage) • [Architecture](#architecture) • [Contributing](#contributing)

</div>

---

## Overview

AI Code Review is a cutting-edge platform that leverages artificial intelligence to analyze your code quality, detect bugs, identify security vulnerabilities, and suggest performance improvements. Built with modern web technologies, it provides a seamless, VS Code-style editor experience with real-time feedback.

## Demo

### Key Highlights

- **VS Code-Style Editor**: Professional code editing experience with syntax highlighting
- **Real-Time Analysis**: Instant AI-powered code review with detailed feedback
- **Side-by-Side View**: Compare original code with suggested improvements
- **Multi-Language Support**: JavaScript, TypeScript, Python, Java, C++, Go, Rust, and more
- **Beautiful UI**: Modern, responsive design with smooth animations
- **Scalable Architecture**: Built on Supabase for reliable data persistence

## Features

### Code Analysis

- **Bug Detection**: Automatically identifies potential bugs and logical errors
- **Security Scanning**: Detects XSS vulnerabilities, eval usage, and other security risks
- **Performance Optimization**: Suggests improvements for better code performance
- **Code Quality Scoring**: Get a comprehensive quality score (0-100) for your code
- **Line-by-Line Explanations**: Understand what each part of your code does

### User Interface

- **VS Code-Style Editor**:
  - Syntax highlighting for multiple languages
  - Line numbers and code folding
  - Smooth editing experience
  - Dark theme optimized for readability

- **Interactive Results Panel**:
  - Color-coded severity indicators (Critical, High, Medium, Low)
  - Issue categorization (Bugs, Security, Performance, Style)
  - Expandable issue cards with detailed descriptions
  - Click-to-highlight problematic lines
  - Suggested fixes with code snippets

- **File Upload Support**:
  - Drag-and-drop or click to upload
  - Auto-detects programming language
  - Supports common file extensions

### Premium Design

- **Smooth Animations**: Elegant transitions and micro-interactions
- **Gradient Accents**: Modern color schemes with cyan and blue gradients
- **Responsive Layout**: Optimized for desktop, tablet, and mobile devices
- **Custom Scrollbars**: Styled scrollbars matching the dark theme
- **Hover Effects**: Interactive elements with scale and color transitions

## Tech Stack

### Frontend
- **React 18.3**: Modern UI library with hooks
- **TypeScript 5.5**: Type-safe code development
- **Vite**: Lightning-fast build tool and dev server
- **Tailwind CSS 3.4**: Utility-first CSS framework
- **Lucide React**: Beautiful, customizable icons

### Backend
- **Supabase**:
  - PostgreSQL database for data persistence
  - Edge Functions for serverless code analysis
  - Real-time subscriptions (future feature)
  - Row Level Security for data protection

### Infrastructure
- **Deno**: Runtime for Supabase Edge Functions
- **PostCSS**: CSS processing with autoprefixer

## Installation

### Prerequisites

- Node.js 18+ and npm
- Git

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-code-review.git
   cd ai-code-review
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to `http://localhost:5173`

## Database Setup

The application uses Supabase for data persistence. The schema includes:

### Tables

#### `code_reviews`
Stores code submissions and overall analysis results.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| title | text | Review title |
| language | text | Programming language |
| original_code | text | Submitted code |
| overall_score | integer | Quality score (0-100) |
| total_issues | integer | Total issues found |
| bugs_count | integer | Number of bugs |
| security_count | integer | Security issues |
| performance_count | integer | Performance issues |
| summary | text | AI-generated summary |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Update timestamp |

#### `review_issues`
Stores individual issues detected in code reviews.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| review_id | uuid | Foreign key to code_reviews |
| line_number | integer | Line where issue occurs |
| issue_type | text | bug/security/performance/style/suggestion |
| severity | text | critical/high/medium/low |
| title | text | Issue title |
| description | text | Detailed description |
| suggestion | text | Suggested fix |
| code_snippet | text | Relevant code |
| fixed_code | text | Suggested fixed code |
| created_at | timestamptz | Detection timestamp |

### Row Level Security

All tables have RLS enabled with public read/write access for demo purposes. In production, implement proper authentication and authorization.

## Usage

### Analyzing Code

1. **Enter Code**: Paste your code directly into the editor or upload a file
2. **Select Language**: Choose the programming language from the dropdown
3. **Add Title**: Give your review a meaningful title
4. **Analyze**: Click the "Analyze Code" button
5. **Review Results**: Examine the analysis results in the right panel

### Understanding Results

#### Quality Score
- **90-100**: Excellent code quality
- **70-89**: Good code with minor issues
- **50-69**: Needs improvement
- **0-49**: Critical issues require immediate attention

#### Issue Severity
- **Critical**: Must be fixed immediately (security vulnerabilities)
- **High**: Should be fixed soon (potential bugs)
- **Medium**: Should be addressed (code quality)
- **Low**: Nice to have (style improvements)

#### Issue Types
- **Bug**: Logical errors or potential runtime issues
- **Security**: Vulnerabilities that could be exploited
- **Performance**: Opportunities for optimization
- **Style**: Code style and best practice suggestions
- **Suggestion**: General improvements

## Architecture

### Modular Design

The application follows a clean, modular architecture:

```
src/
├── components/           # Reusable UI components
│   ├── CodeEditor.tsx   # VS Code-style editor
│   ├── AnalysisResults.tsx  # Results display
│   └── FileUpload.tsx   # File upload component
├── lib/                 # Utilities and services
│   └── supabase.ts      # Supabase client and types
├── App.tsx              # Main application component
├── main.tsx             # Application entry point
└── index.css            # Global styles and animations

supabase/
└── functions/
    └── analyze-code/    # Edge function for code analysis
        └── index.ts
```

### Data Flow

1. User submits code through the editor or file upload
2. Frontend sends code to Supabase Edge Function
3. Edge Function analyzes code and returns results
4. Results are stored in the database
5. Frontend displays results in the UI

### Scalability

- **Serverless Functions**: Edge functions scale automatically
- **Database**: PostgreSQL can handle millions of reviews
- **Caching**: Future implementation for improved performance
- **CDN**: Static assets served via CDN

## API Reference

### Edge Functions

#### POST `/functions/v1/analyze-code`

Analyzes submitted code and returns detailed feedback.

**Request Body:**
```json
{
  "code": "function example() { var x = 5; }",
  "language": "javascript",
  "title": "My Code Review"
}
```

**Response:**
```json
{
  "overall_score": 75,
  "total_issues": 3,
  "bugs_count": 1,
  "security_count": 0,
  "performance_count": 2,
  "summary": "Good code quality with room for improvement...",
  "issues": [
    {
      "line_number": 1,
      "issue_type": "bug",
      "severity": "medium",
      "title": "Use of var keyword",
      "description": "The var keyword has function scope...",
      "suggestion": "Use const or let instead...",
      "code_snippet": "var x = 5;",
      "fixed_code": "const x = 5;"
    }
  ],
  "explanations": []
}
```

## Roadmap

### Phase 1 (Current)
- [x] Core code analysis engine
- [x] VS Code-style editor
- [x] Multi-language support
- [x] File upload functionality
- [x] Database integration
- [x] Beautiful UI with animations

### Phase 2 (Upcoming)
- [ ] AI integration with Claude/GPT-4
- [ ] Real-time collaborative reviews
- [ ] Code comparison diff view
- [ ] Export reports (PDF, HTML)
- [ ] User authentication
- [ ] Review history and analytics

### Phase 3 (Future)
- [ ] IDE plugins (VS Code, IntelliJ)
- [ ] GitHub integration
- [ ] CI/CD pipeline integration
- [ ] Team collaboration features
- [ ] Custom rule configurations
- [ ] Advanced metrics and charts

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Guidelines

1. **Code Style**: Follow the existing code style and conventions
2. **Type Safety**: Use TypeScript for all new code
3. **Testing**: Add tests for new features (when testing is set up)
4. **Documentation**: Update README for significant changes
5. **Commits**: Use clear, descriptive commit messages

### Getting Started

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the **MIT License** - see below for details:

```
MIT License

Copyright (c) 2024 Achref Rhouma

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Credits

**Created by Achref Rhouma**

This project was built with passion and attention to detail. Special thanks to:

- The React team for an amazing framework
- Supabase for providing an excellent backend platform
- The Tailwind CSS community for the utility-first approach
- All contributors and users of this project

## Contact

- **GitHub**: [@achrefs](https://github.com/achrefs)
- **Project Link**: [https://github.com/achrefs/ai-code-review](https://github.com/achrefs/ai-code-review)

## Acknowledgments

- Inspired by industry-leading code review tools
- Icons by [Lucide](https://lucide.dev/)
- Images from [Pexels](https://www.pexels.com/)
- Built with modern web technologies

---

<div align="center">

**Made with ❤️ by Achref Rhouma**

If you found this project helpful, please consider giving it a ⭐ on GitHub!

</div>
