from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
import requests
import json
import io
import os
from typing import Dict, Any, List
import logging
from datetime import datetime

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Data Analyzer API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
MODEL_URL = "http://localhost:8080/completion"
USE_LOCAL_MODEL = True  # Set to False to use a mock response for testing

class DataAnalyzer:
    """Core data analysis functionality"""
    
    @staticmethod
    def get_dataset_summary(df: pd.DataFrame) -> Dict[str, Any]:
        """Generate comprehensive dataset summary"""
        try:
            # Basic info
            basic_info = {
                "shape": df.shape,
                "columns": list(df.columns),
                "dtypes": df.dtypes.to_dict(),
                "memory_usage": df.memory_usage(deep=True).sum(),
                "null_counts": df.isnull().sum().to_dict()
            }
            
            # Statistical summary
            numeric_df = df.select_dtypes(include=[np.number])
            if not numeric_df.empty:
                stats_summary = numeric_df.describe().to_dict()
            else:
                stats_summary = {}
            
            # Correlations for numeric columns
            correlations = {}
            if len(numeric_df.columns) > 1:
                corr_matrix = numeric_df.corr()
                correlations = corr_matrix.to_dict()
            
            # Categorical analysis
            categorical_summary = {}
            for col in df.select_dtypes(include=['object', 'category']).columns:
                categorical_summary[col] = {
                    "unique_count": df[col].nunique(),
                    "top_values": df[col].value_counts().head(5).to_dict()
                }
            
            # Missing data analysis
            missing_analysis = {
                "total_missing": df.isnull().sum().sum(),
                "missing_percentage": (df.isnull().sum() / len(df) * 100).to_dict()
            }
            
            # Outlier detection for numeric columns
            outliers = {}
            for col in numeric_df.columns:
                Q1 = df[col].quantile(0.25)
                Q3 = df[col].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                outlier_count = ((df[col] < lower_bound) | (df[col] > upper_bound)).sum()
                outliers[col] = {
                    "count": int(outlier_count),
                    "percentage": float(outlier_count / len(df) * 100)
                }
            
            return {
                "basic_info": basic_info,
                "statistical_summary": stats_summary,
                "correlations": correlations,
                "categorical_summary": categorical_summary,
                "missing_analysis": missing_analysis,
                "outliers": outliers
            }
        except Exception as e:
            logger.error(f"Error in dataset summary: {str(e)}")
            return {"error": f"Failed to generate summary: {str(e)}"}
    
    @staticmethod
    def generate_insights_prompt(summary: Dict[str, Any]) -> str:
        """Generate a structured prompt for the AI model"""
        
        basic_info = summary.get("basic_info", {})
        correlations = summary.get("correlations", {})
        missing_analysis = summary.get("missing_analysis", {})
        outliers = summary.get("outliers", {})
        
        prompt = f"""You are an expert data analyst. Analyze this dataset and provide insights.

Dataset Overview:
- Shape: {basic_info.get('shape', 'Unknown')} (rows, columns)
- Columns: {', '.join(basic_info.get('columns', []))}
- Total missing values: {missing_analysis.get('total_missing', 0)}

Statistical Patterns:
{json.dumps(summary.get('statistical_summary', {}), indent=2)}

Key Correlations:
{json.dumps(correlations, indent=2)}

Missing Data:
{json.dumps(missing_analysis.get('missing_percentage', {}), indent=2)}

Outliers Detected:
{json.dumps(outliers, indent=2)}

Please provide:
1. THREE key insights about this data
2. THREE specific chart recommendations with exact column names
3. Any data quality issues or anomalies
4. Suggested next steps for analysis

Format your response as JSON with this structure:
{{
    "insights": ["insight1", "insight2", "insight3"],
    "chart_recommendations": [
        {{"type": "scatter", "x_column": "col1", "y_column": "col2", "title": "Title"}},
        {{"type": "histogram", "column": "col1", "title": "Title"}},
        {{"type": "bar", "x_column": "col1", "y_column": "col2", "title": "Title"}}
    ],
    "data_quality_issues": ["issue1", "issue2"],
    "next_steps": ["step1", "step2", "step3"]
}}"""
        
        return prompt

