# AI Data Analyzer

🤖 **AI-Powered Data Analysis with Local Models**

A complete data analysis solution that combines:
- **Mistral 7B Instruct** (quantized for RTX 3050 4GB VRAM)
- **FastAPI** backend for data processing
- **React** frontend with interactive charts

![Architecture](https://img.shields.io/badge/Architecture-Local%20AI%20%2B%20Web%20Dashboard-blue)
![Model](https://img.shields.io/badge/Model-Mistral%207B%20Instruct-green)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Plotly-purple)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Pandas-orange)

## 🏗️ Architecture

```
Frontend (React) ⬅️ User uploads CSV/Excel
    ⬇️
Backend (FastAPI + pandas) ⬅️ Data processing & analysis
    ⬇️
AI Model (Mistral 7B via llama.cpp) ⬅️ Insights + chart recommendations
    ⬇️
Frontend ⬅️ Interactive charts + AI insights
```

## ✨ Features

### 🧠 AI-Powered Analysis
- **Smart Insights**: Natural language explanations of your data
- **Chart Recommendations**: AI suggests the best visualizations
- **Pattern Detection**: Automatically finds correlations and anomalies
- **Data Quality Assessment**: Identifies missing values and outliers

### 📊 Interactive Visualizations
- **Scatter Plots**: Explore correlations between variables
- **Histograms**: Understand data distributions
- **Bar Charts**: Compare categories and groups
- **Real-time Rendering**: Powered by Plotly.js

### 🚀 Easy Setup
- **No Virtual Environments**: Direct system installation
- **One-Click Start**: PowerShell scripts handle everything
- **Local Processing**: All data stays on your machine
- **Optimized for RTX 3050**: 4GB VRAM-friendly model quantization

## 🛠️ Quick Start

### Prerequisites
- **Python 3.8+** ([Download](https://python.org))
- **Node.js 16+** ([Download](https://nodejs.org))
- **Windows with PowerShell**
- **RTX 3050 4GB** (or any GPU with 4GB+ VRAM)

### Installation

1. **Clone and setup**:
```powershell
git clone <repository-url>
cd ai-data-analyzer
.\setup.ps1
```

2. **Download AI Model** (choose one):

**Option A - Automatic (Recommended)**:
```powershell
pip install huggingface_hub
huggingface-cli download TheBloke/Mistral-7B-Instruct-v0.2-GGUF mistral-7b-instruct.Q4_K_M.gguf --local-dir ./models
```

**Option B - Manual**:
- Visit: [TheBloke/Mistral-7B-Instruct-v0.2-GGUF](https://huggingface.co/TheBloke/Mistral-7B-Instruct-v0.2-GGUF)
- Download: `mistral-7b-instruct.Q4_K_M.gguf` (~4GB)
- Place in: `./models/` directory

3. **Start the application**:
```powershell
.\start.ps1
```

4. **Open your browser**:
- Frontend: [http://localhost:3000](http://localhost:3000)
- API Docs: [http://localhost:5000/docs](http://localhost:5000/docs)
- Model Health: [http://localhost:8080/health](http://localhost:8080/health)

## 🎯 Usage

### 1. Upload Data
- Drag & drop CSV or Excel files
- Supports files up to 50MB
- Automatic format detection

### 2. Get AI Insights
- Key patterns and relationships
- Data quality assessment
- Statistical summaries
- Correlation analysis

### 3. Explore Visualizations
- AI-recommended charts
- Interactive Plotly graphs
- Export-ready visuals

### 4. Download Results
- Export insights as PDF
- Save charts as images
- Download processed data

## 📁 Project Structure

```
ai-data-analyzer/
├── backend/                 # FastAPI server
│   ├── app.py              # Main API application
│   ├── model_server.py     # AI model server
│   └── requirements.txt    # Python dependencies
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── types.ts        # TypeScript definitions
│   │   └── App.tsx         # Main app component
│   └── package.json        # Node.js dependencies
├── models/                 # AI model storage
├── examples/               # Sample datasets
├── setup.ps1              # One-time setup script
├── start.ps1              # Start all services
└── quick-start.ps1        # Development start script
```

## 🔧 Advanced Configuration

### Model Options

**For RTX 3050 (4GB VRAM)**:
- `mistral-7b-instruct.Q4_K_M.gguf` (Recommended)
- `mistral-7b-instruct.Q5_K_M.gguf` (Higher quality, more VRAM)

**For Higher VRAM GPUs**:
- `mistral-7b-instruct.Q6_K.gguf` (6GB+ VRAM)
- `mistral-7b-instruct.Q8_0.gguf` (8GB+ VRAM)

### Environment Variables

Create `.env` file in `backend/` directory:
```env
MODEL_URL=http://localhost:8080/completion
USE_LOCAL_MODEL=true
MAX_FILE_SIZE=52428800
CORS_ORIGINS=http://localhost:3000
```

### Custom Model Paths
```powershell
# Start with specific model
.\start.ps1 -ModelPath "C:\path\to\your\model.gguf"

# Skip model server (use fallback responses)
.\start.ps1 -SkipModel

# Backend only
.\start.ps1 -BackendOnly
```

## 📊 Sample Datasets

Try these datasets to explore the features:

### Sales Data (`examples/sales_data.csv`)
```csv
date,product,sales,region,price
2024-01-01,Widget A,150,North,25.99
2024-01-01,Widget B,200,South,15.50
...
```

### Customer Analytics (`examples/customer_data.csv`)
```csv
age,income,purchases,category,satisfaction
25,45000,12,electronics,4.2
34,67000,8,clothing,3.8
...
```

### Time Series (`examples/metrics.csv`)
```csv
timestamp,cpu_usage,memory_usage,requests
2024-01-01 00:00:00,45.2,67.8,1250
2024-01-01 01:00:00,52.1,71.2,1420
...
```

## 🚨 Troubleshooting

### Common Issues

**Model Server Won't Start**:
```powershell
# Check GPU memory
nvidia-smi

# Try smaller model
# Download Q4_K_S instead of Q4_K_M version
```

**Backend Connection Error**:
```powershell
# Check if port 5000 is available
netstat -an | findstr :5000

# Start backend manually
cd backend
python -m uvicorn app:app --host 0.0.0.0 --port 5000 --reload
```

**Frontend Build Errors**:
```powershell
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Memory Issues**:
```powershell
# Monitor memory usage
Get-Process | Where-Object {$_.ProcessName -like "*python*" -or $_.ProcessName -like "*node*"}

# Reduce model size or use CPU mode
```

### Performance Optimization

**For Better GPU Performance**:
- Update NVIDIA drivers
- Close other GPU-intensive applications
- Use `Q4_K_M` model for balanced performance

**For CPU-Only Systems**:
- Edit `model_server.py` to force CPU mode
- Expect slower inference times
- Consider using the fallback mode

## 🤝 Development

### Backend Development
```powershell
cd backend
python -m uvicorn app:app --reload --port 5000
```

### Frontend Development
```powershell
cd frontend
npm start
```

### Adding New Chart Types
1. Update `types.ts` with new chart type
2. Add handler in `ChartVisualization.tsx`
3. Update backend chart generation logic

### Custom AI Prompts
Edit the prompt generation in `backend/app.py`:
```python
def generate_insights_prompt(summary: Dict[str, Any]) -> str:
    # Customize your prompts here
    prompt = f"""Your custom analysis prompt..."""
    return prompt
```

## 📝 API Documentation

### Upload and Analyze
```http
POST /analyze
Content-Type: multipart/form-data

file: [CSV/Excel file]
```

### Generate Chart Data
```http
POST /generate-chart-data
Content-Type: multipart/form-data

file: [CSV/Excel file]
chart_config: {"type": "scatter", "x_column": "col1", "y_column": "col2"}
```

### Health Check
```http
GET /health
```

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- **Mistral AI** for the excellent 7B Instruct model
- **TheBloke** for GGUF quantizations
- **llama.cpp** team for the inference engine
- **FastAPI** and **React** communities

## 📧 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)
- **Documentation**: [Wiki](https://github.com/your-repo/wiki)

---

**⭐ Star this project if it helps you analyze your data better!**