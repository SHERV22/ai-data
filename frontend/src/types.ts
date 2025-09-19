export interface AnalysisResult {
  filename: string;
  summary: DatasetSummary;
  ai_insights: AIInsights;
  timestamp: string;
}

export interface DatasetSummary {
  basic_info: {
    shape: [number, number];
    columns: string[];
    dtypes: Record<string, string>;
    memory_usage: number;
    null_counts: Record<string, number>;
  };
  statistical_summary: Record<string, Record<string, number>>;
  correlations: Record<string, Record<string, number>>;
  categorical_summary: Record<string, {
    unique_count: number;
    top_values: Record<string, number>;
  }>;
  missing_analysis: {
    total_missing: number;
    missing_percentage: Record<string, number>;
  };
  outliers: Record<string, {
    count: number;
    percentage: number;
  }>;
}

export interface AIInsights {
  insights: string[];
  chart_recommendations: ChartRecommendation[];
  data_quality_issues: string[];
  next_steps: string[];
  raw_response?: string;
}

export interface ChartRecommendation {
  type: 'scatter' | 'histogram' | 'bar' | 'line' | 'box';
  title: string;
  x_column?: string;
  y_column?: string;
  column?: string;
}

export interface ChartData {
  type: string;
  x?: (string | number)[];
  y?: (string | number)[];
  values?: (string | number)[];
}

export interface FileUploadProps {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onAnalysisEnd: () => void;
  onError: (error: string) => void;
}

export interface AnalysisResultsProps {
  result: AnalysisResult;
  onError: (error: string) => void;
}