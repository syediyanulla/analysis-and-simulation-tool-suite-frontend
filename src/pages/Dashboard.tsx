import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import {
  FileCode,
  AlertCircle,
  AlertTriangle,
  Info,
  TrendingUp,
  Target,
  Layers,
  GitBranch,
  Route,
  ToggleLeft,
  Repeat,
  FunctionSquare,
} from "lucide-react";
import CoverageGauge from "@/components/CoverageGauge";
import FileHealthTable from "@/components/FileHealthTable";
import FileCoverageViewer from "@/components/FileCoverageViewer";
import AnalysisFileTable, {
  AnalysisFile,
  AnalysisIssue,
} from "@/components/AnalysisFileTable";
import AnalysisCodeViewer from "@/components/AnalysisCodeViewer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type CoverageIssue = {
  severity: "high" | "medium" | "low" | string;
  coverage_type?: string;
  line_number?: number;
  issue_description?: string;
  suggestion?: string;
};

type CoverageFile = {
  file_path: string;
  coverage_percent: number;
  issues: CoverageIssue[];
  line_coverage: { line_number: number; is_covered: boolean }[];
  file_content: string;
};

type CoverageAnalysis = {
  analysis: {
    id: string;
    project_name: string;
    language: string;
    total_files: number;
    overall_coverage_percent: number;
    created_at: string;
  };
  files: CoverageFile[];
};

type CodeAnalysisResult = {
  analysis_id: string;
  files: AnalysisFile[];
  summary: {
    total_files: number;
    total_static_issues: number;
    total_linter_issues: number;
    total_compiler_issues: number;
  };
};

