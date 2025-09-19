#!/usr/bin/env python3
"""
Simple startup script for the AI Data Analyzer backend
"""

import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    import uvicorn
    from app import app
    
    print("🚀 Starting AI Data Analyzer Backend...")
    print("📡 Server will be available at: http://localhost:5000")
    print("📚 API Documentation: http://localhost:5000/docs")
    print("🔧 Health Check: http://localhost:5000/health")
    print("")
    print("Press Ctrl+C to stop the server")
    print("-" * 50)
    
    uvicorn.run(
        app, 
        host="0.0.0.0", 
        port=5000, 
        reload=True,
        log_level="info"
    )
    
except ImportError as e:
    print(f"❌ Missing dependency: {e}")
    print("Please install required packages:")
    print("pip install fastapi uvicorn pandas numpy requests python-multipart")
    sys.exit(1)
except Exception as e:
    print(f"❌ Error starting server: {e}")
    sys.exit(1)