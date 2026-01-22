import { motion } from "framer-motion";
import type { Issue } from "./IssueSidebar";

interface CodeEditorProps {
  selectedIssue: Issue | null;
  fileName: string;
  code?: string;
}

const CodeEditor = ({ selectedIssue, fileName, code }: CodeEditorProps) => {
  // Use real code from uploads, show placeholder if no code available
  const effectiveCode = code && code.length > 0 ? code : "";
  const lines = effectiveCode ? effectiveCode.split("\n") : [];

  return (
    <div className="h-full flex flex-col bg-foreground rounded-lg overflow-hidden">
      {/* Editor Header */}
      <div className="flex items-center px-4 py-2 bg-foreground border-b border-muted-foreground/20">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-warning/80" />
            <div className="w-3 h-3 rounded-full bg-success/80" />
          </div>
          <span className="ml-4 text-sm text-background/70 font-mono">{fileName || "No file selected"}</span>
        </div>
      </div>

      {/* Code Content */}
      <div className="flex-1 overflow-auto font-mono text-sm scrollbar-thin">
        {effectiveCode ? (
          <div className="min-w-max">
            {lines.map((line, index) => {
              const lineNum = index + 1;
              const isHighlighted = selectedIssue?.line === lineNum;

              return (
                <motion.div
                  key={index}
                  animate={{
                    backgroundColor: isHighlighted ? "rgba(251, 191, 36, 0.2)" : "transparent",
                  }}
                  className={`flex ${isHighlighted ? "border-l-4 border-primary" : ""}`}
                >
                  <span className="w-12 px-2 py-0.5 text-right text-background/40 select-none bg-foreground/80 shrink-0">
                    {lineNum}
                  </span>
                  <pre 
                    className="px-4 py-0.5 text-background/90 whitespace-pre"
                    dangerouslySetInnerHTML={{ __html: highlightSyntax(line, fileName) }}
                  />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">No code available. Select a file from the sidebar.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const highlightSyntax = (line: string, fileName: string = "") => {
  // Detect language from file extension
  const isPython = fileName.endsWith('.py');
  const isC = fileName.match(/\.(c|cpp|h|hpp)$/);
  
  // Common keywords for both languages
  const cKeywords = /(#include|#define|typedef|struct|static|volatile|const|return|if|else|while|for|void|int|char|float|double|uint8_t|uint32_t|size_t|bool|true|false|NULL)/g;
  const pythonKeywords = /\b(def|class|import|from|as|if|elif|else|for|while|try|except|finally|with|return|yield|lambda|and|or|not|in|is|None|True|False|pass|break|continue|raise|assert|async|await)\b/g;
  
  let highlighted = line;
  
  // Highlight keywords based on language
  if (isPython) {
    highlighted = highlighted.replace(pythonKeywords, '<span class="text-info">$1</span>');
  } else if (isC) {
    highlighted = highlighted.replace(cKeywords, '<span class="text-info">$1</span>');
  } else {
    // Fallback: try both
    highlighted = highlighted.replace(pythonKeywords, '<span class="text-info">$1</span>');
    highlighted = highlighted.replace(cKeywords, '<span class="text-info">$1</span>');
  }
  
  // String literals (works for both)
  highlighted = highlighted.replace(/(".*?"|'.*?')/g, '<span class="text-success">$1</span>');
  
  // Comments
  highlighted = highlighted.replace(/(\/\/.*$|\#.*$)/g, '<span class="text-muted-foreground">$1</span>');
  
  // Numbers
  highlighted = highlighted.replace(/\b(\d+)\b/g, '<span class="text-warning">$1</span>');
  
  return highlighted;
};

export default CodeEditor;
