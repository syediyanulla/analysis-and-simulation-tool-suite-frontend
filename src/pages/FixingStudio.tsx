import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Target, Bug, ArrowRight, Zap, RotateCcw, Loader2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import IssueSidebar, { Issue } from "@/components/IssueSidebar";
import CodeEditor from "@/components/CodeEditor";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const FixingStudio = () => {
  const [mode, setMode] = useState<"coverage" | "analysis">("analysis");
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get("analysisId");
  const navigate = useNavigate();
  
  // Loading states
  const [isRetryLoading, setIsRetryLoading] = useState(false);
  const [isAutoFixing, setIsAutoFixing] = useState(false);
  const [fixingIssueId, setFixingIssueId] = useState<string | null>(null); // Track specific issue being fixed
  
  const [canProceed, setCanProceed] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch coverage analysis
  const { data: coverageData } = useQuery({
    queryKey: ["coverage-analysis", analysisId],
    enabled: !!analysisId,
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/analysis/${analysisId}`);
      if (!res.ok) throw new Error("Failed to fetch coverage analysis");
      return res.json();
    },
  });

  // Fetch code analysis
  const { data: codeAnalysisData } = useQuery({
    queryKey: ["code-analysis", analysisId],
    enabled: !!analysisId,
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/code-analysis/${analysisId}`);
      if (!res.ok) throw new Error("Failed to fetch code analysis");
      return res.json();
    },
  });

  // Process Issues with Index tracking for the backend
  const coverageFileIssues = useMemo(() => {
    if (!coverageData?.files) return null;
    return coverageData.files.map((file: any) => ({
      name: file.file_path,
      issues: (file.issues || []).map((iss: any, idx: number) => ({
        id: iss.id || `${file.file_path}-${idx}`,
        backendIndex: idx, // Store index for backend reference
        line: iss.line_number || 1,
        type: iss.severity === "high" ? "high" : iss.severity === "medium" ? "medium" : "low",
        title: iss.coverage_type ? `${iss.coverage_type} coverage issue` : "Coverage issue",
        description: iss.issue_description || "",
        suggestion: iss.suggestion || "",
        fixed: Boolean(iss.auto_fixed),
      })),
    }));
  }, [coverageData]);

  const analysisFileIssues = useMemo(() => {
    if (!codeAnalysisData?.files) return null;
    return codeAnalysisData.files.map((file: any) => ({
      name: file.file_path,
      issues: (file.issues || []).map((iss: any, idx: number) => ({
        id: iss.id || `${file.file_path}-${idx}`,
        backendIndex: idx, // Store index for backend reference
        line: iss.line_number || 1,
        type: iss.severity === "high" ? "high" : iss.severity === "medium" ? "medium" : "low",
        title: iss.issue_type === "compiler" ? "Compiler error" : iss.issue_type === "linter" ? "Linter issue" : "Static analysis issue",
        description: iss.message || "",
        suggestion: iss.rule ? `Rule: ${iss.rule}` : "",
        fixed: false,
      })),
    }));
  }, [codeAnalysisData]);

  const fileContents = useMemo(() => {
    const map: Record<string, string> = {};
    if (coverageData?.files) {
      coverageData.files.forEach((f: any) => { if (f.file_path && f.file_content) map[f.file_path] = f.file_content; });
    }
    if (codeAnalysisData?.files) {
      codeAnalysisData.files.forEach((f: any) => { if (f.file_path && f.file_content && !map[f.file_path]) map[f.file_path] = f.file_content; });
    }
    return map;
  }, [coverageData, codeAnalysisData]);

  useEffect(() => {
    if (!selectedFileName && Object.keys(fileContents).length > 0) {
      setSelectedFileName(Object.keys(fileContents)[0]);
    }
  }, [fileContents, selectedFileName]);

  const handleSelectIssue = (issue: Issue | null, fileName: string) => {
    setSelectedIssue(issue);
    setSelectedFileName(fileName);
  };

  const refreshData = async () => {
    if (mode === "coverage") {
      await queryClient.invalidateQueries({ queryKey: ["coverage-analysis", analysisId] });
    } else {
      await queryClient.invalidateQueries({ queryKey: ["code-analysis", analysisId] });
    }
  };

  const handleFixSingleIssue = async () => {
    if (!analysisId || !selectedIssue || !selectedFileName) return;
    
    // We need the original index. Since Issue type in sidebar might not have backendIndex, 
    // we cast or find it.
    const issueIndex = (selectedIssue as any).backendIndex;

    if (issueIndex === undefined) {
      toast({ title: "Error", description: "Cannot identify issue index.", variant: "destructive" });
      return;
    }

    setFixingIssueId(selectedIssue.id);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auto-fix/single`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          filePath: selectedFileName,
          issueIndex: issueIndex,
          mode: mode
        })
      });

      if (!res.ok) throw new Error("Failed to fix issue");

      toast({
        title: "Issue Fixed",
        description: "AI has applied a fix for the selected issue.",
      });
      
      await refreshData();
      
    } catch (error) {
      console.error(error);
      toast({
        title: "Fix Failed",
        description: "Could not apply fix.",
        variant: "destructive",
      });
    } finally {
      setFixingIssueId(null);
    }
  };

  const handleAutoFixAll = async () => {
    if (!analysisId) return;
    setIsAutoFixing(true);
    try {
      const endpoint = mode === "coverage" ? `/api/auto-fix/coverage/${analysisId}` : `/api/auto-fix/code-analysis/${analysisId}`;
      const res = await fetch(`${API_BASE_URL}${endpoint}`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to apply auto-fix");
      toast({ title: "AI Auto-fix Applied", description: "AI agent has attempted to resolve issues." });
      await refreshData();
    } catch (err) {
      toast({ title: "Auto-fix failed", variant: "destructive" });
    } finally {
      setIsAutoFixing(false);
    }
  };

  const handleProceed = () => {
    if (!analysisId || !canProceed) return;
    navigate(`/simulation?analysisId=${encodeURIComponent(analysisId)}`);
  };

  const handleRetry = async () => {
    if (!analysisId) {
      toast({ title: "Rechecking Code", description: "No analysis id found." });
      return;
    }

    setIsRetryLoading(true);
    setCanProceed(false);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      if (mode === "coverage") {
        await queryClient.invalidateQueries({ queryKey: ["coverage-analysis", analysisId] });
        const data = await queryClient.fetchQuery({
          queryKey: ["coverage-analysis", analysisId],
          queryFn: async () => {
            const res = await fetch(`${API_BASE_URL}/api/analysis/${analysisId}`);
            if (!res.ok) throw new Error("Failed to re-run coverage analysis");
            return res.json();
          },
        });

        const remaining = (data.files || []).reduce(
          (sum: number, f: any) =>
            sum + (f.issues || []).filter((i: any) => !i.auto_fixed).length,
          0
        );

        toast({
          title: "Recheck complete",
          description: remaining === 0 ? "No remaining coverage issues." : `Coverage analysis complete. ${remaining} issues remaining.`,
        });

        if (remaining === 0) setCanProceed(true);
      } else {
        await queryClient.invalidateQueries({ queryKey: ["code-analysis", analysisId] });
        const data = await queryClient.fetchQuery({
          queryKey: ["code-analysis", analysisId],
          queryFn: async () => {
            const res = await fetch(`${API_BASE_URL}/api/code-analysis/${analysisId}`);
            if (!res.ok) throw new Error("Failed to re-run code analysis");
            return res.json();
          },
        });

        const remaining = (data.files || []).reduce(
          (sum: number, f: any) => sum + (f.issues || []).length,
          0
        );

        toast({
          title: "Recheck complete",
          description: remaining === 0 ? "No remaining code analysis issues." : `Code analysis complete. ${remaining} issues remaining.`,
        });

        if (remaining === 0) setCanProceed(true);
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Recheck failed", description: "Could not re-run analysis.", variant: "destructive" });
    } finally {
      setIsRetryLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-background">
      {/* Top Bar */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between px-6 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-foreground">Fixing Studio</h1>
          <span className="text-sm text-muted-foreground">• {mode === "coverage" ? "Coverage Gaps" : "Static Errors"} Mode</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-border overflow-hidden">
            <button onClick={() => setMode("coverage")} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${mode === "coverage" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}>
              <Target className="w-4 h-4" /> Fix Coverage
            </button>
            <button onClick={() => setMode("analysis")} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${mode === "analysis" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}>
              <Bug className="w-4 h-4" /> Fix Static
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" disabled={!analysisId || isAutoFixing} onClick={handleAutoFixAll}>
              {isAutoFixing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Zap className="w-4 h-4 mr-1 text-yellow-500" />}
              Fix All
            </Button>
            <Button size="sm" variant="outline" disabled={!analysisId || isRetryLoading} onClick={handleRetry}>
              <RotateCcw className={`w-4 h-4 mr-1 ${isRetryLoading ? 'animate-spin' : ''}`} /> Retry
            </Button>
          </div>
          <Button size="sm" onClick={handleProceed} disabled={!analysisId || !canProceed}>
            Proceed <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-[400px] flex-shrink-0 overflow-hidden border-r border-border">
          <IssueSidebar
            onSelectIssue={handleSelectIssue}
            selectedIssue={selectedIssue}
            mode={mode}
            analysisId={analysisId}
            initialFileIssues={mode === "coverage" ? coverageFileIssues ?? undefined : analysisFileIssues ?? undefined}
          />
        </motion.div>

        {/* Right Panel */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex-1 flex flex-col overflow-hidden">
          
          {/* Issue Header Bar (New Addition) */}
          <div className="px-4 py-2 border-b border-border bg-card/50 flex items-center justify-between min-h-[50px]">
            {selectedIssue ? (
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className={`w-2 h-2 rounded-full ${selectedIssue.type === 'high' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                  <span className="font-medium truncate text-sm">{selectedIssue.title}</span>
                  <span className="text-xs text-muted-foreground font-mono">Line {selectedIssue.line}</span>
                </div>
                
                <Button 
                  size="sm" 
                  onClick={handleFixSingleIssue} 
                  disabled={fixingIssueId === selectedIssue.id || selectedIssue.fixed}
                  className={selectedIssue.fixed ? "bg-green-600 hover:bg-green-700 text-white" : ""}
                >
                  {fixingIssueId === selectedIssue.id ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                      Fixing...
                    </>
                  ) : selectedIssue.fixed ? (
                    <>Fixed ✓</>
                  ) : (
                    <>
                      <Wrench className="w-3 h-3 mr-2" />
                      Fix This Issue
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">Select an issue from the sidebar to view and fix.</span>
            )}
          </div>

          {/* Code Editor */}
          <div className="flex-1 overflow-hidden p-4">
            <CodeEditor
              selectedIssue={selectedIssue}
              fileName={selectedFileName}
              code={fileContents[selectedFileName]}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FixingStudio;