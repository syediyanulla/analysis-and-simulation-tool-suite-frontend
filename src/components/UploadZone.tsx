import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileCode, Folder, CheckCircle, Loader2, FileArchive } from "lucide-react";

interface UploadZoneProps {
  onUploadComplete: (analysisId: string) => void;
}

interface UploadedFile {
  name: string;
  size: number;
  type: string;
}

const UploadZone = ({ onUploadComplete }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPhase, setUploadPhase] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const phases = [
    "Scanning project structure...",
    "Analyzing C/C++ source files...",
    "Running static analysis...",
    "Generating coverage report...",
    "Building metrics dashboard...",
  ];

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const processedFiles: UploadedFile[] = fileArray.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type || 'unknown',
    }));
    setUploadedFiles(processedFiles);
    setError(null);
    startUpload(processedFiles, fileArray);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const items = e.dataTransfer.items;
    const files: File[] = [];
    
    // Handle both files and folders
    const processEntry = async (entry: FileSystemEntry): Promise<void> => {
      if (entry.isFile) {
        const fileEntry = entry as FileSystemFileEntry;
        return new Promise((resolve) => {
          fileEntry.file((file) => {
            files.push(file);
            resolve();
          });
        });
      } else if (entry.isDirectory) {
        const dirEntry = entry as FileSystemDirectoryEntry;
        const reader = dirEntry.createReader();
        return new Promise((resolve) => {
          reader.readEntries(async (entries) => {
            for (const e of entries) {
              await processEntry(e);
            }
            resolve();
          });
        });
      }
    };

    const processAllItems = async () => {
      const entries: FileSystemEntry[] = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i].webkitGetAsEntry();
        if (entry) {
          entries.push(entry);
        }
      }
      
      for (const entry of entries) {
        await processEntry(entry);
      }
      
      if (files.length > 0) {
        processFiles(files);
      }
    };

    processAllItems();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleClick = () => {
    // Show a simple dialog to choose upload type
    const choice = window.confirm(
      "Click OK to select a folder, or Cancel to select individual files/zip"
    );
    if (choice) {
      folderInputRef.current?.click();
    } else {
      fileInputRef.current?.click();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const startUpload = async (files: UploadedFile[], rawFiles: File[]) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

    setIsUploading(true);
    setUploadProgress(10);
    setUploadPhase(phases[0]);
    setError(null);

    try {
      const formData = new FormData();

      // Always send files under the `files` field so backend handles
      // single source files, zips, and full folders consistently.
      rawFiles.forEach((file) => {
        // Preserve folder structure when available
        // @ts-ignore - webkitRelativePath exists on File when using directory upload
        const relativePath = file.webkitRelativePath || file.name;
        formData.append("files", file, relativePath);
      });

      setUploadPhase("Uploading project archive...");

      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Upload failed");
      }

      setUploadProgress(70);
      setUploadPhase("Running coverage analysis...");

      const data = await response.json();
      if (!data.analysis_id) {
        throw new Error("No analysis ID returned from server");
      }

      setUploadProgress(100);
      setUploadPhase("Building metrics dashboard...");

      setTimeout(() => {
        onUploadComplete(data.analysis_id);
      }, 800);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong while uploading");
      setIsUploading(false);
      setUploadProgress(0);
      setUploadPhase("");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".c,.cpp,.h,.hpp,.py,.rs,.zip"
        className="hidden"
        onChange={handleFileSelect}
      />
      <input
        ref={folderInputRef}
        type="file"
        // @ts-ignore - webkitdirectory is not in the type definitions
        webkitdirectory=""
        directory=""
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      <AnimatePresence mode="wait">
        {!isUploading ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`upload-zone ${isDragging ? "upload-zone-active" : ""} p-12`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleClick}
          >
            <div className="flex flex-col items-center gap-4">
              <motion.div
                animate={{ y: isDragging ? -8 : 0 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center"
              >
                <UploadCloud className="w-10 h-10 text-primary" />
              </motion.div>
              
              <div className="text-center">
                <p className="text-lg font-medium text-foreground mb-1">
                  Drag project folder here or click to browse
                </p>
                <p className="text-sm text-muted-foreground">
                  Supports C, C++, Python, Rust projects and ZIP archives
                </p>
              </div>

              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FileCode className="w-4 h-4" />
                  <span className="text-sm">.c, .cpp, .h, .py, .rs</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Folder className="w-4 h-4" />
                  <span className="text-sm">Folders</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FileArchive className="w-4 h-4" />
                  <span className="text-sm">.zip</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="progress"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-elevated p-8"
          >
            <div className="flex flex-col items-center gap-6">
              {uploadProgress < 100 ? (
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center"
                >
                  <CheckCircle className="w-8 h-8 text-success" />
                </motion.div>
              )}

              {/* Show uploaded files summary */}
              {uploadedFiles.length > 0 && (
                <div className="w-full bg-muted/50 rounded-lg p-3 max-h-32 overflow-y-auto">
                  <p className="text-xs text-muted-foreground mb-2">
                    {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} selected
                  </p>
                  <div className="space-y-1">
                    {uploadedFiles.slice(0, 5).map((file, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-foreground truncate max-w-[200px]">{file.name}</span>
                        <span className="text-muted-foreground">{formatFileSize(file.size)}</span>
                      </div>
                    ))}
                    {uploadedFiles.length > 5 && (
                      <p className="text-xs text-muted-foreground">
                        +{uploadedFiles.length - 5} more files...
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="w-full">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">
                    {uploadPhase}
                  </span>
                  <span className="text-sm font-medium text-primary">
                    {Math.round(uploadProgress)}%
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {uploadProgress >= 100 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-success font-medium"
                >
                  Analysis complete! Redirecting...
                </motion.p>
              )}

              {error && (
                <p className="text-destructive text-sm text-center">
                  {error}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadZone;
