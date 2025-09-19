import React, { useState, useEffect } from 'react';
import Plot from 'react-plotly.js';
import axios from 'axios';
import { ChartRecommendation, ChartData } from '../types';
import { BarChart3, Loader } from 'lucide-react';

interface ChartVisualizationProps {
  chartConfig: ChartRecommendation;
  filename: string;
  onError: (error: string) => void;
}

const API_BASE_URL = 'http://localhost:5000';

const ChartVisualization: React.FC<ChartVisualizationProps> = ({
  chartConfig,
  filename,
  onError
}) => {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateChart = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const formData = new FormData();
      // Note: In a real implementation, you'd need to pass the original file
      // For now, we'll create a mock chart
      
      const mockData = generateMockChartData(chartConfig);
      setChartData(mockData);

    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to generate chart';
      setError(errorMessage);
      onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockChartData = (config: ChartRecommendation): ChartData => {
    // Generate mock data based on chart type
    switch (config.type) {
      case 'scatter':
        return {
          type: 'scatter',
          x: Array.from({ length: 50 }, () => Math.random() * 100),
          y: Array.from({ length: 50 }, () => Math.random() * 100)
        };
      case 'histogram':
        return {
          type: 'histogram',
          values: Array.from({ length: 100 }, () => Math.random() * 100)
        };
      case 'bar':
        const categories = ['A', 'B', 'C', 'D', 'E'];
        return {
          type: 'bar',
          x: categories,
          y: categories.map(() => Math.random() * 100)
        };
      default:
        return {
          type: 'scatter',
          x: [1, 2, 3, 4, 5],
          y: [2, 4, 3, 5, 6]
        };
    }
  };

  const renderPlotlyChart = () => {
    if (!chartData) return null;

    let plotData;
    let layout;

    switch (chartData.type) {
      case 'scatter':
        plotData = [{
          x: chartData.x,
          y: chartData.y,
          type: 'scatter',
          mode: 'markers',
          marker: { color: 'rgba(59, 130, 246, 0.6)' }
        }];
        layout = {
          title: chartConfig.title,
          xaxis: { title: chartConfig.x_column || 'X Axis' },
          yaxis: { title: chartConfig.y_column || 'Y Axis' }
        };
        break;

      case 'histogram':
        plotData = [{
          x: chartData.values,
          type: 'histogram',
          marker: { color: 'rgba(34, 197, 94, 0.6)' }
        }];
        layout = {
          title: chartConfig.title,
          xaxis: { title: chartConfig.column || 'Values' },
          yaxis: { title: 'Frequency' }
        };
        break;

      case 'bar':
        plotData = [{
          x: chartData.x,
          y: chartData.y,
          type: 'bar',
          marker: { color: 'rgba(168, 85, 247, 0.6)' }
        }];
        layout = {
          title: chartConfig.title,
          xaxis: { title: chartConfig.x_column || 'Categories' },
          yaxis: { title: chartConfig.y_column || 'Values' }
        };
        break;

      default:
        return <div>Unsupported chart type</div>;
    }

    return (
      <Plot
        data={plotData}
        layout={{
          ...layout,
          autosize: true,
          margin: { l: 50, r: 50, b: 50, t: 50 },
          font: { size: 12 }
        }}
        style={{ width: '100%', height: '400px' }}
        config={{ responsive: true }}
      />
    );
  };

  useEffect(() => {
    generateChart();
  }, [chartConfig]);

  return (
    <div className="chart-container p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">{chartConfig.title}</h3>
        </div>
        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
          {chartConfig.type.toUpperCase()}
        </span>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader className="w-6 h-6 text-blue-600 animate-spin" />
            <span className="text-gray-600">Generating chart...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-2">Failed to generate chart</p>
            <p className="text-sm text-gray-500">{error}</p>
            <button
              onClick={generateChart}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!isLoading && !error && chartData && (
        <div className="h-96">
          {renderPlotlyChart()}
        </div>
      )}
    </div>
  );
};

export default ChartVisualization;