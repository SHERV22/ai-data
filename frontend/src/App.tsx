import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisResults from './components/AnalysisResults';
import Header from './components/Header';
import { AnalysisResult } from './types';

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setError(null);
  };

  const handleAnalysisStart = () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
  };

  const handleAnalysisEnd = () => {
    setIsLoading(false);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
    setAnalysisResult(null);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <h3 className="font-bold">Error</h3>
            <p>{error}</p>
            <button 
              onClick={handleReset}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
        
        {!analysisResult && !isLoading && !error && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                AI-Powered Data Analysis
              </h2>
              <p className="text-lg text-gray-600">
                Upload your CSV or Excel file to get instant insights and chart recommendations
              </p>
            </div>
            
            <FileUpload
              onAnalysisStart={handleAnalysisStart}
              onAnalysisComplete={handleAnalysisComplete}
              onAnalysisEnd={handleAnalysisEnd}
              onError={handleError}
            />
          </div>
        )}
        
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="loading-spinner w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Analyzing your data...</h3>
            <p className="text-gray-500">This may take a few moments</p>
          </div>
        )}
        
        {analysisResult && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Analysis Results for {analysisResult.filename}
              </h2>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Analyze New File
              </button>
            </div>
            
            <AnalysisResults 
              result={analysisResult}
              onError={handleError}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;