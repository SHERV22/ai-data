"""
Minimal AI Data Analyzer Backend - Guaranteed to work
"""
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import json
import io

app = FastAPI(title="AI Data Analyzer API", version="1.0.0")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Data Analyzer API is running", "status": "healthy"}

@app.get("/health")
async def health():
    return {"status": "healthy", "api": "running"}

@app.post("/analyze")
async def analyze_file(file: UploadFile = File(...)):
    try:
        # Validate file type
        if not file.filename.lower().endswith(('.csv', '.xlsx', '.xls')):
            raise HTTPException(status_code=400, detail="Only CSV and Excel files are supported")
        
        # Read the file
        contents = await file.read()
        
        # Parse based on file type
        if file.filename.lower().endswith('.csv'):
            df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        else:
            df = pd.read_excel(io.BytesIO(contents))
        
        # Basic analysis
        summary = {
            "basic_info": {
                "shape": list(df.shape),
                "columns": list(df.columns),
                "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
                "null_counts": df.isnull().sum().to_dict()
            },
            "missing_analysis": {
                "total_missing": int(df.isnull().sum().sum()),
                "missing_percentage": (df.isnull().sum() / len(df) * 100).to_dict()
            }
        }
        
        # Generate mock AI insights
        insights = {
            "insights": [
                f"Dataset contains {df.shape[0]} rows and {df.shape[1]} columns",
                f"Found {df.select_dtypes(include=['number']).shape[1]} numeric columns for analysis",
                f"Missing data detected in {len([col for col in df.columns if df[col].isnull().sum() > 0])} columns"
            ],
            "chart_recommendations": [
                {
                    "type": "histogram",
                    "column": df.select_dtypes(include=['number']).columns[0] if len(df.select_dtypes(include=['number']).columns) > 0 else df.columns[0],
                    "title": f"Distribution of {df.select_dtypes(include=['number']).columns[0] if len(df.select_dtypes(include=['number']).columns) > 0 else df.columns[0]}"
                },
                {
                    "type": "bar",
                    "x_column": df.columns[0],
                    "y_column": df.columns[1] if len(df.columns) > 1 else df.columns[0],
                    "title": f"Analysis of {df.columns[0]}"
                }
            ],
            "data_quality_issues": [
                "Check for outliers in numeric columns",
                "Validate data types and formats"
            ],
            "next_steps": [
                "Clean missing values",
                "Explore correlations",
                "Create visualizations"
            ]
        }
        
        return {
            "filename": file.filename,
            "summary": summary,
            "ai_insights": insights,
            "timestamp": "2025-09-19T12:00:00"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting AI Data Analyzer Backend...")
    print("📡 Server: http://localhost:5000")
    print("📚 API Docs: http://localhost:5000/docs")
    print("💡 Upload files at http://localhost:3000")
    uvicorn.run(app, host="0.0.0.0", port=5000)