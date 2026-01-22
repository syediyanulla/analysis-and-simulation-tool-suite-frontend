import { motion } from "framer-motion";
import { FileCode, AlertTriangle, AlertCircle, Info } from "lucide-react";

type CoverageIssue = {
  severity: "high" | "medium" | "low" | string;
};

type CoverageFile = {
  file_path: string;
  coverage_percent: number;
  issues: CoverageIssue[];
};

interface FileHealthTableProps {
  files?: CoverageFile[];
  onSelectFile?: (file: CoverageFile) => void;
  selectedFilePath?: string | null;
}

const FileHealthTable = ({
  files = [],
  onSelectFile,
  selectedFilePath,
}: FileHealthTableProps) => {
  const rows = files.map((file) => {
    const high = file.issues.filter((i) => i.severity === "high").length;
    const medium = file.issues.filter((i) => i.severity === "medium").length;
    const low = file.issues.filter((i) => i.severity === "low").length;

    const ext = file.file_path.split(".").pop() || "";
    const type =
      ext === "py"
        ? "Python"
        : ext === "c" || ext === "cpp"
        ? "C/C++"
        : ext === "h" || ext === "hpp"
        ? "Header"
        : "Other";

    return {
      name: file.file_path,
      type,
      high,
      medium,
      low,
      coverage: file.coverage_percent,
    };
  });

  return (
    <div className="card-elevated h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-border shrink-0">
        <h3 className="font-semibold text-foreground">File Health Overview</h3>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">File</th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                <span className="flex items-center justify-center gap-1">
                  <AlertCircle className="w-4 h-4 text-destructive" /> High
                </span>
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                <span className="flex items-center justify-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-warning" /> Medium
                </span>
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">
                <span className="flex items-center justify-center gap-1">
                  <Info className="w-4 h-4 text-info" /> Low
                </span>
              </th>
              <th className="text-center text-sm font-medium text-muted-foreground px-4 py-3">Coverage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((file, index) => (
              <motion.tr
                key={file.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer ${
                  selectedFilePath === file.name ? "bg-primary/5" : ""
                }`}
                onClick={() => {
                  const original = files.find((f) => f.file_path === file.name);
                  if (original && onSelectFile) {
                    onSelectFile(original);
                  }
                }}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{file.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                      {file.type}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-sm font-medium ${file.high > 0 ? 'severity-high' : 'text-muted-foreground'}`}>
                    {file.high}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-sm font-medium ${file.medium > 0 ? 'severity-medium' : 'text-muted-foreground'}`}>
                    {file.medium}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-sm font-medium ${file.low > 0 ? 'severity-low' : 'text-muted-foreground'}`}>
                    {file.low}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-center">
                    <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${file.coverage >= 80 ? 'bg-success' : file.coverage >= 60 ? 'bg-primary' : 'bg-warning'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${file.coverage}%` }}
                        transition={{ delay: index * 0.05 + 0.3, duration: 0.5 }}
                      />
                    </div>
                    <span className="text-sm font-medium text-foreground w-10">{file.coverage}%</span>
                  </div>
                </td>
              </motion.tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                >
                  No files analyzed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FileHealthTable;
