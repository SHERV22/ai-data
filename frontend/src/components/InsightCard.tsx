import React from 'react';
import { AIInsights } from '../types';
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

interface InsightCardProps {
  insights: AIInsights;
}

const InsightCard: React.FC<InsightCardProps> = ({ insights }) => {
  return (
    <div className="space-y-6">
      {/* Key Insights */}
      {insights.insights && insights.insights.length > 0 && (
        <div className="insight-card p-6 rounded-lg">
          <div className="flex items-center space-x-2 mb-4">
            <Lightbulb className="w-6 h-6 text-yellow-300" />
            <h3 className="text-xl font-semibold text-white">Key Insights</h3>
          </div>
          <ul className="space-y-3">
            {insights.insights.map((insight, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-yellow-300 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-white">{insight}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Chart Recommendations */}
      {insights.chart_recommendations && insights.chart_recommendations.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900">Chart Recommendations</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.chart_recommendations.map((chart, index) => (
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

      {/* Data Quality Issues */}
      {insights.data_quality_issues && insights.data_quality_issues.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 p-6 rounded-lg">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            <h3 className="text-xl font-semibold text-orange-900">Data Quality Issues</h3>
          </div>
          <ul className="space-y-2">
            {insights.data_quality_issues.map((issue, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-orange-800">{issue}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next Steps */}
      {insights.next_steps && insights.next_steps.length > 0 && (
        <div className="bg-green-50 border border-green-200 p-6 rounded-lg">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h3 className="text-xl font-semibold text-green-900">Recommended Next Steps</h3>
          </div>
          <ul className="space-y-2">
            {insights.next_steps.map((step, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-green-700">{index + 1}</span>
                </div>
                <p className="text-green-800">{step}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default InsightCard;