import { useState, useEffect } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  readOnly?: boolean;
  highlightedLines?: number[];
}

export default function CodeEditor({ value, onChange, language, readOnly = false, highlightedLines = [] }: CodeEditorProps) {
  const [lineNumbers, setLineNumbers] = useState<number[]>([]);

  useEffect(() => {
    const lines = value.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
  }, [value]);

  const highlightSyntax = (code: string, lang: string) => {
    const keywords = {
      javascript: ['function', 'const', 'let', 'var', 'if', 'else', 'return', 'import', 'export', 'default', 'class', 'async', 'await', 'try', 'catch', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'new', 'this', 'typeof', 'instanceof'],
      typescript: ['function', 'const', 'let', 'var', 'if', 'else', 'return', 'import', 'export', 'default', 'class', 'async', 'await', 'try', 'catch', 'interface', 'type', 'enum', 'public', 'private', 'protected', 'for', 'while'],
      python: ['def', 'class', 'if', 'elif', 'else', 'return', 'import', 'from', 'as', 'try', 'except', 'finally', 'with', 'for', 'while', 'break', 'continue', 'pass', 'lambda', 'yield'],
    };

    const langKeywords = keywords[lang as keyof typeof keywords] || keywords.javascript;

    return code.split('\n').map((line, idx) => {
      let processedLine = line;

      processedLine = processedLine.replace(
        /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$)/g,
        '<span class="text-gray-500 italic">$1</span>'
      );

      processedLine = processedLine.replace(
        /(['"`])(?:(?=(\\?))\2.)*?\1/g,
        '<span class="text-green-400">$&</span>'
      );

      langKeywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'g');
        processedLine = processedLine.replace(regex, `<span class="text-purple-400 font-semibold">${keyword}</span>`);
      });

      processedLine = processedLine.replace(
        /\b(\d+)\b/g,
        '<span class="text-orange-400">$1</span>'
      );

      const isHighlighted = highlightedLines.includes(idx + 1);

      return (
        <div
          key={idx}
          className={`flex ${isHighlighted ? 'bg-yellow-500/20 border-l-4 border-yellow-500' : ''}`}
        >
          <span className="select-none text-gray-500 text-right pr-4 pl-2 min-w-[3rem]">
            {idx + 1}
          </span>
          <pre
            className="flex-1 whitespace-pre font-mono text-sm"
            dangerouslySetInnerHTML={{ __html: processedLine || ' ' }}
          />
        </div>
      );
    });
  };

  return (
    <div className="relative h-full bg-[#1e1e1e] rounded-lg overflow-hidden border border-gray-700 shadow-xl">
      <div className="flex items-center gap-2 px-4 py-2 bg-[#2d2d30] border-b border-gray-700">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-gray-400 text-sm ml-4">{language}</span>
      </div>

      {readOnly ? (
        <div className="overflow-auto h-[calc(100%-3rem)] p-4 text-gray-100">
          {highlightSyntax(value, language)}
        </div>
      ) : (
        <div className="relative h-[calc(100%-3rem)]">
          <div className="absolute inset-0 overflow-auto">
            <div className="flex">
              <div className="select-none text-gray-500 text-right pr-4 pl-2 min-w-[3rem] bg-[#1e1e1e] sticky left-0">
                {lineNumbers.map(num => (
                  <div key={num} className="leading-6">
                    {num}
                  </div>
                ))}
              </div>
              <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 bg-transparent text-gray-100 font-mono text-sm p-4 pl-0 resize-none outline-none leading-6"
                spellCheck={false}
                style={{ tabSize: 2 }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
