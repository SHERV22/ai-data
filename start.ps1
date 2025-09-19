# AI Data Analyzer - Start Script
# This script starts all components of the AI Data Analyzer system

param(
    [switch]$SkipModel,
    [switch]$BackendOnly,
    [switch]$FrontendOnly
)

Write-Host "🚀 Starting AI Data Analyzer..." -ForegroundColor Green
Write-Host ""

# Function to start a background process
function Start-BackgroundProcess {
    param(
        [string]$Name,
        [string]$Command,
        [string]$Arguments,
        [string]$WorkingDirectory,
        [string]$Color = "Yellow"
    )
    
    Write-Host "🔄 Starting $Name..." -ForegroundColor $Color
    
    $processParams = @{
        FilePath = $Command
        ArgumentList = $Arguments
        WorkingDirectory = $WorkingDirectory
        WindowStyle = "Normal"
    }
    
    try {
        $process = Start-Process @processParams -PassThru
        Write-Host "✅ $Name started (PID: $($process.Id))" -ForegroundColor Green
        return $process
    } catch {
        Write-Host "❌ Failed to start $Name`: $_" -ForegroundColor Red
        return $null
    }
}

# Store process IDs for cleanup
$processes = @()

# Start Model Server (if not skipped)
if (!$SkipModel -and !$FrontendOnly) {
    Write-Host "🧠 Starting AI Model Server..." -ForegroundColor Cyan
    
    # Check if we have a model file
    $modelFiles = Get-ChildItem -Path "models" -Filter "*.gguf" -ErrorAction SilentlyContinue
    
    if ($modelFiles) {
        $modelFile = $modelFiles[0].FullName
        Write-Host "📁 Found model: $($modelFiles[0].Name)" -ForegroundColor Green
        
        # Try to start llama.cpp server if available
        $llamaCppPath = Join-Path "llama.cpp" "main.exe"
        if (Test-Path $llamaCppPath) {
            $modelProcess = Start-BackgroundProcess -Name "Llama.cpp Server" -Command $llamaCppPath -Arguments "-m `"$modelFile`" --server --port 8080 --host 0.0.0.0" -WorkingDirectory (Get-Location)
            if ($modelProcess) { $processes += $modelProcess }
        } else {
            Write-Host "⚠️  llama.cpp not found, starting Python model server instead..." -ForegroundColor Yellow
            $modelProcess = Start-BackgroundProcess -Name "Python Model Server" -Command "python" -Arguments "model_server.py" -WorkingDirectory "backend"
            if ($modelProcess) { $processes += $modelProcess }
        }
    } else {
        Write-Host "⚠️  No model files found in ./models/ directory" -ForegroundColor Yellow
        Write-Host "   Starting Python model server with fallback responses..." -ForegroundColor Yellow
        $modelProcess = Start-BackgroundProcess -Name "Python Model Server" -Command "python" -Arguments "model_server.py" -WorkingDirectory "backend"
        if ($modelProcess) { $processes += $modelProcess }
    }
    
    # Wait a moment for model server to start
    Start-Sleep -Seconds 3
}

# Start Backend API (if not frontend-only)
if (!$FrontendOnly) {
    $backendProcess = Start-BackgroundProcess -Name "FastAPI Backend" -Command "python" -Arguments "-m uvicorn app:app --host 0.0.0.0 --port 5000 --reload" -WorkingDirectory "backend" -Color "Blue"
    if ($backendProcess) { $processes += $backendProcess }
    
    # Wait a moment for backend to start
    Start-Sleep -Seconds 3
}

# Start Frontend (if not backend-only)
if (!$BackendOnly) {
    $frontendProcess = Start-BackgroundProcess -Name "React Frontend" -Command "npm" -Arguments "start" -WorkingDirectory "frontend" -Color "Green"
    if ($frontendProcess) { $processes += $frontendProcess }
}

Write-Host ""
Write-Host "🌟 AI Data Analyzer Services Status:" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

if (!$SkipModel -and !$FrontendOnly) {
    Write-Host "🧠 AI Model Server:  http://localhost:8080 (Health: http://localhost:8080/health)" -ForegroundColor Magenta
}

if (!$FrontendOnly) {
    Write-Host "🔧 Backend API:      http://localhost:5000 (Docs: http://localhost:5000/docs)" -ForegroundColor Blue
}

if (!$BackendOnly) {
    Write-Host "🌐 Frontend App:     http://localhost:3000" -ForegroundColor Green
}

Write-Host ""
Write-Host "💡 Usage Tips:" -ForegroundColor Yellow
Write-Host "- Upload CSV or Excel files to analyze your data"
Write-Host "- Get AI-powered insights and chart recommendations"
Write-Host "- View interactive visualizations"
Write-Host ""
Write-Host "⚠️  Important:" -ForegroundColor Red
Write-Host "- Keep this window open to maintain all services"
Write-Host "- Press Ctrl+C to stop all services"
Write-Host "- Backend API will work even without a model (uses fallback responses)"

# Wait for user to stop services
Write-Host ""
Write-Host "🔴 Press Ctrl+C to stop all services..." -ForegroundColor Red

try {
    # Keep the script running
    while ($true) {
        Start-Sleep -Seconds 1
        
        # Check if any processes have exited
        $runningProcesses = $processes | Where-Object { !$_.HasExited }
        if ($runningProcesses.Count -lt $processes.Count) {
            $exitedProcesses = $processes | Where-Object { $_.HasExited }
            foreach ($proc in $exitedProcesses) {
                Write-Host "⚠️  Process $($proc.Id) has exited" -ForegroundColor Yellow
            }
        }
    }
} catch {
    Write-Host ""
    Write-Host "🛑 Stopping all services..." -ForegroundColor Red
    
    # Stop all processes
    foreach ($process in $processes) {
        if (!$process.HasExited) {
            try {
                $process.Kill()
                Write-Host "✅ Stopped process $($process.Id)" -ForegroundColor Green
            } catch {
                Write-Host "⚠️  Could not stop process $($process.Id)" -ForegroundColor Yellow
            }
        }
    }
    
    Write-Host "🏁 All services stopped" -ForegroundColor Green
}