import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Uploader from './components/Uploader';
import Results from './components/Results';
import Dashboard from './components/Dashboard';
import { AnalysisResult, AppState } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<AppState>(AppState.HOME);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleStartAnalysis = () => {
    setView(AppState.ANALYZING);
  };

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setView(AppState.RESULTS);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setView(AppState.ANALYZING);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar 
        onHome={() => setView(AppState.HOME)}
        onDashboard={() => setView(AppState.DASHBOARD)}
      />

      <main>
        {view === AppState.HOME && (
          <Hero onStart={handleStartAnalysis} />
        )}

        {view === AppState.ANALYZING && (
          <div className="animate-fade-in">
             <Uploader onAnalysisComplete={handleAnalysisComplete} />
          </div>
        )}

        {view === AppState.RESULTS && analysisResult && (
          <div className="animate-fade-in">
            <Results data={analysisResult} onReset={handleReset} />
          </div>
        )}

        {view === AppState.DASHBOARD && (
          <div className="animate-fade-in">
            <Dashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} APRicut. Slice every hidden cost out of consumer debt.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;