import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Bug, AlertTriangle, AlertCircle, CheckCircle2, Lightbulb, Zap, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Issue {
  id: string;
  line: number;
  type: "high" | "medium" | "low";
  title: string;
  description: string;
  suggestion: string;
  fixed: boolean;
}

interface FileIssues {
  name: string;
  issues: Issue[];
}

interface IssueSidebarProps {
  onSelectIssue: (issue: Issue | null, fileName: string) => void;
  selectedIssue: Issue | null;
  mode: "coverage" | "analysis";
  analysisId: string | null;
  initialFileIssues?: FileIssues[] | null;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const IssueSidebar = ({
  onSelectIssue,
  selectedIssue,
  mode,
  analysisId,
  initialFileIssues,
}: IssueSidebarProps) => {
  const [expandedFiles, setExpandedFiles] = useState<string[]>(["main.c"]);
  const [fileIssues, setFileIssues] = useState<FileIssues[]>(initialFileIssues ?? []);
  const { toast } = useToast();

  // Keep local state in sync with incoming analysis data, and avoid static mock data.
  useEffect(() => {
    if (initialFileIssues && initialFileIssues.length > 0) {
      setFileIssues(initialFileIssues);
    }
  }, [initialFileIssues]);

  const toggleFile = (fileName: string) => {
    setExpandedFiles((prev) =>
      prev.includes(fileName) ? prev.filter((f) => f !== fileName) : [...prev, fileName]
    );
  };

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "high":
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      case "medium":
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      default:
        return <Bug className="w-4 h-4 text-info" />;
    }
  };

  // Single auto-fix button for all issues in current mode
  const handleAutoFixAll = async () => {
    // Call backend auto-fix endpoints for current mode
    if (analysisId) {
      try {
        const endpoint =
          mode === "coverage"
            ? `/api/auto-fix/coverage/${analysisId}`
            : `/api/auto-fix/code-analysis/${analysisId}`;

        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: "POST",
        });
        if (!res.ok) {
          throw new Error("Failed to apply auto-fix");
        }
        const data = await res.json();

        // Normalize server response into sidebar issue format so UI fully reflects latest state.
        if (mode === "coverage") {
          const files = (data.files || []) as any[];
          const normalized: FileIssues[] = files.map((file) => ({
            name: file.file_path,
            issues: (file.issues || []).map((iss: any, idx: number) => ({
              id: iss.id || `${file.file_path}-${idx}`,
              line: iss.line_number || 1,
              type:
                iss.severity === "high"
                  ? "high"
                  : iss.severity === "medium"
                  ? "medium"
                  : "low",
              title: iss.coverage_type
                ? `${iss.coverage_type} coverage issue`
                : "Coverage issue",
              description: iss.issue_description || "",
              suggestion: iss.suggestion || "",
              // Treat backend auto_fixed flag as "fixed" in the UI.
              fixed: Boolean(iss.auto_fixed),
            })),
          }));
          setFileIssues(normalized);
        } else {
          const files = (data.files || []) as any[];
          const normalized: FileIssues[] = files.map((file) => ({
            name: file.file_path,
            issues: (file.issues || []).map((iss: any, idx: number) => ({
              id: iss.id || `${file.file_path}-${idx}`,
              line: iss.line_number || 1,
              type:
                iss.severity === "high"
                  ? "high"
                  : iss.severity === "medium"
                  ? "medium"
                  : "low",
              title:
                iss.issue_type === "compiler"
                  ? "Compiler error"
                  : iss.issue_type === "linter"
                  ? "Linter issue"
                  : "Static analysis issue",
              description: iss.message || "",
              suggestion: iss.rule ? `Rule: ${iss.rule}` : "",
              fixed: false,
            })),
          }));
          setFileIssues(normalized);
        }

        toast({
          title: "Auto-fix applied",
          description:
            mode === "coverage"
              ? "Coverage issues have been auto-fixed for this analysis."
              : "Static / linter / compiler issues have been auto-fixed.",
        });
      } catch (err) {
        console.error(err);
        toast({
          title: "Auto-fix failed",
          description: "There was a problem talking to the backend.",
          variant: "destructive",
        });
      }
    } else {
        toast({
          title: "Fix Applied Locally",
          description: "Issues marked as fixed (no analysis id in URL).",
        });
    }
  };

  const handleRecheck = async () => {
    if (!analysisId) {
      toast({
        title: "Rechecking Code",
        description: "No analysis id found; using local state only.",
      });
      return;
    }

    try {
      if (mode === "coverage") {
        const res = await fetch(`${API_BASE_URL}/api/analysis/${analysisId}`);
        if (!res.ok) throw new Error("Failed to re-run coverage analysis");
        const data = await res.json();

        const files = (data.files || []) as any[];
        const normalized: FileIssues[] = files.map((file) => ({
          name: file.file_path,
          issues: (file.issues || []).map((iss: any, idx: number) => ({
            id: iss.id || `${file.file_path}-${idx}`,
            line: iss.line_number || 1,
            type:
              iss.severity === "high"
                ? "high"
                : iss.severity === "medium"
                ? "medium"
                : "low",
            title: iss.coverage_type
              ? `${iss.coverage_type} coverage issue`
              : "Coverage issue",
            description: iss.issue_description || "",
            suggestion: iss.suggestion || "",
            fixed: Boolean(iss.auto_fixed),
          })),
        }));
        setFileIssues(normalized);

        const remaining = normalized.reduce(
          (sum, f) => sum + f.issues.filter((i) => !i.fixed).length,
          0
        );

        toast({
          title: "Recheck complete",
          description:
            remaining === 0
              ? "No remaining coverage issues."
              : "Coverage analysis re-ran successfully.",
        });
      } else {
        const res = await fetch(`${API_BASE_URL}/api/code-analysis/${analysisId}`);
        if (!res.ok) throw new Error("Failed to re-run code analysis");
        const data = await res.json();

        const files = (data.files || []) as any[];
        const normalized: FileIssues[] = files.map((file) => ({
          name: file.file_path,
          issues: (file.issues || []).map((iss: any, idx: number) => ({
            id: iss.id || `${file.file_path}-${idx}`,
            line: iss.line_number || 1,
            type:
              iss.severity === "high"
                ? "high"
                : iss.severity === "medium"
                ? "medium"
                : "low",
            title:
              iss.issue_type === "compiler"
                ? "Compiler error"
                : iss.issue_type === "linter"
                ? "Linter issue"
                : "Static analysis issue",
            description: iss.message || "",
            suggestion: iss.rule ? `Rule: ${iss.rule}` : "",
            fixed: false,
          })),
        }));
        setFileIssues(normalized);

        const remaining = normalized.reduce(
          (sum, f) => sum + f.issues.length,
          0
        );

        toast({
          title: "Recheck complete",
          description:
            remaining === 0
              ? "No remaining code analysis issues."
              : "Code analysis re-ran successfully.",
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Recheck failed",
        description: "Could not re-run analysis; please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-full flex flex-col bg-card border-r border-border overflow-y-auto">
      <div className="p-4 border-b border-border">
        <div>
          <h3 className="font-semibold text-foreground">
            {mode === "coverage" ? "Coverage Gaps" : "Static Analysis Issues"}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {fileIssues.reduce((acc, f) => acc + f.issues.filter((i) => !i.fixed).length, 0)} issues remaining
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {fileIssues.map((file, fileIndex) => (
          <div key={file.name} className="border-b border-border">
            <button
              onClick={() => toggleFile(file.name)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{file.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                  {file.issues.filter(i => !i.fixed).length}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-muted-foreground transition-transform ${
                  expandedFiles.includes(file.name) ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {expandedFiles.includes(file.name) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {file.issues.map((issue, issueIndex) => (
                    <motion.div
                      key={issue.id}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: issueIndex * 0.05 }}
                    >
                      <div
                        onClick={() => onSelectIssue(issue, file.name)}
                        className={`mx-2 mb-2 issue-card ${
                          selectedIssue?.id === issue.id ? "issue-card-selected" : ""
                        } ${issue.fixed ? "border-success/30 bg-success/5" : ""}`}
                      >
                        <div className="flex items-start gap-2">
                          {issue.fixed ? (
                            <CheckCircle2 className="w-4 h-4 text-success mt-0.5" />
                          ) : (
                            getIssueIcon(issue.type)
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${issue.fixed ? 'text-success' : 'text-foreground'}`}>
                                {issue.title}
                              </span>
                              {issue.fixed && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-success/20 text-success">
                                  Fixed
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">Line {issue.line}</span>
                          </div>
                        </div>

                        {selectedIssue?.id === issue.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-4 space-y-3"
                          >
                            <div>
                              <p className="text-sm text-muted-foreground">{issue.description}</p>
                            </div>

                            <div className={`fix-suggestion ${issue.fixed ? "border-success/30 bg-success/10" : ""}`}>
                              <div className="flex items-center gap-2 mb-2">
                                <Lightbulb className="w-4 h-4 text-success" />
                                <span className="text-sm font-medium text-success">
                                  {issue.fixed ? 'Applied Fix' : 'Recommended Fix'}
                                </span>
                              </div>
                              <code className="text-xs text-foreground bg-background px-2 py-1 rounded block overflow-x-auto">
                                {issue.suggestion}
                              </code>
                            </div>

                            {issue.fixed && (
                              <div className="flex items-center gap-2 p-2 bg-success/10 rounded-lg">
                                <CheckCircle2 className="w-4 h-4 text-success" />
                                <span className="text-sm text-success font-medium">
                                  This issue has been resolved
                                </span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IssueSidebar;
export type { Issue };
