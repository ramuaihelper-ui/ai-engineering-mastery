# Optimal Architecture: Smart Model Selection

## TL;DR - The 80/20 Solution

**Don't use one model per chapter.** That's 100+ models!

**Use:**
- ✅ **ONE** embedding model (nomic-embed-text) - for consistency
- ✅ **2-3** LLMs in your toolbox - for different tasks
- ✅ **Smart router** - picks the right model for the job

---

## The Problem with "Model per Chapter"

### Why It's Overkill:

| Approach | Models Needed | RAM Required | Setup Time |
|----------|---------------|--------------|------------|
| **Per Chapter** | 100+ (6 subjects × ~15 chapters) | 200GB+ | Weeks |
| **Per Subject** | 6 (Biology, Physics, etc.) | 12-24GB | Days |
| **Smart Router** | 2-3 | 4-8GB | Hours |

**Per Chapter = Impossible.** Why?
- NCERT has 6 subjects × 15 chapters × 3 grades = **270 chapters**
- Even small models (2GB) = **540GB RAM needed**
- Download time: Weeks
- Management nightmare

**Per Subject = Better, but still wrong.** Why?
- Subject doesn't matter as much as **task type** does
- "What is cell wall?" needs simple answer (any model)
- "Explain quantum entanglement" needs smart model
- "Generate practice questions" needs creative model

---

## The Optimal Architecture: "Tournament Model Selection"

```
User Question
    ↓
[Router analyzes question]
    ↓
    ├─ Complexity Analysis
    │   ├─ Simple fact? → llama3.2 (fast, 0.5s)
    │   ├─ Concept explanation? → kimi-k2.5 (smart, 2s)
    │   └─ Complex reasoning? → kimi-k2.5 (deep, 3s)
    │
    ├─ Task Type Analysis
    │   ├─ Q&A → Any model
    │   ├─ Question Generation → kimi-k2.5 (creative)
    │   ├─ Summarization → llama3.2 (fast)
    │   └─ Translation → kimi-k2.5 (nuanced)
    │
    └─ Performance Constraints
        ├─ Quick response needed? → llama3.2
        ├─ Accuracy critical? → kimi-k2.5
        └─ Battery saver? → llama3.2
    ↓
[Selected Model processes chunks]
    ↓
Answer delivered
```

---

## Recommended Model Arsenal (3 models max)

### 1. Fast Model: llama3.2 (Primary)

**Use for:**
- ✅ Simple Q&A
- ✅ Quick lookups
- ✅ Summaries
- ✅ First-pass answers
- ✅ Speed-critical situations

**Specs:**
- Size: 2GB
- RAM: 2-3GB
- Speed: 10-50 tokens/sec
- Quality: Good for factual queries

**When to use:** 70% of queries

```javascript
if (complexity < 0.4 && !requiresCreativity) {
  return "llama3.2:latest";
}
```

### 2. Smart Model: kimi-k2.5 (Fallback)

**Use for:**
- ✅ Complex explanations
- ✅ Question generation
- ✅ Creative tasks
- ✅ When llama3.2 fails
- ✅ Hinglish (better language nuance)

**Specs:**
- Size: 4-5GB
- RAM: 4-6GB  
- Speed: 5-15 tokens/sec
- Quality: Excellent reasoning

**When to use:** 30% of queries

```javascript
if (complexity > 0.6 || requiresCreativity || previousAnswerWasWeak) {
  return "kimi-k2.5:cloud";
}
```

### 3. Tiny Fallback: qwen2.5:0.5b (Emergency)

**Use for:**
- ✅ Very limited resources
- ✅ Edge cases
- ✅ Battery saving mode

**Specs:**
- Size: 300MB
- RAM: 500MB
- Speed: 30+ tokens/sec
- Quality: Basic

**When to use:** Emergency only

---

## Subject-Agnostic Architecture

**Key Insight:** The best model isn't based on the subject, it's based on the **query characteristics**.

### What Actually Matters:

| Factor | Impact | Detection |
|--------|--------|-----------|
| **Complexity** | High | Question length, word difficulty |
| **Creativity needed** | High | Generation tasks, explanations |
| **Language nuance** | Medium | Hinglish, idioms, cultural context |
| **Speed requirement** | Medium | User settings, network conditions |
| **Subject** | LOW | Biology vs Physics doesn't change model choice |

