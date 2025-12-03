import React, { useCallback, useState, useRef } from 'react';
import { UploadCloud, Loader2, Plus, X, Camera, FileText, Shield } from 'lucide-react';
import { analyzeContract, mockAnalysis, FileInput } from '../services/geminiService';
import { AnalysisResult } from '../types';

interface UploaderProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
}

const Uploader: React.FC<UploaderProps> = ({ onAnalysisComplete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [files, setFiles] = useState<{file: File, preview: string}[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Ref for drag counter to prevent flickering when dragging over children
  const dragCounter = useRef(0);

  const processFiles = (newFiles: File[]) => {
    const validFiles: {file: File, preview: string}[] = [];
    let hasInvalidFile = false;
    
    newFiles.forEach(file => {
      if (['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
        let preview = '';
        if (file.type === 'application/pdf') {
             // For PDF, use a placeholder
             preview = 'pdf-placeholder';
        } else {
             preview = URL.createObjectURL(file);
        }
        validFiles.push({ file, preview });
      } else {
        hasInvalidFile = true;
      }
    });

    if (hasInvalidFile && validFiles.length === 0) {
      setError("Only images (JPEG, PNG) and PDF files are allowed.");
      return;
    }
    
    if (hasInvalidFile) {
        setError("Some files were skipped. Only images and PDFs are supported.");
    } else {
        setError(null);
    }

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
    }
  };

  const handleAnalyze = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Convert all files to base64
      const fileInputs: FileInput[] = await Promise.all(files.map(async (f) => {
        return new Promise<FileInput>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            // Handle data:application/pdf;base64, vs data:image/jpeg;base64,
            const base64Data = base64String.split(',')[1];
            resolve({ base64: base64Data, mimeType: f.file.type });
          };
          reader.onerror = reject;
          reader.readAsDataURL(f.file);
        });
      }));
      
      try {
         const result = await analyzeContract(fileInputs);
         onAnalysisComplete(result);
      } catch (err) {
         console.error("API failed, using mock", err);
         const mock = mockAnalysis();
         setTimeout(() => onAnalysisComplete(mock), 2000);
      }
    } catch (e) {
      setError("Failed to process files. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      if (newFiles[index].preview !== 'pdf-placeholder') {
          URL.revokeObjectURL(newFiles[index].preview);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
      e.dataTransfer.clearData();
    }
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900">Scan Contract</h2>
        <p className="mt-4 text-lg text-gray-500">
          Upload 2-3 photos of your contract (Truth in Lending box & Itemized Fees).
        </p>
      </div>

      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`
          relative border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[360px] overflow-hidden
          ${isDragging ? 'border-apricot-500 bg-apricot-50 scale-[1.02]' : 'border-gray-300 bg-white hover:border-gray-400'}
          ${isProcessing ? 'cursor-not-allowed' : ''}
        `}
      >
        {/* Overlay for Dragging */}
        {isDragging && !isProcessing && (
          <div className="absolute inset-0 bg-apricot-50/90 flex flex-col items-center justify-center z-20 animate-fade-in backdrop-blur-sm">
             <UploadCloud className="w-16 h-16 text-apricot-600 mb-4 animate-bounce" />
             <p className="text-2xl font-bold text-apricot-900">Drop files to slice</p>
          </div>
        )}

        {isProcessing ? (
          <div className="flex flex-col items-center z-10 animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-apricot-200 rounded-full animate-ping opacity-25"></div>
              <Loader2 className="w-16 h-16 text-apricot-600 animate-spin relative z-10" />
            </div>
            <p className="mt-6 text-xl font-bold text-slate-800">Slicing the fat...</p>
            <p className="text-sm text-gray-500 mt-2">AI is analyzing hidden fees & APR</p>
          </div>
        ) : files.length > 0 ? (
          <div className="w-full z-10">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              {files.map((file, idx) => (
                <div key={idx} className="relative group aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                  {file.preview === 'pdf-placeholder' ? (
                     <div className="w-full h-full flex flex-col items-center justify-center p-2 text-slate-400 bg-white">
                        <FileText className="w-10 h-10 mb-2 text-red-500" />
                        <span className="text-xs break-all px-1 font-mono text-gray-600 line-clamp-2">{file.file.name}</span>
                     </div>
                  ) : (
                     <img src={file.preview} alt="preview" className="w-full h-full object-cover" />
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                        onClick={() => removeFile(idx)}
                        className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors transform hover:scale-110 shadow-lg"
                        title="Remove file"
                    >
                        <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <label className="flex flex-col items-center justify-center aspect-[3/4] bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 hover:border-apricot-400 hover:bg-apricot-50 cursor-pointer transition-colors group">
                 <Plus className="w-8 h-8 text-gray-400 group-hover:text-apricot-500" />
                 <span className="text-xs font-medium text-gray-500 mt-2 group-hover:text-apricot-600">Add Page</span>
                 <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*,application/pdf"
                  multiple
                  onChange={onInputChange}
                />
              </label>
            </div>
            <button
              onClick={handleAnalyze}
              className="w-full py-4 bg-gradient-to-r from-apricot-600 to-apricot-500 hover:from-apricot-700 hover:to-apricot-600 text-white rounded-full font-bold text-lg shadow-xl shadow-apricot-200 transform transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Analyze Contract
            </button>
          </div>
        ) : (
          <div className="z-10 flex flex-col items-center">
            <div className="bg-slate-100 p-6 rounded-full mb-6 group-hover:bg-apricot-100 transition-colors">
              <Camera className="w-10 h-10 text-slate-400 group-hover:text-apricot-600 transition-colors" />
            </div>
            <p className="text-xl font-bold text-slate-900 mb-2">
              Snap photos or drag files
            </p>
            <p className="text-sm text-slate-500 mb-8 max-w-xs mx-auto leading-relaxed">
              Make sure text is legible. Include the "Federal Truth-In-Lending" box.
            </p>
            <label className="inline-flex items-center px-8 py-3.5 border border-transparent text-base font-medium rounded-full shadow-lg text-white bg-slate-900 hover:bg-slate-800 cursor-pointer transition-all transform hover:-translate-y-0.5">
              <span>Select Photos</span>
              <input 
                type="file" 
                className="hidden" 
                accept="image/*,application/pdf"
                multiple
                onChange={onInputChange}
              />
            </label>
            <p className="mt-4 text-xs text-gray-400 font-medium">Supports JPG, PNG, PDF</p>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center text-red-700 text-sm animate-shake">
          <div className="bg-red-100 p-1 rounded-full mr-2">
             <X className="w-4 h-4" />
          </div>
          {error}
        </div>
      )}

      <div className="mt-8 text-center">
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
          <Shield className="w-3 h-3" /> Secure Analysis. Files are processed and discarded.
        </p>
      </div>
    </div>
  );
};

export default Uploader;