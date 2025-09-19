import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { FileUploadProps, AnalysisResult } from '../types';

const API_BASE_URL = 'http://localhost:5000';

const FileUpload: React.FC<FileUploadProps> = ({
  onAnalysisStart,
  onAnalysisComplete,
  onAnalysisEnd,
  onError
}) => {
  const handleFileAnalysis = async (file: File) => {
    try {
      onAnalysisStart();

      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 second timeout
      });

      const result: AnalysisResult = response.data;
      onAnalysisComplete(result);
    } catch (error: any) {
      let errorMessage = 'Failed to analyze file';
      
      if (error.response) {
        errorMessage = error.response.data?.detail || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Cannot connect to analysis server. Please ensure the backend is running on port 5000.';
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }
      
      console.error('Analysis error:', error);
      onError(errorMessage);
    } finally {
      onAnalysisEnd();
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      handleFileAnalysis(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false,
    maxSize: 50 * 1024 * 1024, // 50MB limit
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`file-drop-zone border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          {isDragActive ? (
            <>
              <Upload className="w-12 h-12 text-blue-500" />
              <p className="text-lg font-medium text-blue-700">
                Drop your file here...
              </p>
            </>
          ) : (
            <>
              <FileText className="w-12 h-12 text-gray-400" />
              <div>
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Upload your data file
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Drag & drop a CSV or Excel file here, or click to select
                </p>
                <button
                  type="button"
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Choose File
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* File format info */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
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

      {/* Sample data suggestion */}
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Need sample data?</strong> Try uploading a dataset with numeric columns for correlations, 
          categorical data for distributions, or time series data for trends. The AI will automatically 
          detect patterns and suggest appropriate visualizations.
        </p>
      </div>
    </div>
  );
};

export default FileUpload;