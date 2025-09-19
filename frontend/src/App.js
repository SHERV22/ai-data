import React, { useState } from 'react';
import './index.css';

function App() {
  const [file, setFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (uploadedFile) => {
    if (!uploadedFile) return;
    
    setIsLoading(true);
    setError(null);
    setFile(uploadedFile);

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);

      const response = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err.message || 'Failed to analyze file');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      handleFileUpload(selectedFile);
    }
  };

  const handleReset = () => {
    setFile(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">🧠</span>
                </div>
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">📊</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  AI Data Analyzer
                </h1>
                <p className="text-sm text-gray-600">
                  Powered by Local AI Models
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Error Display */}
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

        {/* File Upload Section */}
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
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-white hover:border-gray-400 transition-colors">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📄</span>
                </div>
                <div>
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Upload your data file
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Drag & drop a CSV or Excel file here, or click to select
                  </p>
                  <label className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer">
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* File format info */}
            <div className="mt-6 p-4 bg-gray-100 rounded-lg">
              <div className="text-sm text-gray-700">
                <p className="font-medium mb-1">Supported file formats:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>CSV files (.csv) - Comma-separated values</li>
                  <li>Excel files (.xlsx, .xls) - Microsoft Excel format</li>
                  <li>Maximum file size: 50MB</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Analyzing your data...</h3>
            <p className="text-gray-500">This may take a few moments</p>
          </div>
        )}

        {/* Results Display */}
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
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Rows</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {analysisResult.summary?.basic_info?.shape?.[0]?.toLocaleString() || 'N/A'}
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Columns</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {analysisResult.summary?.basic_info?.shape?.[1] || 'N/A'}
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Missing Values</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {analysisResult.summary?.missing_analysis?.total_missing?.toLocaleString() || '0'}
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Insights</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {analysisResult.ai_insights?.insights?.length || 0}
                </p>
              </div>
            </div>

            {/* AI Insights */}
            {analysisResult.ai_insights?.insights && (
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 rounded-lg text-white mb-6">
                <h3 className="text-xl font-semibold mb-4">🧠 AI Insights</h3>
                <ul className="space-y-3">
                  {analysisResult.ai_insights.insights.map((insight, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-300 rounded-full mt-2 flex-shrink-0"></div>
                      <p>{insight}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Chart Recommendations */}
            {analysisResult.ai_insights?.chart_recommendations && (
              <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">📊 Chart Recommendations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {analysisResult.ai_insights.chart_recommendations.map((chart, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">{chart.title}</h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p><span className="font-medium">Type:</span> {chart.type}</p>
                        {chart.x_column && <p><span className="font-medium">X-axis:</span> {chart.x_column}</p>}
                        {chart.y_column && <p><span className="font-medium">Y-axis:</span> {chart.y_column}</p>}
                        {chart.column && <p><span className="font-medium">Column:</span> {chart.column}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Data Summary */}
            {analysisResult.summary && (
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">📋 Data Summary</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Column</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Type</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Missing</th>
                        <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Missing %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysisResult.summary.basic_info?.columns?.map((column, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-2 px-3 text-sm font-medium text-gray-900">{column}</td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {analysisResult.summary.basic_info?.dtypes?.[column] || 'Unknown'}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {analysisResult.summary.basic_info?.null_counts?.[column] || 0}
                          </td>
                          <td className="py-2 px-3 text-sm text-gray-600">
                            {(analysisResult.summary.missing_analysis?.missing_percentage?.[column] || 0).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;