const buildSeverityData = (files: CoverageFile[]) => {
  let high = 0;
  let medium = 0;
  let low = 0;

  files.forEach((file) => {
    file.issues.forEach((issue) => {
      if (issue.severity === "high") high += 1;
      else if (issue.severity === "medium") medium += 1;
      else if (issue.severity === "low") low += 1;
    });
  });

  return [
    { name: "High", value: high, color: "hsl(var(--destructive))" },
    { name: "Medium", value: medium, color: "hsl(var(--warning))" },
    { name: "Low", value: low, color: "hsl(var(--info))" },
  ];
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<"coverage" | "analysis">("coverage");
  const [selectedFile, setSelectedFile] = useState<CoverageFile | null>(null);
  const [selectedAnalysisFile, setSelectedAnalysisFile] =
    useState<AnalysisFile | null>(null);

  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get("analysisId");
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery<CoverageAnalysis>({
    queryKey: ["coverage-analysis", analysisId],
    enabled: !!analysisId,
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/analysis/${analysisId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch analysis");
      }
      return res.json();
    },
  });

  const analysis = data?.analysis;
  const files = data?.files ?? [];
  const severityData = buildSeverityData(files);

  const totalLoc = files.reduce((sum, f) => {
    // line_coverage contains only executable lines; still a reasonable proxy for LOC
    return sum + (f.line_coverage?.length || 0);
  }, 0);

  const branchCount = files.reduce(
    (sum, f) => sum + f.issues.filter((i) => i.coverage_type === "branch").length,
    0
  );
  const pathCount = files.reduce(
    (sum, f) => sum + f.issues.filter((i) => i.coverage_type === "path").length,
    0
  );
  const conditionCount = files.reduce(
    (sum, f) => sum + f.issues.filter((i) => i.coverage_type === "condition").length,
    0
  );
  const loopCount = files.reduce(
    (sum, f) => sum + f.issues.filter((i) => i.coverage_type === "loop").length,
    0
  );
  const functionCount = files.reduce(
    (sum, f) => sum + f.issues.filter((i) => i.coverage_type === "function").length,
    0
  );

  // Auto-select first file when data loads
  if (!selectedFile && files.length > 0) {
    setSelectedFile(files[0]);
  }

  const {
    data: codeAnalysis,
    isLoading: isCodeAnalysisLoading,
    isError: isCodeAnalysisError,
  } = useQuery<CodeAnalysisResult>({
    queryKey: ["code-analysis", analysisId],
    enabled: !!analysisId && activeTab === "analysis",
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/code-analysis/${analysisId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch code analysis");
      }
      return res.json();
    },
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Analytics Dashboard
            </h1>
            {!analysisId && (
              <p className="text-muted-foreground">
                No analysis selected. Upload a project from the landing page to
                start.
              </p>
            )}
            {analysisId && isLoading && (
              <p className="text-muted-foreground">
                Loading coverage data for analysis {analysisId}...
              </p>
            )}
            {analysisId && !isLoading && isError && (
              <p className="text-destructive">
                Failed to load analysis. Please try uploading again.
              </p>
            )}
            {analysisId && !isLoading && !isError && analysis && (
              <p className="text-muted-foreground">
                Project{" "}
                <span className="font-medium">{analysis.project_name}</span> •{" "}
                {analysis.total_files} files scanned • Language:{" "}
                {analysis.language}
              </p>
            )}
          </div>

          {analysisId && (
            <div className="flex gap-2">
              <button
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium shadow-sm hover:bg-primary/90"
                onClick={() =>
                  navigate(`/studio?analysisId=${encodeURIComponent(analysisId)}`)
                }
              >
                Open Fixing Studio
              </button>
            </div>
          )}
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8">
          {[
            { id: "coverage", label: "Code Coverage", icon: Target },
            { id: "analysis", label: "Code Analysis", icon: AlertCircle },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "coverage" | "analysis")}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-card text-muted-foreground hover:bg-muted border border-border"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Coverage Tab */}
        {activeTab === "coverage" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {analysisId && isLoading && (
              <p className="text-muted-foreground">Preparing coverage metrics...</p>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="kpi-card flex flex-col items-center justify-center py-8"
              >
                <CoverageGauge
                  percentage={analysis?.overall_coverage_percent ?? 0}
                  label="Overall Coverage"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="kpi-card"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
                    <FileCode className="w-5 h-5 text-info" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lines of Code</p>
                    <p className="text-3xl font-bold text-foreground">
                      {totalLoc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-success">
                  <TrendingUp className="w-4 h-4" />
                  <span>Simulated improvement over previous scan</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="kpi-card"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Files Analyzed</p>
                    <p className="text-3xl font-bold text-foreground">
                      {analysis?.total_files ?? 0}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs px-2 py-1 rounded-full bg-info/10 text-info">8 C/C++</span>
                  <span className="text-xs px-2 py-1 rounded-full bg-success/10 text-success">4 Python</span>
                </div>
              </motion.div>
            </div>

            {/* Detailed Metrics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="card-elevated p-6"
              >
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-primary" />
                  Logic Coverage
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Branch", value: branchCount, icon: GitBranch, color: "primary" },
                    { label: "Path", value: pathCount, icon: Route, color: "info" },
                    { label: "Condition", value: conditionCount, icon: ToggleLeft, color: "warning" },
                  ].map((metric) => (
                    <div key={metric.label} className="text-center p-4 rounded-lg bg-muted/50">
                      <metric.icon className={`w-5 h-5 mx-auto mb-2 text-${metric.color}`} />
                      <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                      <p className="text-xs text-muted-foreground">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="card-elevated p-6"
              >
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary" />
                  Structural Coverage
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Loop", value: loopCount, icon: Repeat },
                    { label: "Function", value: functionCount, icon: FunctionSquare },
                  ].map((metric) => (
                    <div key={metric.label} className="text-center p-4 rounded-lg bg-muted/50">
                      <metric.icon className="w-5 h-5 mx-auto mb-2 text-primary" />
                      <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                      <p className="text-xs text-muted-foreground">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* File Health Table */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[520px]">
              <FileHealthTable
                files={files}
                selectedFilePath={selectedFile?.file_path ?? null}
                onSelectFile={(file) => setSelectedFile(file)}
              />
              <FileCoverageViewer file={selectedFile} />
            </div>
          </motion.div>
        )}

        {/* Analysis Tab */}
        {activeTab === "analysis" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {analysisId && isCodeAnalysisLoading && (
              <p className="text-muted-foreground">Running static code analysis...</p>
            )}
            {analysisId && !isCodeAnalysisLoading && isCodeAnalysisError && (
              <p className="text-destructive">
                Failed to load code analysis. Try reloading the page.
              </p>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="kpi-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Static Issues</p>
                      <p className="text-3xl font-bold text-foreground">
                        {codeAnalysis?.summary.total_static_issues ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="kpi-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-info/10 flex items-center justify-center">
                      <Info className="w-6 h-6 text-info" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Linter Issues</p>
                      <p className="text-3xl font-bold text-foreground">
                        {codeAnalysis?.summary.total_linter_issues ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
                className="kpi-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-destructive" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Compiler Issues</p>
                      <p className="text-3xl font-bold text-foreground">
                        {codeAnalysis?.summary.total_compiler_issues ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
                </motion.div>
            </div>

            {/* Files + code viewer */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[520px]">
              <AnalysisFileTable
                files={codeAnalysis?.files ?? []}
                selectedFilePath={selectedAnalysisFile?.file_path ?? null}
                onSelectFile={(file) => setSelectedAnalysisFile(file)}
              />
              <AnalysisCodeViewer file={selectedAnalysisFile} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
