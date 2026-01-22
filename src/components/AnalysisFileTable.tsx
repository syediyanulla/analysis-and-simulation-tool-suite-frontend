import { motion } from "framer-motion";
import { FileCode, Bug, AlertTriangle, AlertOctagon } from "lucide-react";

export type AnalysisIssue = {
  id: string;
  file_path: string;
  line_number?: number;
  issue_type: "static" | "linter" | "compiler" | string;
  rule?: string;
  message: string;
  severity: "high" | "medium" | "low" | string;
};

export type AnalysisFile = {
  file_path: string;
  language: string;
  static_issues: number;
  linter_issues: number;
  compiler_issues: number;
  issues: AnalysisIssue[];
  file_content: string;
};

interface AnalysisFileTableProps {
  files?: AnalysisFile[];
  onSelectFile?: (file: AnalysisFile) => void;
  selectedFilePath?: string | null;
}

const AnalysisFileTable = ({
  files = [],
  onSelectFile,
  selectedFilePath,
}: AnalysisFileTableProps) => {
  return (
    <div className="card-elevated h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-border shrink-0">
        <h3 className="font-semibold text-foreground">Static Analysis Files</h3>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                File
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                Static
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                Linter
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                Compiler
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map((file, index) => (
              <motion.tr
                key={file.file_path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer ${
                  selectedFilePath === file.file_path ? "bg-primary/5" : ""
                }`}
                onClick={() => onSelectFile?.(file)}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-foreground truncate max-w-[260px]">
                      {file.file_path}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                      {file.language}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      file.static_issues > 0
                        ? "bg-warning/10 text-warning"
                        : "text-muted-foreground"
                    }`}
                  >
                    <Bug className="w-3 h-3" />
                    {file.static_issues}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      file.linter_issues > 0
                        ? "bg-info/10 text-info"
                        : "text-muted-foreground"
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3" />
                    {file.linter_issues}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      file.compiler_issues > 0
                        ? "bg-destructive/10 text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    <AlertOctagon className="w-3 h-3" />
                    {file.compiler_issues}
                  </span>
                </td>
              </motion.tr>
            ))}
            {files.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                >
                  No analysis results yet. Upload a project and run coverage first.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AnalysisFileTable;