def query_local_model(prompt: str) -> Dict[str, Any]:
    """Query the local llama.cpp model"""
    try:
        payload = {
            "prompt": prompt,
            "n_predict": 500,
            "temperature": 0.7,
            "top_p": 0.9,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "stop": ["</s>", "Human:", "Assistant:"]
        }
        
        response = requests.post(MODEL_URL, json=payload, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        content = result.get("content", "")
        
        # Try to parse JSON from the response
        try:
            # Look for JSON in the response
            start = content.find('{')
            end = content.rfind('}') + 1
            if start != -1 and end > start:
                json_str = content[start:end]
                return json.loads(json_str)
        except:
            pass
        
        # Fallback: return raw content
        return {"raw_response": content}
        
    except requests.exceptions.RequestException as e:
        logger.error(f"Model API error: {str(e)}")
        raise HTTPException(status_code=503, detail=f"Model API unavailable: {str(e)}")
    except Exception as e:
        logger.error(f"Unexpected error querying model: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Model query failed: {str(e)}")

def get_mock_insights(summary: Dict[str, Any]) -> Dict[str, Any]:
    """Generate mock insights when model is unavailable"""
    columns = summary.get("basic_info", {}).get("columns", [])
    numeric_columns = [col for col in columns if col in summary.get("statistical_summary", {})]
    
    insights = [
        f"Dataset contains {summary.get('basic_info', {}).get('shape', [0, 0])[0]} rows and {summary.get('basic_info', {}).get('shape', [0, 0])[1]} columns",
        f"Missing data detected in {len([k for k, v in summary.get('missing_analysis', {}).get('missing_percentage', {}).items() if v > 0])} columns",
        f"Found {len(numeric_columns)} numeric columns suitable for statistical analysis"
    ]
    
    chart_recommendations = []
    if len(numeric_columns) >= 2:
        chart_recommendations.extend([
            {"type": "scatter", "x_column": numeric_columns[0], "y_column": numeric_columns[1], "title": f"{numeric_columns[0]} vs {numeric_columns[1]}"},
            {"type": "histogram", "column": numeric_columns[0], "title": f"Distribution of {numeric_columns[0]}"}
        ])
    
    if len(columns) > 0:
        chart_recommendations.append({"type": "bar", "x_column": columns[0], "y_column": columns[1] if len(columns) > 1 else columns[0], "title": f"Analysis of {columns[0]}"})
    
    return {
        "insights": insights,
        "chart_recommendations": chart_recommendations[:3],
        "data_quality_issues": [f"Check missing values in columns with >10% missing data"],
        "next_steps": ["Explore correlations", "Handle missing values", "Detect and treat outliers"]
    }

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "AI Data Analyzer API is running", "timestamp": datetime.now().isoformat()}

@app.get("/health")
async def health_check():
    """Detailed health check"""
    model_status = "unknown"
    try:
        response = requests.get("http://localhost:8080/health", timeout=5)
        model_status = "available" if response.status_code == 200 else "unavailable"
    except:
        model_status = "unavailable"
    
    return {
        "api_status": "healthy",
        "model_status": model_status,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/analyze")
async def analyze_data(file: UploadFile = File(...)):
    """Main analysis endpoint"""
    try:
        # Validate file type
        if not file.filename.lower().endswith(('.csv', '.xlsx', '.xls')):
            raise HTTPException(status_code=400, detail="Only CSV and Excel files are supported")
        
        # Read the file
        contents = await file.read()
        
        try:
            if file.filename.lower().endswith('.csv'):
                df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
            else:
                df = pd.read_excel(io.BytesIO(contents))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")
        
        # Validate dataset
        if df.empty:
            raise HTTPException(status_code=400, detail="The uploaded file is empty")
        
        if len(df.columns) == 0:
            raise HTTPException(status_code=400, detail="No columns found in the dataset")
        
        # Generate summary
        logger.info(f"Analyzing dataset with shape {df.shape}")
        summary = DataAnalyzer.get_dataset_summary(df)
        
        if "error" in summary:
            raise HTTPException(status_code=500, detail=summary["error"])
        
        # Get AI insights
        try:
            if USE_LOCAL_MODEL:
                prompt = DataAnalyzer.generate_insights_prompt(summary)
                ai_insights = query_local_model(prompt)
            else:
                ai_insights = get_mock_insights(summary)
        except Exception as e:
            logger.warning(f"Failed to get AI insights, using fallback: {str(e)}")
            ai_insights = get_mock_insights(summary)
        
        # Prepare response
        response = {
            "filename": file.filename,
            "summary": summary,
            "ai_insights": ai_insights,
            "timestamp": datetime.now().isoformat()
        }
        
        logger.info("Analysis completed successfully")
        return JSONResponse(content=response)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error in analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/generate-chart-data")
async def generate_chart_data(file: UploadFile = File(...), chart_config: str = None):
    """Generate data for specific chart types"""
    try:
        # Parse chart configuration
        if chart_config:
            config = json.loads(chart_config)
        else:
            raise HTTPException(status_code=400, detail="Chart configuration is required")
        
        # Read the file
        contents = await file.read()
        
        if file.filename.lower().endswith('.csv'):
            df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        else:
            df = pd.read_excel(io.BytesIO(contents))
        
        chart_type = config.get("type")
        
        if chart_type == "scatter":
            x_col = config.get("x_column")
            y_col = config.get("y_column")
            
            if x_col not in df.columns or y_col not in df.columns:
                raise HTTPException(status_code=400, detail="Specified columns not found")
            
            data = {
                "x": df[x_col].tolist(),
                "y": df[y_col].tolist(),
                "type": "scatter"
            }
            
        elif chart_type == "histogram":
            col = config.get("column")
            
            if col not in df.columns:
                raise HTTPException(status_code=400, detail="Specified column not found")
            
            data = {
                "values": df[col].dropna().tolist(),
                "type": "histogram"
            }
            
        elif chart_type == "bar":
            x_col = config.get("x_column")
            y_col = config.get("y_column", None)
            
            if x_col not in df.columns:
                raise HTTPException(status_code=400, detail="Specified column not found")
            
            if y_col and y_col in df.columns:
                # Aggregate data
                grouped = df.groupby(x_col)[y_col].mean().reset_index()
                data = {
                    "x": grouped[x_col].tolist(),
                    "y": grouped[y_col].tolist(),
                    "type": "bar"
                }
            else:
                # Count occurrences
                value_counts = df[x_col].value_counts().head(20)
                data = {
                    "x": value_counts.index.tolist(),
                    "y": value_counts.values.tolist(),
                    "type": "bar"
                }
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported chart type: {chart_type}")
        
        return JSONResponse(content=data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chart data generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate chart data: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000, reload=True)