import { useState } from 'react';
import { Code2, Sparkles, Github, Loader2, ChevronRight } from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import AnalysisResults from './components/AnalysisResults';
import FileUpload from './components/FileUpload';
import { supabase, ReviewIssue } from './lib/supabase';

interface AnalysisResult {
  overall_score: number;
  total_issues: number;
  bugs_count: number;
  security_count: number;
  performance_count: number;
  summary: string;
  issues: ReviewIssue[];
}

function App() {
  const [code, setCode] = useState('// Paste your code here or upload a file\nfunction example() {\n  var x = 5;\n  console.log(x == "5");\n}');
  const [language, setLanguage] = useState('javascript');
  const [title, setTitle] = useState('Untitled Review');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [highlightedLines, setHighlightedLines] = useState<number[]>([]);

  const detectLanguage = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      go: 'go',
      rs: 'rust',
      rb: 'ruby',
      php: 'php',
    };
    return langMap[ext || ''] || 'javascript';
  };

  const handleFileLoad = (content: string, filename: string) => {
    setCode(content);
    setTitle(filename);
    setLanguage(detectLanguage(filename));
  };

  const analyzeCode = async () => {
    if (!code.trim()) {
      alert('Please enter some code to analyze');
      return;
    }

    setIsAnalyzing(true);
    setShowResults(false);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-code`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, language, title }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const result = await response.json();

      const { data: review, error: reviewError } = await supabase
        .from('code_reviews')
        .insert({
          title,
          language,
          original_code: code,
          overall_score: result.overall_score,
          total_issues: result.total_issues,
          bugs_count: result.bugs_count,
          security_count: result.security_count,
          performance_count: result.performance_count,
          summary: result.summary,
        })
        .select()
        .single();

      if (reviewError) throw reviewError;

      if (result.issues && result.issues.length > 0) {
        const issuesWithReviewId = result.issues.map((issue: ReviewIssue) => ({
          review_id: review.id,
          line_number: issue.line_number,
          issue_type: issue.issue_type,
          severity: issue.severity,
          title: issue.title,
          description: issue.description,
          suggestion: issue.suggestion,
          code_snippet: issue.code_snippet,
          fixed_code: issue.fixed_code,
        }));

        await supabase.from('review_issues').insert(issuesWithReviewId);
      }

      setAnalysisResult(result);
      setShowResults(true);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Failed to analyze code. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleIssueClick = (lineNumber: number) => {
    setHighlightedLines([lineNumber]);
    setTimeout(() => setHighlightedLines([]), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

      <div className="relative z-10">
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg">
                  <Code2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                    AI Code Review
                  </h1>
                  <p className="text-gray-400 text-sm">Intelligent code analysis powered by AI</p>
                </div>
              </div>
              <a
                href="https://github.com/achrefs"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all duration-300 border border-gray-700 hover:border-gray-600"
              >
                <Github className="w-5 h-5" />
                <span className="text-sm">GitHub</span>
              </a>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-6 flex items-center gap-4 flex-wrap">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Review title..."
              className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
            </select>
            <FileUpload onFileLoad={handleFileLoad} />
            <button
              onClick={analyzeCode}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-semibold"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Analyze Code
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-16rem)]">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <Code2 className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-semibold text-gray-200">Code Editor</h2>
              </div>
              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                highlightedLines={highlightedLines}
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h2 className="text-lg font-semibold text-gray-200">Analysis Results</h2>
              </div>
              {showResults && analysisResult ? (
                <AnalysisResults
                  score={analysisResult.overall_score}
                  summary={analysisResult.summary}
                  issues={analysisResult.issues}
                  bugsCount={analysisResult.bugs_count}
                  securityCount={analysisResult.security_count}
                  performanceCount={analysisResult.performance_count}
                  onIssueClick={handleIssueClick}
                />
              ) : (
                <div className="flex-1 bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg border border-gray-700 flex items-center justify-center p-12">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center animate-pulse">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-300">Ready to analyze</h3>
                    <p className="text-gray-500 max-w-md">
                      Paste your code or upload a file, then click "Analyze Code" to get instant AI-powered feedback
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="border-t border-gray-800 mt-12 bg-gray-900/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 py-6 text-center text-gray-400 text-sm">
            <p>Created by <span className="text-blue-400 font-semibold">Achref Rhouma</span> • Licensed under MIT • Open Source</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
