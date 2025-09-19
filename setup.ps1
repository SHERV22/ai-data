# AI Data Analyzer - Setup Script
# This script installs all required dependencies without using virtual environments

Write-Host "🚀 Setting up AI Data Analyzer..." -ForegroundColor Green
Write-Host ""

# Check if Python is installed
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found. Please install Python 3.8+ from https://python.org" -ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Install Python dependencies
Write-Host ""
Write-Host "📦 Installing Python dependencies..." -ForegroundColor Yellow
Set-Location "backend"
pip install --upgrade pip
pip install fastapi uvicorn[standard] pandas numpy scipy scikit-learn requests python-multipart aiofiles matplotlib seaborn plotly transformers torch accelerate bitsandbytes

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install Python dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Python dependencies installed successfully" -ForegroundColor Green
Set-Location ".."

# Install Node.js dependencies
Write-Host ""
Write-Host "📦 Installing Node.js dependencies..." -ForegroundColor Yellow
Set-Location "frontend"
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install Node.js dependencies" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Node.js dependencies installed successfully" -ForegroundColor Green
Set-Location ".."

# Create models directory if it doesn't exist
if (!(Test-Path "models")) {
    New-Item -ItemType Directory -Name "models"
    Write-Host "📁 Created models directory" -ForegroundColor Green
}

# Download model instructions
Write-Host ""
Write-Host "📚 Model Setup Instructions:" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "To download a quantized model for local inference:"
Write-Host ""
Write-Host "Option 1 - Using Hugging Face CLI (Recommended):"
Write-Host "pip install huggingface_hub"
Write-Host "huggingface-cli download TheBloke/Mistral-7B-Instruct-v0.2-GGUF mistral-7b-instruct.Q4_K_M.gguf --local-dir ./models"
Write-Host ""
Write-Host "Option 2 - Manual download:"
Write-Host "Visit: https://huggingface.co/TheBloke/Mistral-7B-Instruct-v0.2-GGUF"
Write-Host "Download: mistral-7b-instruct.Q4_K_M.gguf"
Write-Host "Place in: ./models/ directory"
Write-Host ""
Write-Host "Note: The model file is ~4GB and will work with your RTX 3050 4GB VRAM" -ForegroundColor Yellow

Write-Host ""
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Download a model (see instructions above)"
Write-Host "2. Run .\start.ps1 to start all services"
Write-Host "3. Open http://localhost:3000 to use the analyzer"