### Subject Doesn't Matter Because:

```
Question: "What is ATP?"
- Biology: "Energy currency of cell..."
- Chemistry: "Adenosine triphosphate..."
- Same complexity → Same model (llama3.2)

Question: "Explain Krebs cycle"
- Complex multi-step process
- High complexity → Smart model (kimi-k2.5)

Question: "Generate creative Hinglish poem about cells"
- Requires creativity + language
- Creative task → kimi-k2.5
```

---

## Implementation: SmartRouter

```javascript
import { ChatOllama } from "@langchain/ollama";

class SmartModelRouter {
  constructor() {
    // Setup all models once
    this.models = {
      fast: new ChatOllama({
        model: "llama3.2:latest",
        temperature: 0.7
      }),
      smart: new ChatOllama({
        model: "kimi-k2.5:cloud",
        temperature: 0.8
      }),
      tiny: new ChatOllama({
        model: "qwen2.5:0.5b",
        temperature: 0.5
      })
    };
    
    this.stats = {
      requests: { fast: 0, smart: 0, tiny: 0 },
      avgResponseTime: { fast: [], smart: [], tiny: [] },
      cacheHits: 0
    };
  }

  /**
   * Analyze query and select best model
   */
  async selectModel(query, options = {}) {
    // Step 1: Check cache (simple queries cached with fast model)
    const cacheKey = this.getCacheKey(query);
    if (this.cache.has(cacheKey) && !options.requireSmart) {
      this.stats.cacheHits++;
      return { model: "fast", cached: true, result: this.cache.get(cacheKey) };
    }

    // Step 2: Analyze complexity
    const analysis = this.analyzeQuery(query);
    
    // Step 3: Select based on rules
    let selection = this.applyRules(analysis, options);
    
    // Step 4: Check resource constraints
    selection = this.applyConstraints(selection, options);
    
    return selection;
  }

  /**
   * Analyze query characteristics
   */
  analyzeQuery(query) {
    const analysis = {
      length: query.length,
      wordCount: query.split(/\s+/).length,
      complexity: 0,
      creativityRequred: false,
      languageNuance: false,
      keywords: []
    };

    // Complexity indicators
    const complexityWords = [
      "explain", "compare", "contrast", "analyze", 
      "evaluate", "synthesize", "why does", "how does",
      "relationship between", "implications", "significance"
    ];
    
    const creativityWords = [
      "generate", "create", "write", "poem", "story",
      "imagine", "design", "compose", "devise"
    ];
    
    const nuanceWords = [
      "hinglish", "hindi", "culture", "translate", 
      "meaning", "subtle", "nuanced", "context"
    ];

    // Calculate complexity score (0.0 - 1.0)
    let complexityScore = 0;
    
    // Longer = more complex
    if (analysis.wordCount > 20) complexityScore += 0.2;
    if (analysis.wordCount > 50) complexityScore += 0.2;
    
    // Complexity words
    complexityWords.forEach(word => {
      if (query.toLowerCase().includes(word)) {
        complexityScore += 0.1;
        analysis.keywords.push(word);
      }
    });
    
    // Creativity required
    creativityWords.forEach(word => {
      if (query.toLowerCase().includes(word)) {
        analysis.creativityRequred = true;
        analysis.keywords.push(word);
      }
    });
    
    // Language nuance
    nuanceWords.forEach(word => {
      if (query.toLowerCase().includes(word)) {
        analysis.languageNuance = true;
        analysis.keywords.push(word);
      }
    });
    
    analysis.complexity = Math.min(complexityScore, 1.0);
    
    // Determine query type
    if (query.includes("?") && analysis.wordCount < 10) {
      analysis.type = "simple_qa";
    } else if (analysis.creativityRequred) {
      analysis.type = "creative";
    } else if (analysis.complexity > 0.6) {
      analysis.type = "complex_reasoning";
    } else if (analysis.languageNuance) {
      analysis.type = "translation";
    } else {
      analysis.type = "standard_qa";
    }

    return analysis;
  }

  /**
   * Apply routing rules
   */
  applyRules(analysis, options) {
    // Rule 1: Explicit override
    if (options.preferSpeed) {
      return { model: "fast", reason: "User requested speed" };
    }
    if (options.requireAccuracy) {
      return { model: "smart", reason: "Accuracy critical" };
    }

    // Rule 2: Task-based
    if (analysis.type === "creative" || analysis.type === "translation") {
      return { model: "smart", reason: "Requires creativity/language nuance" };
    }
    
    if (analysis.type === "simple_qa" && analysis.complexity < 0.4) {
      return { model: "fast", reason: "Simple factual query" };
    }
    
    if (analysis.type === "complex_reasoning") {
      return { model: "smart", reason: "Complex reasoning required" };
    }

    // Rule 3: Complexity-based
    if (analysis.complexity < 0.3) {
      return { model: "fast", reason: "Low complexity" };
    } else if (analysis.complexity > 0.7) {
      return { model: "smart", reason: "High complexity" };
    }

    // Default: Start with fast, upgrade if needed
    return { model: "fast", canUpgrade: true, reason: "Default, upgradable" };
  }

  /**
   * Apply resource constraints
   */
  applyConstraints(selection, options) {
    // Memory constraint
    if (options.memoryConstraint) {
      if (options.memoryConstraint === "low") {
        return { model: "tiny", reason: "Low memory mode" };
      }
    }

    // Battery saver
    if (options.batterySaver) {
      selection.model = "fast"; // Less power than smart
      selection.reason += " (battery saver)";
    }

    // Network constraint
    if (options.offlineOnly) {
      // llama3.2 works offline, kimi might need cloud
      // (unless kimi is local via Ollama)
      selection.model = "fast"; 
    }

    return selection;
  }

  /**
   * Execute query with selected model
   */
  async query(prompt, context, options = {}) {
    const startTime = Date.now();
    
    // Select model
    const selection = await this.selectModel(prompt, options);
    
    // Get model instance
    const model = this.models[selection.model];
    
    // Execute
    const response = await model.invoke(this.buildPrompt(prompt, context));
    
    const duration = Date.now() - startTime;
    
    // Track stats
    this.stats.requests[selection.model]++;
    this.stats.avgResponseTime[selection.model].push(duration);
    
    // Check if we should try smarter model (for upgradable queries)
    if (selection.canUpgrade && this.shouldUpgrade(response.content)) {
      console.log("🔄 Upgrading to smart model...");
      return this.queryWithModel("smart", prompt, context);
    }
    
    return {
      answer: response.content,
      model: selection.model,
      reason: selection.reason,
      duration: duration,
      complexity: selection.complexity
    };
  }

  /**
   * Check if answer is weak and needs upgrade
   */
  shouldUpgrade(answer) {
    // Indicators of weak answer:
    const weakIndicators = [
      "i don't know",
      "i'm not sure",
      "cannot answer",
      "don't have information"
    ];
    
    const isWeak = weakIndicators.some(indicator => 
      answer.toLowerCase().includes(indicator)
    );
    
    // Also check if answer is too short (might be incomplete)
    const isTooShort = answer.length < 50;
    
    return isWeak || isTooShort;
  }

  /**
   * Direct query with specific model
   */
  async queryWithModel(modelName, prompt, context) {
    const model = this.models[modelName];
    const response = await model.invoke(this.buildPrompt(prompt, context));
    return {
      answer: response.content,
      model: modelName,
      upgraded: true
    };
  }

  buildPrompt(question, context) {
    return `Context:\n${context}\n\nQuestion: ${question}\n\nAnswer:`;
  }

  getCacheKey(query) {
    // Simple hash for caching
    return query.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 50);
  }

  getStats() {
    return {
      ...this.stats,
      distribution: {
        fast: this.stats.requests.fast,
        smart: this.stats.requests.smart,
        tiny: this.stats.requests.tiny
      },
      percentages: {
        fast: (this.stats.requests.fast / Object.values(this.stats.requests).reduce((a,b) => a+b, 0) * 100).toFixed(1),
        smart: (this.stats.requests.smart / Object.values(this.stats.requests).reduce((a,b) => a+b, 0) * 100).toFixed(1)
      }
    };
  }
}

export { SmartModelRouter };
```

