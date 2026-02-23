// Model Upgrade Configuration
// Switch to better models for superior question quality and tutoring

export const modelTiers = {
  // Current (baseline)
  standard: {
    llm: "kimi-k2.5:cloud",
    fastLlm: "llama3.2:latest",
    temperature: 0.7,
    questionTemp: 0.8,
    tutoringTemp: 0.6,
    description: "Current cloud models"
  },
  
  // UPGRADED - Higher quality (7B parameter model)
  upgraded: {
    llm: "qwen2.5:7b",  // Download this
    fastLlm: "llama3.2:latest",  // Keep for speed
    temperature: 0.6,  // Lower = more focused
    questionTemp: 0.7,  // Slightly creative for questions
    tutoringTemp: 0.5,  // Lower = more precise hints
    description: "Qwen 2.5 7B - Better reasoning, more accurate"
  },
  
  // PREMIUM - Best quality (requires download)
  premium: {
    llm: "qwen2.5:14b",  // Download this - much better
    fastLlm: "qwen2.5:7b",  // Fast but quality
    temperature: 0.5,
    questionTemp: 0.6,
    tutoringTemp: 0.4,
    description: "Qwen 2.5 14B - Excellent physics reasoning"
  },
  
  // ULTRA - Top tier (large, slow)
  ultra: {
    llm: "phi4:latest",  // Microsoft's best
    fastLlm: "qwen2.5:7b",
    temperature: 0.4,
    questionTemp: 0.5,
    tutoringTemp: 0.3,
    description: "Phi-4 - State of the art for tutoring"
  }
};

// Active tier - change this to upgrade
export const activeTier = "upgraded";

// Get current config
export const getModelConfig = () => modelTiers[activeTier];

// Check if model is available
export const checkModelAvailability = async (baseUrl = "http://localhost:11434") => {
  try {
    const response = await fetch(`${baseUrl}/api/tags`);
    const data = await response.json();
    const availableModels = data.models.map(m => m.name);
    
    const config = getModelConfig();
    const hasLLM = availableModels.includes(config.llm);
    const hasFast = availableModels.includes(config.fastLlm);
    
    return {
      available: hasLLM,
      fastAvailable: hasFast,
      models: availableModels,
      config,
      ready: hasLLM
    };
  } catch (e) {
    return { available: false, error: e.message };
  }
};
