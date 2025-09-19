"""
Simple local model server using Hugging Face Transformers
Alternative to llama.cpp for systems without build tools
"""

from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
import torch
from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn
import json
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Local Model Server", version="1.0.0")

class CompletionRequest(BaseModel):
    prompt: str
    n_predict: int = 300
    temperature: float = 0.7
    top_p: float = 0.9
    top_k: int = 40
    repeat_penalty: float = 1.1
    stop: list = []

class ModelServer:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.pipeline = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Using device: {self.device}")
    
    def load_model(self, model_name="microsoft/DialoGPT-medium"):
        """Load a smaller model suitable for data analysis tasks"""
        try:
            logger.info(f"Loading model: {model_name}")
            
            # For systems with limited VRAM, use a smaller model
            if torch.cuda.is_available():
                gpu_memory = torch.cuda.get_device_properties(0).total_memory / 1024**3
                logger.info(f"GPU Memory: {gpu_memory:.1f} GB")
                
                if gpu_memory < 6:  # Less than 6GB, use a very small model
                    model_name = "distilgpt2"
                elif gpu_memory < 8:  # Less than 8GB, use a medium model
                    model_name = "gpt2"
                else:
                    model_name = "gpt2-medium"
            else:
                model_name = "distilgpt2"  # CPU fallback
            
            logger.info(f"Selected model: {model_name}")
            
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            
            # Add padding token if it doesn't exist
            if self.tokenizer.pad_token is None:
                self.tokenizer.pad_token = self.tokenizer.eos_token
            
            # Load model with appropriate settings for available memory
            model_kwargs = {
                "torch_dtype": torch.float16 if torch.cuda.is_available() else torch.float32,
                "device_map": "auto" if torch.cuda.is_available() else None,
                "low_cpu_mem_usage": True
            }
            
            self.model = AutoModelForCausalLM.from_pretrained(
                model_name, 
                **model_kwargs
            )
            
            # Create text generation pipeline
            self.pipeline = pipeline(
                "text-generation",
                model=self.model,
                tokenizer=self.tokenizer,
                device=0 if torch.cuda.is_available() else -1,
                torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32
            )
            
            logger.info("Model loaded successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            return False
    
    def generate_completion(self, request: CompletionRequest):
        """Generate text completion"""
        try:
            if self.pipeline is None:
                raise Exception("Model not loaded")
            
            # Enhanced prompt for data analysis
            enhanced_prompt = f"""You are a data analysis expert. Analyze the following data and provide insights in JSON format.

{request.prompt}

Response (JSON format):"""
            
            # Generate response
            result = self.pipeline(
                enhanced_prompt,
                max_new_tokens=request.n_predict,
                temperature=request.temperature,
                top_p=request.top_p,
                top_k=request.top_k,
                repetition_penalty=request.repeat_penalty,
                do_sample=True,
                pad_token_id=self.tokenizer.eos_token_id,
                eos_token_id=self.tokenizer.eos_token_id
            )
            
            # Extract generated text
            generated_text = result[0]['generated_text']
            
            # Remove the prompt from the response
            response_text = generated_text[len(enhanced_prompt):].strip()
            
            # Try to clean up the response
            for stop_word in request.stop:
                if stop_word in response_text:
                    response_text = response_text.split(stop_word)[0]
            
            return {"content": response_text}
            
        except Exception as e:
            logger.error(f"Generation failed: {str(e)}")
            return {"content": f"Error: {str(e)}"}

# Global model server instance
model_server = ModelServer()

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    success = model_server.load_model()
    if not success:
        logger.warning("Failed to load model, will use fallback responses")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    model_loaded = model_server.pipeline is not None
    return {
        "status": "healthy" if model_loaded else "degraded",
        "model_loaded": model_loaded,
        "device": model_server.device
    }

@app.post("/completion")
async def completion(request: CompletionRequest):
    """Text completion endpoint compatible with llama.cpp"""
    try:
        if model_server.pipeline is None:
            # Fallback response for data analysis
            fallback_response = {
                "insights": [
                    "Dataset analysis requires examining statistical distributions",
                    "Look for correlations between numeric variables",
                    "Check for missing values and outliers in the data"
                ],
                "chart_recommendations": [
                    {"type": "histogram", "column": "numeric_column", "title": "Distribution Analysis"},
                    {"type": "scatter", "x_column": "x_var", "y_column": "y_var", "title": "Correlation Analysis"},
                    {"type": "bar", "x_column": "category", "y_column": "value", "title": "Category Analysis"}
                ],
                "data_quality_issues": ["Check for missing values", "Validate data types"],
                "next_steps": ["Clean data", "Explore relationships", "Build visualizations"]
            }
            return {"content": json.dumps(fallback_response, indent=2)}
        
        return model_server.generate_completion(request)
        
    except Exception as e:
        logger.error(f"Completion endpoint error: {str(e)}")
        return {"content": f"Error processing request: {str(e)}"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8080, reload=True)