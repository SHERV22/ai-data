import React from 'react';
import { DatasetSummary } from '../types';

interface DataSummaryCardProps {
  summary: DatasetSummary;
}

const DataSummaryCard: React.FC<DataSummaryCardProps> = ({ summary }) => {
  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Shape</p>
            <p className="text-lg font-semibold">{summary.basic_info.shape.join(' × ')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Columns</p>
            <p className="text-lg font-semibold">{summary.basic_info.columns.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Memory Usage</p>
            <p className="text-lg font-semibold">{(summary.basic_info.memory_usage / 1024).toFixed(1)} KB</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Missing Values</p>
            <p className="text-lg font-semibold">{summary.missing_analysis.total_missing}</p>
          </div>
        </div>
      </div>

      {/* Column Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Columns</h3>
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
              {summary.basic_info.columns.map((column, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-2 px-3 text-sm font-medium text-gray-900">{column}</td>
                  <td className="py-2 px-3 text-sm text-gray-600">{summary.basic_info.dtypes[column] || 'Unknown'}</td>
                  <td className="py-2 px-3 text-sm text-gray-600">{summary.basic_info.null_counts[column] || 0}</td>
                  <td className="py-2 px-3 text-sm text-gray-600">
                    {(summary.missing_analysis.missing_percentage[column] || 0).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statistical Summary */}
      {Object.keys(summary.statistical_summary).length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistical Summary</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Column</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Mean</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Std</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Min</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-gray-900">Max</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(summary.statistical_summary).map(([column, stats]) => (
                  <tr key={column} className="border-b border-gray-100">
                    <td className="py-2 px-3 text-sm font-medium text-gray-900">{column}</td>
                    <td className="py-2 px-3 text-sm text-gray-600">{stats.mean?.toFixed(3) || 'N/A'}</td>
                    <td className="py-2 px-3 text-sm text-gray-600">{stats.std?.toFixed(3) || 'N/A'}</td>
                    <td className="py-2 px-3 text-sm text-gray-600">{stats.min?.toFixed(3) || 'N/A'}</td>
                    <td className="py-2 px-3 text-sm text-gray-600">{stats.max?.toFixed(3) || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Outliers */}
      {Object.keys(summary.outliers).length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Outlier Detection</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(summary.outliers).map(([column, outlierInfo]) => (
              <div key={column} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">{column}</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><span className="font-medium">Count:</span> {outlierInfo.count}</p>
                  <p><span className="font-medium">Percentage:</span> {outlierInfo.percentage.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataSummaryCard;