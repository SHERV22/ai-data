# Quick start script for development
# Starts backend and frontend with model fallback

Write-Host "🚀 Quick Start - AI Data Analyzer" -ForegroundColor Green
Write-Host "Starting with Python model server fallback..." -ForegroundColor Yellow
Write-Host ""

# Start model server in background
Start-Process -FilePath "python" -ArgumentList "model_server.py" -WorkingDirectory "backend" -WindowStyle Minimized

# Wait for model server
Start-Sleep -Seconds 2

# Start backend in background
Start-Process -FilePath "python" -ArgumentList "-m", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", "5000", "--reload" -WorkingDirectory "backend" -WindowStyle Normal

# Wait for backend
Start-Sleep -Seconds 3

# Start frontend
Write-Host "🌐 Starting React frontend..." -ForegroundColor Green
Set-Location "frontend"
npm start