---

## Usage Examples

```javascript
const router = new SmartModelRouter();

// Example 1: Simple fact
const q1 = await router.query("What is cell wall?", context);
console.log(q1);
// { model: "fast", duration: 800ms, reason: "Simple factual query" }

// Example 2: Complex explanation
const q2 = await router.query("Explain the relationship between photosynthesis and cellular respiration", context);
console.log(q2);
// { model: "smart", duration: 2500ms, reason: "Complex reasoning required" }

// Example 3: Creative task
const q3 = await router.query("Generate 5 creative practice questions about cell division", context);
console.log(q3);
// { model: "smart", duration: 3000ms, reason: "Requires creativity" }

// Example 4: Hinglish
const q4 = await router.query("Explain photosynthesis in conversational Hinglish", context);
console.log(q4);
// { model: "smart", duration: 2000ms, reason: "Requires language nuance" }

// Example 5: Speed mode
const q5 = await router.query("What is force?", context, { preferSpeed: true });
console.log(q5);
// { model: "fast", duration: 500ms, reason: "User requested speed" }

console.log(router.getStats());
// { distribution: { fast: 3, smart: 2 }, percentages: { fast: "60%", smart: "40%" } }
```

---

## Integration with Context Manager

```javascript
class NCERTTutor {
  constructor() {
    this.contextManager = new NCERTContextManager();
    this.modelRouter = new SmartModelRouter();
  }

  async ask(subject, chapter, question, options = {}) {
    // Step 1: Hot reload context
    await this.contextManager.loadContext(subject, chapter);
    
    // Step 2: Retrieve relevant chunks
    const chunks = await this.contextManager.getRelevantChunks(question, 3);
    const context = chunks.map(c => c.pageContent).join("\n\n");
    
    // Step 3: Smart model selects best LLM
    const answer = await this.modelRouter.query(question, context, options);
    
    return {
      ...answer,
      subject,
      chapter,
      sources: chunks.map(c => ({ page: c.metadata.page }))
    };
  }
}

// Usage
const tutor = new NCERTTutor();

// Auto-selects model based on question
const r1 = await tutor.ask("Biology", "Cell Unit of Life", "What is cell wall?");
// → fast model (simple fact)

const r2 = await tutor.ask("Biology", "Cell Unit of Life", "Explain the cell theory");
// → smart model (complex explanation)
```

