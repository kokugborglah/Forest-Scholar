
import React, { useState } from 'react';
import { UploadCloud, FileText, Loader2, Sparkles, FileType } from 'lucide-react';

interface SyllabusUploaderProps {
  onUpload: (data: string | { inlineData: { data: string, mimeType: string } }) => Promise<void>;
  isProcessing: boolean;
}

export const SyllabusUploader: React.FC<SyllabusUploaderProps> = ({ onUpload, isProcessing }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setText(''); // Clear text if file is selected
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (file) {
      // Handle File
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        await onUpload({
          inlineData: {
            data: base64Data,
            mimeType: file.type
          }
        });
        setFile(null);
      };
      reader.readAsDataURL(file);
    } else if (text.trim()) {
      // Handle Text
      await onUpload(text);
      setText('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
         <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
            <UploadCloud size={32} className="text-emerald-500" />
         </div>
         <h2 className="text-2xl font-bold text-white">Upload Mission Data</h2>
         <p className="text-slate-400">Paste your syllabus text OR upload a PDF. The AI will convert it into survival scenarios.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
        
        <div className="space-y-4">
          {/* File Input */}
          <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-emerald-500/50 transition-colors">
            <input 
              type="file" 
              id="syllabus-file" 
              accept=".pdf,application/pdf" 
              className="hidden" 
              onChange={handleFileChange}
              disabled={isProcessing}
            />
            <label htmlFor="syllabus-file" className="cursor-pointer block">
               {file ? (
                 <div className="flex items-center justify-center gap-2 text-emerald-400">
                   <FileType size={24} />
                   <span className="font-bold">{file.name}</span>
                 </div>
               ) : (
                 <div className="flex flex-col items-center gap-2 text-slate-500">
                   <UploadCloud size={24} />
                   <span>Click to upload PDF Syllabus</span>
                 </div>
               )}
            </label>
          </div>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink-0 mx-4 text-slate-600 text-xs uppercase">OR Paste Text</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <div className="relative">
              <textarea
                className="w-full h-32 bg-slate-950 border border-slate-800 rounded-lg p-4 text-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none font-mono text-sm"
                placeholder="Paste content here..."
                value={text}
                onChange={(e) => { setText(e.target.value); setFile(null); }}
                disabled={isProcessing || !!file}
              ></textarea>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={(!text.trim() && !file) || isProcessing}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg shadow-emerald-900/20"
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" />
                Analyzing Territory...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Missions
              </>
            )}
          </button>
        </div>
      </form>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-xs text-slate-500">
         <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
            <FileText className="mx-auto mb-2 text-slate-400" size={16}/>
            Upload PDF / Paste
         </div>
         <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
            <Sparkles className="mx-auto mb-2 text-purple-400" size={16}/>
            AI Generates Quizzes
         </div>
         <div className="bg-slate-900/50 p-3 rounded border border-slate-800">
            <Loader2 className="mx-auto mb-2 text-emerald-400" size={16}/>
            Earn Gold & Badges
         </div>
      </div>
    </div>
  );
};
