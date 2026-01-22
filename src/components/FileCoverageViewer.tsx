import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

type CoverageIssue = {
  severity: "high" | "medium" | "low" | string;
  coverage_type?: string;
  line_number?: number;
  issue_description?: string;
  suggestion?: string;
};

type LineCoverage = {
  line_number: number;
  is_covered: boolean;
};

type CoverageFile = {
  file_path: string;
  coverage_percent: number;
  file_content: string;
  issues: CoverageIssue[];
  line_coverage: LineCoverage[];
};

interface FileCoverageViewerProps {
  file: CoverageFile | null;
}

const severityColor: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/40",
  medium: "bg-warning/10 text-warning border-warning/40",
  low: "bg-info/10 text-info border-info/40",
};

const FileCoverageViewer = ({ file }: FileCoverageViewerProps) => {
  if (!file) {
    return (
      <div className="card-elevated p-6 flex items-center justify-center h-full">
        <p className="text-muted-foreground text-sm">
          Select a file from the table to view line-by-line coverage and issues.
        </p>
      </div>
    );
  }

  const lines = file.file_content?.split("\n") ?? [];

  const coverageByLine = new Map<number, LineCoverage>();
  file.line_coverage?.forEach((lc) => {
    coverageByLine.set(lc.line_number, lc);
  });

  const issuesByLine = new Map<number, CoverageIssue[]>();
  file.issues?.forEach((issue) => {
    if (!issue.line_number) return;
    const existing = issuesByLine.get(issue.line_number) ?? [];
    existing.push(issue);
    issuesByLine.set(issue.line_number, existing);
  });

  return (
    <div className="card-elevated h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div>
          <p className="text-sm text-muted-foreground">File</p>
          <p className="font-mono text-sm text-foreground">{file.file_path}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Coverage</span>
          <span className="text-lg font-semibold text-foreground">
            {file.coverage_percent.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Code lines */}
      <div className="flex-1 overflow-auto font-mono text-xs bg-background">
        <div className="min-w-max">
          {lines.map((text, index) => {
            const lineNumber = index + 1;
            const coverage = coverageByLine.get(lineNumber);
            const isCovered = coverage ? coverage.is_covered : false;
            const issues = issuesByLine.get(lineNumber) ?? [];
            const hasIssues = issues.length > 0;

            const dotColor = coverage
              ? isCovered
                ? "bg-success"
                : "bg-destructive"
              : "bg-muted-foreground/40";

            return (
              <div key={lineNumber} className="group">
                <div
                  className={`flex items-start ${
                    hasIssues ? "bg-warning/5" : ""
                  }`}
                >
                  <span className="w-4 flex items-center justify-center pt-1">
                    <span
                      className={`w-2 h-2 rounded-full ${dotColor}`}
                    ></span>
                  </span>
                  <span className="w-12 px-2 py-0.5 text-right text-muted-foreground select-none">
                    {lineNumber}
                  </span>
                  <pre className="px-3 py-0.5 whitespace-pre text-foreground">
                    {text || "\u00A0"}
                  </pre>
                </div>

                {hasIssues && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="ml-8 mr-4 mb-3 mt-1 rounded-md border border-border bg-card/80 p-3 space-y-2"
                  >
                    {issues.map((issue, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center gap-2">
                          {issue.coverage_type && (
                            <Badge
                              variant="outline"
                              className="text-xs font-mono uppercase"
                            >
                              {issue.coverage_type}
                            </Badge>
                          )}
                          {issue.severity && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wide ${
                                severityColor[issue.severity] ??
                                "bg-info/10 text-info border-info/30"
                              }`}
                            >
                              {issue.severity} severity
                            </span>
                          )}
                        </div>
                        {issue.issue_description && (
                          <p className="text-xs text-foreground">
                            {issue.issue_description}
                          </p>
                        )}
                        {issue.suggestion && (
                          <p className="text-[11px] text-muted-foreground">
                            <span className="font-semibold">Suggestion:</span>{" "}
                            {issue.suggestion}
                          </p>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FileCoverageViewer;


