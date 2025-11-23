
import React, { useState } from 'react';
import { BookOpen, FileType, Loader2, Target, BrainCircuit, ScrollText, Shield } from 'lucide-react';
import { HomeworkAnalysis } from '../types';
import { analyzeHomework } from '../services/geminiService';

export const HomeworkHelper: React.FC = () => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<HomeworkAnalysis | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setText('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !file) return;

    setIsAnalyzing(true);
    try {
      let input: string | { inlineData: { data: string, mimeType: string } } = text;
      
      if (file) {
        const reader = new FileReader();
        const promise = new Promise<void>((resolve) => {
           reader.onloadend = () => {
             const base64Data = (reader.result as string).split(',')[1];
             input = {
               inlineData: {
                 data: base64Data,
                 mimeType: file.type
               }
             };
             resolve();
           };
        });
        reader.readAsDataURL(file);
        await promise;
      }

      const result = await analyzeHomework(input);
      setAnalysis(result);
    } catch (error) {
      alert("Tactical analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (analysis) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center">
           <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <BookOpen className="text-emerald-500" />
              Battle Strategy
           </h2>
           <button 
             onClick={() => setAnalysis(null)}
             className="text-sm text-slate-400 hover:text-white underline"
           >
             New Analysis
           </button>
        </div>

        {/* Mission Briefing */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-lg">
           <div className="flex items-center gap-2 mb-3 text-yellow-500">
              <ScrollText size={20} />
              <h3 className="font-bold uppercase tracking-wide text-sm">Mission Briefing</h3>
           </div>
           <p className="text-slate-300 leading-relaxed">{analysis.summary}</p>
        </div>

        {/* Tactical Objectives */}
        <div className="bg-emerald-950/30 border border-emerald-900 rounded-xl p-6">
           <div className="flex items-center gap-2 mb-4 text-emerald-400">
              <Target size={20} />
              <h3 className="font-bold uppercase tracking-wide text-sm">Tactical Objectives</h3>
           </div>
           <ul className="space-y-3">
             {analysis.objectives.map((obj, idx) => (
               <li key={idx} className="flex items-start gap-3">
                 <div className="w-5 h-5 rounded-full bg-emerald-900/50 border border-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs text-emerald-400 font-mono">{idx + 1}</div>
                 <span className="text-slate-200">{obj}</span>
               </li>
             ))}
           </ul>
        </div>

        {/* Key Concepts (Intel) */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
           <div className="flex items-center gap-2 mb-4 text-blue-400">
              <BrainCircuit size={20} />
              <h3 className="font-bold uppercase tracking-wide text-sm">Required Intel</h3>
           </div>
           <div className="grid gap-4 md:grid-cols-2">
             {analysis.keyConcepts.map((item, idx) => (
                <div key={idx} className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                   <div className="font-bold text-white mb-1">{item.concept}</div>
                   <div className="text-sm text-slate-400">{item.explanation}</div>
                </div>
             ))}
           </div>
        </div>

        {/* Exam Prep (Simulation) */}
        <div className="bg-purple-950/20 border border-purple-900 rounded-xl p-6">
           <div className="flex items-center gap-2 mb-4 text-purple-400">
              <Shield size={20} />
              <h3 className="font-bold uppercase tracking-wide text-sm">Battle Simulation (Exam Prep)</h3>
           </div>
           <div className="space-y-4">
             {analysis.examPrep.map((q, idx) => (
                <div key={idx} className="bg-purple-900/10 p-4 rounded-lg border border-purple-900/30">
                   <span className="text-purple-300 font-mono text-sm block mb-2">Question {idx + 1}</span>
                   <p className="text-slate-200 italic">"{q}"</p>
                </div>
             ))}
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
       <div className="text-center space-y-2">
         <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
            <Target size={32} className="text-blue-500" />
         </div>
         <h2 className="text-2xl font-bold text-white">Battle Strategy Table</h2>
         <p className="text-slate-400">Upload your homework. We'll break it down, explain the concepts, and prep you for the exam.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
         <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-blue-500/50 transition-colors">
               <input 
                  type="file" 
                  id="homework-file" 
                  accept=".pdf,application/pdf,image/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                  disabled={isAnalyzing}
               />
               <label htmlFor="homework-file" className="cursor-pointer block">
                  {file ? (
                    <div className="flex items-center justify-center gap-2 text-blue-400">
                      <FileType size={24} />
                      <span className="font-bold">{file.name}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <BookOpen size={24} />
                      <span>Upload Homework (PDF/Image)</span>
                    </div>
                  )}
               </label>
            </div>

            <div className="relative flex items-center py-2">
               <div className="flex-grow border-t border-slate-800"></div>
               <span className="flex-shrink-0 mx-4 text-slate-600 text-xs uppercase">OR Type Assignment</span>
               <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <textarea
               className="w-full h-32 bg-slate-950 border border-slate-800 rounded-lg p-4 text-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none font-mono text-sm"
               placeholder="Paste the assignment questions or instructions here..."
               value={text}
               onChange={(e) => { setText(e.target.value); setFile(null); }}
               disabled={isAnalyzing || !!file}
            ></textarea>
         </div>

         <div className="mt-4 flex justify-end">
            <button
               type="submit"
               disabled={(!text.trim() && !file) || isAnalyzing}
               className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-8 rounded-lg transition-all shadow-lg shadow-blue-900/20"
            >
               {isAnalyzing ? (
                  <>
                     <Loader2 className="animate-spin" />
                     Formulating Strategy...
                  </>
               ) : (
                  <>
                     <Target size={18} />
                     Analyze Homework
                  </>
               )}
            </button>
         </div>
      </form>
    </div>
  );
};
