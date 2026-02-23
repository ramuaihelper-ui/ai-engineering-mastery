# Model Upgrade Guide for NCERT AI Tutor

## Current Models

| Task | Current Model | Status |
|------|--------------|--------|
| **Embeddings** | `nomic-embed-text` | ✅ Good (768-dim, fast) |
| **Question Generation** | `kimi-k2.5:cloud` | ⚠️ Okay but can be better |
| **Tutoring/Hints** | `kimi-k2.5:cloud` | ⚠️ Okay |
| **Quick QA** | `llama3.2` | ⚠️ Fast but shallow |

## Recommended Upgrades (Ollama Pro)

### Option 1: Best Quality ⭐
```javascript
// config.js
export const models = {
  // For embeddings (keep this - it's great)
  embed: "nomic-embed-text:latest",
  
  // For question generation - UPGRADE THIS
  generator: "qwen2.5:72b",  // or "mistral-large:123b"
  
  // For tutoring/hints - UPGRADE THIS
  tutor: "claude-3-opus:latest",  // if available, or "qwen2.5:72b"
  
  // For quick responses
  fast: "llama3.2:latest"
}
```

**Benefits:**
- 72B parameters = deeper physics understanding
- Better at complex derivations
- Superior hint quality
- More natural explanations

**Trade-offs:**
- ~5-10x slower
- ~10x more RAM (18-36GB vs 4GB)
- Higher cost if using cloud

---

### Option 2: Best Speed/Quality Balance ⚡
```javascript
export const models = {
  embed: "nomic-embed-text:latest",
  
  // Mixtral - fast but high quality
  generator: "mixtral:8x7b",
  
  // Same for tutoring
  tutor: "mixtral:8x7b",
  
  fast: "llama3.2:latest"
}
```

**Benefits:**
- Mixtral = 8 experts, very good quality
- Faster than 72B models
- 26GB RAM needed
- Great for physics concepts

---

### Option 3: Current Setup (Optimized)
```javascript
export const models = {
  embed: "nomic-embed-text:latest",
  generator: "kimi-k2.5:cloud",
  tutor: "kimi-k2.5:cloud", 
  fast: "llama3.2:latest"
}
```

Just optimize prompts instead of changing models.

---

## What Difference Would You See?

### Current (kimi-k2.5):
```
Question: "What does changing electric field produce?"
→ Answer: "A magnetic field" ✓
→ Hint: "Think about Maxwell" ✓
```

### With 72B Model:
```
Question: "In Maxwell's theory, what does a time-varying 
           electric field induce, and how does this relate 
           to the displacement current between capacitor plates?"
→ Answer: "A time-varying electric field induces a magnetic 
           field, which manifests as 'displacement current' 
           even in regions without physical charge carriers, 
           such as between capacitor plates or in vacuum."
→ Hint Level 1: "Consider a charging capacitor..."
→ Hint Level 2: "Ampere's original law had a limitation..."
→ Hint Level 3: "The missing term that makes equations 
                 symmetric involves ε₀ dΦE/dt"
→ Explanation: "Maxwell realized that just as Faraday's law 
                shows changing magnetic fields create electric 
                fields, symmetry demands..."
```

**The 72B model gives you:**
1. **More sophisticated questions** (not just "what" but "explain the relationship")
2. **Better graduated hints** (truly Socratic, builds understanding)
3. **Deeper explanations** (connects concepts, shows intuition)
4. **Better misconceptions detection** (catures subtle student errors)

---

## My Recommendation

**For your 3 hours/week study sessions:**

1. **Keep current models** for now
2. **Focus on** finishing the UI
3. **Upgrade after** you have full workflow

**Why:**
- Current system WORKS (we just proved it)
- Better to have complete system than perfect models
- Can hot-swap models later without changing code

**But if you want to upgrade NOW:**
```bash
ollama pull qwen2.5:72b
ollama pull mixtral:8x7b
```

Then update `src/orchestrator/Pipeline.js`:
```javascript
llmModel: options.llmModel || "qwen2.5:72b"
```

---

## Quick Test

Want to see the difference right now? I can:

1. Pull a larger model
2. Regenerate questions with it
3. Show you side-by-side comparison

Just say: **"Upgrade models now"** and I'll do it!

Otherwise - continue with the beautiful UI? 🎨