import { AlertCircle, Shield, Zap, Info, CheckCircle, XCircle } from 'lucide-react';
import { ReviewIssue } from '../lib/supabase';

interface AnalysisResultsProps {
  score: number;
  summary: string;
  issues: ReviewIssue[];
  bugsCount: number;
  securityCount: number;
  performanceCount: number;
  onIssueClick: (lineNumber: number) => void;
}

export default function AnalysisResults({
  score,
  summary,
  issues,
  bugsCount,
  securityCount,
  performanceCount,
  onIssueClick,
}: AnalysisResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-blue-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 90) return 'from-green-500 to-emerald-600';
    if (score >= 70) return 'from-blue-500 to-cyan-600';
    if (score >= 50) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-rose-600';
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'high':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'medium':
        return <Info className="w-5 h-5 text-yellow-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      critical: 'bg-red-500/20 text-red-400 border-red-500/50',
      high: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
      medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
      low: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
    };
    return colors[severity as keyof typeof colors] || colors.low;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'security':
        return <Shield className="w-4 h-4" />;
      case 'performance':
        return <Zap className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="h-full overflow-auto bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6 space-y-6">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 border border-gray-700 shadow-2xl transform hover:scale-[1.02] transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Code Quality Score</h2>
          <div className={`text-6xl font-bold ${getScoreColor(score)} animate-pulse`}>
            {score}
          </div>
        </div>

        <div className="relative h-4 bg-gray-700 rounded-full overflow-hidden mb-6">
          <div
            className={`h-full bg-gradient-to-r ${getScoreGradient(score)} transition-all duration-1000 ease-out animate-shimmer`}
            style={{ width: `${score}%` }}
          />
        </div>

        <p className="text-gray-300 text-sm leading-relaxed">{summary}</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/30 rounded-xl p-4 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-gray-300 text-sm font-medium">Bugs</span>
          </div>
          <p className="text-3xl font-bold text-red-400">{bugsCount}</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/30 rounded-xl p-4 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-orange-400" />
            <span className="text-gray-300 text-sm font-medium">Security</span>
          </div>
          <p className="text-3xl font-bold text-orange-400">{securityCount}</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-xl p-4 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-gray-300 text-sm font-medium">Performance</span>
          </div>
          <p className="text-3xl font-bold text-yellow-400">{performanceCount}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <AlertCircle className="w-6 h-6" />
          Issues Detected ({issues.length})
        </h3>

        {issues.length === 0 ? (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <p className="text-green-400 font-medium">No issues detected! Your code looks great.</p>
          </div>
        ) : (
          issues.map((issue, idx) => (
            <div
              key={idx}
              onClick={() => onIssueClick(issue.line_number)}
              className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-5 cursor-pointer transform hover:scale-[1.02] hover:border-gray-600 transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <div className="mt-1">{getSeverityIcon(issue.severity)}</div>
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-white font-semibold text-lg mb-1 group-hover:text-blue-400 transition-colors">
                        {issue.title}
                      </h4>
                      <div className="flex items-center gap-3 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityBadge(issue.severity)}`}>
                          {issue.severity.toUpperCase()}
                        </span>
                        <span className="flex items-center gap-1 text-gray-400">
                          {getTypeIcon(issue.issue_type)}
                          {issue.issue_type}
                        </span>
                        <span className="text-gray-500">Line {issue.line_number}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm leading-relaxed">{issue.description}</p>

                  {issue.code_snippet && (
                    <div className="bg-black/40 border border-gray-700 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Current code:</p>
                      <pre className="text-red-400 text-sm font-mono">{issue.code_snippet}</pre>
                    </div>
                  )}

                  {issue.suggestion && (
                    <div className="bg-green-500/5 border border-green-500/30 rounded-lg p-3">
                      <p className="text-xs text-green-400 font-medium mb-1">💡 Suggestion:</p>
                      <p className="text-gray-300 text-sm">{issue.suggestion}</p>
                    </div>
                  )}

                  {issue.fixed_code && issue.fixed_code !== issue.code_snippet && (
                    <div className="bg-blue-500/5 border border-blue-500/30 rounded-lg p-3">
                      <p className="text-xs text-blue-400 mb-1">Suggested fix:</p>
                      <pre className="text-green-400 text-sm font-mono">{issue.fixed_code}</pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