---

## Cost/Benefit Analysis

### Model per Chapter ❌

- **Setup:** 270 models × 2 hours = **540 hours**
- **Storage:** 270 × 2GB = **540GB**
- **RAM:** 270 × 2GB = **540GB**
- **Management:** Impossible to maintain
- **Value Gained:** Zero (same as 3 models)

### Subject-Agnostic Smart Router ✅

- **Setup:** 3 models × 10 minutes = **30 minutes**
- **Storage:** 3 × 2-5GB = **~10GB**
- **RAM:** 3 × 2-4GB = **~10GB max** (load on demand)
- **Management:** One config file
- **Value Gained:** Optimal cost/quality tradeoff

---

## Best Practice: Load Models on Demand

```javascript
class LazyModelLoader {
  constructor() {
    this.models = new Map();
    this.loadedModels = new Set();
  }

  async getModel(name) {
    if (!this.models.has(name)) {
      console.log(`🔄 Loading ${name} into RAM...`);
      
      const model = new ChatOllama({ model: name });
      this.models.set(name, model);
      this.loadedModels.add(name);
      
      // Keep only last 2 models in RAM
      if (this.loadedModels.size > 2) {
        const oldest = this.loadedModels.values().next().value;
        this.unloadModel(oldest);
      }
    }
    return this.models.get(name);
  }

  unloadModel(name) {
    console.log(`🗑️  Unloading ${name} from RAM...`);
    this.models.delete(name);
    this.loadedModels.delete(name);
    // Garbage collector will free memory
  }
}
```

**Result:** Always ≤2 models in RAM at any time.

---

## Summary

| Architecture | Models | Storage | RAM | Runtime | Best For |
|-------------|--------|---------|-----|---------|----------|
| **Per Chapter** | 270 | 540GB | 540GB | ∞ | ❌ Impossible |
| **Per Subject** | 6 | 12GB | 12GB | Days | ❌ Overkill |
| **Two-Model** | 2 | 6GB | 6GB | Hours | ✅ Simple |
| **Smart Router** | 3 | 10GB | 4-8GB | Hours | ✅ Optimal |

### My Recommendation: **Smart Router**

**Why:**
1. 2-3 models cover 99% of use cases
2. Subject doesn't matter, task type does
3. Automatic model selection = zero user friction
4. 70% fast model = speed, 30% smart model = quality
5. Easy to maintain, easy to extend

**Next session:** We'll implement 2-model version first, add router in Session 4. 🦋