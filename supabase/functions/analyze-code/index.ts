import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalyzeRequest {
  code: string;
  language: string;
  title?: string;
}

interface Issue {
  line_number: number;
  issue_type: 'bug' | 'security' | 'performance' | 'style' | 'suggestion';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  suggestion: string;
  code_snippet: string;
  fixed_code: string;
}

interface AnalysisResult {
  overall_score: number;
  total_issues: number;
  bugs_count: number;
  security_count: number;
  performance_count: number;
  summary: string;
  issues: Issue[];
  explanations: { line: number; explanation: string }[];
}

function analyzeCode(code: string, language: string): AnalysisResult {
  const lines = code.split('\n');
  const issues: Issue[] = [];
  const explanations: { line: number; explanation: string }[] = [];

  let bugs_count = 0;
  let security_count = 0;
  let performance_count = 0;

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const trimmedLine = line.trim();

    if (trimmedLine.includes('console.log') || trimmedLine.includes('console.error')) {
      issues.push({
        line_number: lineNum,
        issue_type: 'suggestion',
        severity: 'low',
        title: 'Console statement in production code',
        description: 'Console statements should be removed or replaced with proper logging in production code.',
        suggestion: 'Use a proper logging library or remove console statements before deployment.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace(/console\.(log|error)\([^)]*\);?/, '// Removed console statement'),
      });
    }

    if (trimmedLine.includes('eval(')) {
      security_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'security',
        severity: 'critical',
        title: 'Use of eval() function',
        description: 'The eval() function can execute arbitrary code and is a major security vulnerability.',
        suggestion: 'Remove eval() and use safer alternatives like JSON.parse() or function constructors.',
        code_snippet: trimmedLine,
        fixed_code: '// Replace eval() with safer alternatives',
      });
    }

    if (trimmedLine.includes('dangerouslySetInnerHTML')) {
      security_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'security',
        severity: 'high',
        title: 'Potential XSS vulnerability',
        description: 'dangerouslySetInnerHTML can expose your application to XSS attacks if used with untrusted data.',
        suggestion: 'Sanitize HTML content or use safer alternatives. Consider using DOMPurify for sanitization.',
        code_snippet: trimmedLine,
        fixed_code: '// Sanitize HTML before using dangerouslySetInnerHTML',
      });
    }

    if (trimmedLine.match(/for\s*\(/)) {
      performance_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'performance',
        severity: 'low',
        title: 'Traditional for loop detected',
        description: 'Modern JavaScript offers more efficient and readable iteration methods.',
        suggestion: 'Consider using forEach(), map(), or for...of for better readability and performance.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace('for (', '// Consider using .forEach() or .map(): items.forEach((item) => {'),
      });
    }

    if (trimmedLine.includes('var ')) {
      bugs_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'bug',
        severity: 'medium',
        title: 'Use of var keyword',
        description: 'The var keyword has function scope and can lead to unexpected behavior due to hoisting.',
        suggestion: 'Use const or let instead of var for block-scoped variables.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace(/var\s+/, 'const '),
      });
    }

    if (trimmedLine.includes('==') && !trimmedLine.includes('===')) {
      bugs_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'bug',
        severity: 'medium',
        title: 'Loose equality comparison',
        description: 'Using == can lead to unexpected type coercion and bugs.',
        suggestion: 'Use strict equality (===) for more predictable comparisons.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace('==', '==='),
      });
    }

    if (trimmedLine.match(/catch\s*\(\s*\w+\s*\)\s*\{?\s*\}?$/)) {
      bugs_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'bug',
        severity: 'high',
        title: 'Empty catch block',
        description: 'Empty catch blocks silently swallow errors, making debugging difficult.',
        suggestion: 'Handle errors appropriately or at minimum log them for debugging.',
        code_snippet: trimmedLine,
        fixed_code: 'catch (error) { console.error("Error:", error); // Handle appropriately }',
      });
    }

    if (trimmedLine.match(/\bany\b/) && language === 'typescript') {
      bugs_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'bug',
        severity: 'medium',
        title: 'Use of any type',
        description: 'Using any defeats the purpose of TypeScript\'s type system.',
        suggestion: 'Define proper types or use unknown for better type safety.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace(/:\s*any/, ': unknown // Define proper type'),
      });
    }

    if (trimmedLine.includes('innerHTML =')) {
      security_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'security',
        severity: 'high',
        title: 'Direct innerHTML assignment',
        description: 'Setting innerHTML directly with user input can lead to XSS vulnerabilities.',
        suggestion: 'Use textContent for plain text or sanitize HTML input.',
        code_snippet: trimmedLine,
        fixed_code: trimmedLine.replace('innerHTML', 'textContent'),
      });
    }

    if (trimmedLine.match(/\.map\([^)]+\)\.filter\(/)) {
      performance_count++;
      issues.push({
        line_number: lineNum,
        issue_type: 'performance',
        severity: 'medium',
        title: 'Chained map and filter',
        description: 'Chaining map() then filter() iterates the array twice.',
        suggestion: 'Combine operations using reduce() or filter first then map for better performance.',
        code_snippet: trimmedLine,
        fixed_code: '// Use .reduce() to combine operations in a single pass',
      });
    }

    if (trimmedLine.match(/function\s+\w+/)) {
      explanations.push({
        line: lineNum,
        explanation: `Function declaration: Defines a named function with hoisting capabilities. This function is available throughout its scope.`,
      });
    }

    if (trimmedLine.match(/const\s+\w+\s*=\s*\([^)]*\)\s*=>/)) {
      explanations.push({
        line: lineNum,
        explanation: `Arrow function: A concise syntax for writing function expressions. Arrow functions don't have their own 'this' binding.`,
      });
    }

    if (trimmedLine.includes('useState')) {
      explanations.push({
        line: lineNum,
        explanation: `React Hook - useState: Manages component state. Returns current state value and function to update it.`,
      });
    }

    if (trimmedLine.includes('useEffect')) {
      explanations.push({
        line: lineNum,
        explanation: `React Hook - useEffect: Handles side effects in components. Runs after render and can clean up on unmount.`,
      });
    }

    if (trimmedLine.match(/async\s+function|async\s*\(/)) {
      explanations.push({
        line: lineNum,
        explanation: `Async function: Enables asynchronous programming with async/await syntax. Returns a Promise automatically.`,
      });
    }

    if (trimmedLine.includes('await ')) {
      explanations.push({
        line: lineNum,
        explanation: `Await expression: Pauses async function execution until the Promise resolves. Makes async code look synchronous.`,
      });
    }
  });

  const total_issues = issues.length;
  const baseScore = 100;
  const criticalPenalty = issues.filter(i => i.severity === 'critical').length * 15;
  const highPenalty = issues.filter(i => i.severity === 'high').length * 10;
  const mediumPenalty = issues.filter(i => i.severity === 'medium').length * 5;
  const lowPenalty = issues.filter(i => i.severity === 'low').length * 2;

  const overall_score = Math.max(0, Math.min(100, baseScore - criticalPenalty - highPenalty - mediumPenalty - lowPenalty));

  let summary = `Code quality analysis complete. `;

  if (overall_score >= 90) {
    summary += `Excellent code quality! Minor improvements suggested. `;
  } else if (overall_score >= 70) {
    summary += `Good code quality with room for improvement. `;
  } else if (overall_score >= 50) {
    summary += `Code needs attention. Several issues detected. `;
  } else {
    summary += `Critical issues found. Immediate action recommended. `;
  }

  if (security_count > 0) {
    summary += `Found ${security_count} security issue(s) that should be addressed immediately. `;
  }

  if (bugs_count > 0) {
    summary += `Detected ${bugs_count} potential bug(s). `;
  }

  if (performance_count > 0) {
    summary += `${performance_count} performance optimization(s) available. `;
  }

  return {
    overall_score,
    total_issues,
    bugs_count,
    security_count,
    performance_count,
    summary,
    issues,
    explanations,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { code, language, title }: AnalyzeRequest = await req.json();

    if (!code) {
      return new Response(
        JSON.stringify({ error: "Code is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const analysis = analyzeCode(code, language || 'javascript');

    return new Response(
      JSON.stringify(analysis),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
