import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { AnalysisFile, AnalysisIssue } from "./AnalysisFileTable";

interface AnalysisCodeViewerProps {
  file: AnalysisFile | null;
}

const typeLabel: Record<string, string> = {
  static: "Static Analysis",
  linter: "Linter",
  compiler: "Compiler",
};

const typeColor: Record<string, string> = {
  static: "bg-warning/10 text-warning border-warning/40",
  linter: "bg-info/10 text-info border-info/40",
  compiler: "bg-destructive/10 text-destructive border-destructive/40",
};

const severityColor: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/40",
  medium: "bg-warning/10 text-warning border-warning/40",
  low: "bg-info/10 text-info border-info/40",
};

const AnalysisCodeViewer = ({ file }: AnalysisCodeViewerProps) => {
  if (!file) {
    return (
      <div className="card-elevated p-6 flex items-center justify-center h-full">
        <p className="text-muted-foreground text-sm">
          Select a file from the table to view static analysis issues.
        </p>
      </div>
    );
  }

  const lines = file.file_content?.split("\n") ?? [];

  const issuesByLine = new Map<number, AnalysisIssue[]>();
  file.issues?.forEach((issue) => {
    const line = issue.line_number ?? 1;
    const existing = issuesByLine.get(line) ?? [];
    existing.push(issue);
    issuesByLine.set(line, existing);
  });

  return (
    <div className="card-elevated h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div>
          <p className="text-sm text-muted-foreground">File</p>
          <p className="font-mono text-sm text-foreground">{file.file_path}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Static: {file.static_issues}</span>
          <span>Linter: {file.linter_issues}</span>
          <span>Compiler: {file.compiler_issues}</span>
        </div>
      </div>

      {/* Code + issues */}
      <div className="flex-1 overflow-auto font-mono text-xs bg-background">
        <div className="min-w-max">
          {lines.map((text, index) => {
            const lineNumber = index + 1;
            const issues = issuesByLine.get(lineNumber) ?? [];
            const hasIssues = issues.length > 0;

            const sideBarColor =
              issues.find((i) => i.issue_type === "compiler") !== undefined
                ? "bg-destructive"
                : issues.find((i) => i.issue_type === "static") !== undefined
                ? "bg-warning"
                : issues.find((i) => i.issue_type === "linter") !== undefined
                ? "bg-info"
                : "bg-muted-foreground/40";

            return (
              <div key={lineNumber} className="group">
                <div
                  className={`flex items-start ${
                    hasIssues ? "bg-muted/40" : ""
                  }`}
                >
                  <span className="w-1 h-full">
                    <span className={`block w-1 h-full ${sideBarColor}`} />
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
                    {issues.map((issue) => (
                      <div key={issue.id} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`text-[10px] uppercase tracking-wide ${
                              typeColor[issue.issue_type] ??
                              "bg-info/10 text-info border-info/40"
                            }`}
                          >
                            {typeLabel[issue.issue_type] ??
                              issue.issue_type.toUpperCase()}
                          </Badge>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wide ${
                              severityColor[issue.severity] ??
                              "bg-info/10 text-info border-info/40"
                            }`}
                          >
                            {issue.severity} severity
                          </span>
                          {issue.rule && (
                            <span className="text-[10px] font-mono text-muted-foreground">
                              {issue.rule}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-foreground">{issue.message}</p>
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

export default AnalysisCodeViewer;


