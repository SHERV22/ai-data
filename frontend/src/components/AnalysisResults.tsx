import React, { useState } from 'react';
import { AnalysisResultsProps } from '../types';
import InsightCard from './InsightCard';
import DataSummaryCard from './DataSummaryCard';
import ChartVisualization from './ChartVisualization';
import { BarChart3, Brain, Database, TrendingUp } from 'lucide-react';

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ result, onError }) => {
  const [activeTab, setActiveTab] = useState<'insights' | 'summary' | 'charts'>('insights');

  const { summary, ai_insights } = result;

  const tabs = [
    { id: 'insights', label: 'AI Insights', icon: Brain },
    { id: 'summary', label: 'Data Summary', icon: Database },
    { id: 'charts', label: 'Visualizations', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">Rows</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.basic_info.shape[0].toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-gray-600">Columns</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.basic_info.shape[1]}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Missing Values</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.missing_analysis.total_missing.toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-2">
            <Brain className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-gray-600">Insights</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {ai_insights.insights?.length || 0}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <InsightCard insights={ai_insights} />
            
            {ai_insights.raw_response && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">Raw AI Response</h3>
                <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                  {ai_insights.raw_response}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <DataSummaryCard summary={summary} />
        )}

        {activeTab === 'charts' && (
          <div className="space-y-6">
            {ai_insights.chart_recommendations && ai_insights.chart_recommendations.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {ai_insights.chart_recommendations.map((chart, index) => (
                  <ChartVisualization
                    key={index}
                    chartConfig={chart}
                    filename={result.filename}
                    onError={onError}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Chart Recommendations
                </h3>
                <p className="text-gray-500">
                  The AI couldn't generate specific chart recommendations for this dataset.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisResults;