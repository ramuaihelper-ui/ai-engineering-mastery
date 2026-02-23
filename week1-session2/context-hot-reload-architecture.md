# Hot Reload Architecture: Subject/Chapter Isolation

## The Vision

```
User: "Switch to Biology, Chapter 3"
         ↓
    [Hot Reload]
         ↓
Unload: chemistry-ch2 (old context)
  Load: biology-ch3 (new context)
         ↓
LLM: "Ready! Ask about Cell Division"
```

**Key Benefits:**
- ✅ No cross-contamination between subjects
- ✅ Faster retrieval (less data to search)
- ✅ Memory efficient (unload what you don't need)
- ✅ Clean slate per chapter
- ✅ Multi-user support possible

---

## 3 Architecture Options

### Option 1: Multiple Collections (Recommended)

**Best For:** Chroma, clear separation

```
Vector Database
├── Collection: "biology-ch1" (Cell: The Unit of Life)
├── Collection: "biology-ch2" (Cell Division)
├── Collection: "biology-ch3" (Tissues)
├── Collection: "physics-ch1" (Motion)
├── Collection: "physics-ch2" (Force)
└── Collection: "chemistry-ch1" (Matter)
```

**Pros:**
- ✅ Perfect isolation
- ✅ Fastest queries (smaller indexes)
- ✅ Easy load/unload
- ✅ Subject-specific embedding optimizations

**Cons:**
- ⚠️ More collections to manage
- ⚠️ Chroma server needs to handle multiple

---

### Option 2: Metadata Filtering (Flexible)

**Best For:** Single collection, dynamic filtering

```javascript
{
  text: "Cell wall is made of...",
  metadata: {
    subject: "biology",
    subjectCode: "BIO-10",
    chapter: "the-cell",
    chapterNumber: 1,
    chapterTitle: "Cell: The Unit of Life",
    page: 42,
    grade: "10",
    difficulty: "foundation"
  }
}
```

**Query with filter:**
```javascript
// Only search biology, chapter 1
const results = await vectorStore.similaritySearch(
  "what is cell wall made of?",
  5,
  {
    filter: {
      "subject": { "$eq": "biology" },
      "chapterNumber": { "$eq": 1 }
    }
  }
);
```

**Pros:**
- ✅ One collection to rule them all
- ✅ Cross-chapter queries possible
- ✅ Easier backup/restore

**Cons:**
- ⚠️ Slightly slower (searches all data, then filters)
- ⚠️ More complex query syntax
- ⚠️ Risk of filter mistakes = context leak

---

### Option 3: Multiple Databases (Ultimate Isolation)

**Best For:** sqlite-vec, maximum separation

```
/var/ncert-app/
├── biology.db
│   └── tables: ch1_vectors, ch2_vectors, ch3_vectors
├── physics.db
│   └── tables: ch1_vectors, ch2_vectors
└── chemistry.db
    └── table: ch1_vectors
```

**Pros:**
- ✅ Maximum isolation
- ✅ Can delete/move entire subjects
- ✅ Different DB optimizations per subject

**Cons:**
- ⚠️ Connection management overhead
- ⚠️ More complex setup

---

## Implementation: The "Context Manager"

### 1. Context Manager Class

```javascript
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OllamaEmbeddings } from "@langchain/ollama";
import { ChatOllama } from "@langchain/ollama";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

/**
 * ContextManager: Hot reload between subjects/chapters
 * Load one context at a time, clean switch, no baggage
 */
class NCERTContextManager {
  constructor(options = {}) {
    this.llm = new ChatOllama({
      model: options.llmModel || "llama3.2:latest",
      baseUrl: options.baseUrl || "http://localhost:11434"
    });
    
    this.embeddings = new OllamaEmbeddings({
      model: options.embeddingModel || "nomic-embed-text:latest",
      baseUrl: options.baseUrl || "http://localhost:11434"
    });
    
    this.chromaUrl = options.chromaUrl || "http://localhost:8000";
    
    // Track current context
    this.currentSubject = null;
    this.currentChapter = null;
    this.currentCollection = null;
    this.vectorStore = null;
    
    // Cache loaded contexts (optional - for quick switching)
    this.loadedContexts = new Map(); // "biology-ch1" -> vectorStore
    
    // Stats
    this.stats = {
      switches: 0,
      currentContextSize: 0,
      totalContextsLoaded: 0
    };
  }

  /**
   * Generate collection name from subject + chapter
   */
  getCollectionName(subject, chapter) {
    // Normalize: lowercase, alphanumeric, hyphenated
    const normalizedSubject = subject.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const normalizedChapter = chapter.toLowerCase().replace(/[^a-z0-9]/g, "-");
    return `${normalizedSubject}-${normalizedChapter}`;
  }

  /**
   * HOT RELOAD: Switch to new subject/chapter
   */
  async loadContext(subject, chapter, options = {}) {
    const collectionName = this.getCollectionName(subject, chapter);
    
    console.log(`\n🔄 HOT RELOAD --------------------------------`);
    console.log(`📚 From: ${this.currentSubject || "None"} → ${subject}`);
    console.log(`📖 From: ${this.currentChapter || "None"} → ${chapter}`);
    console.log(`💾 Collection: ${collectionName}`);
    
    // Check if already cached in memory
    if (this.loadedContexts.has(collectionName) && !options.forceReload) {
      console.log(`⚡ Using cached context`);
      this.vectorStore = this.loadedContexts.get(collectionName);
      this.currentSubject = subject;
      this.currentChapter = chapter;
      this.currentCollection = collectionName;
      return true;
    }
    
    // Load from Chroma
    try {
      this.vectorStore = await Chroma.fromExistingCollection(
        this.embeddings,
        {
          collectionName: collectionName,
          url: this.chromaUrl
        }
      );
      
      // Cache it
      this.loadedContexts.set(collectionName, this.vectorStore);
      
      this.stats.switches++;
      this.stats.totalContextsLoaded++;
      
      console.log(`✅ Context loaded: ${collectionName}`);
      console.log(`📊 Total switches: ${this.stats.switches}`);
      
    } catch (error) {
      if (error.message?.includes("does not exist")) {
        console.log(`⚠️  Context not found: ${collectionName}`);
        console.log(`💡 Need to ingest first! Use ingestPDF()`);
        return false;
      }
      throw error;
    }
    
    // Optional: Clear old contexts to save memory
    if (options.unloadOthers && this.loadedContexts.size > 1) {
      this.unloadOtherContexts(collectionName);
    }
    
    this.currentSubject = subject;
    this.currentChapter = chapter;
    this.currentCollection = collectionName;
    
    return true;
  }

  /**
   * INGEST: First-time PDF processing
   */
  async ingestPDF(subject, chapter, pdfPath, options = {}) {
    const collectionName = this.getCollectionName(subject, chapter);
    
    console.log(`\n📥 INGESTING ---------------------------------`);
    console.log(`📚 Subject: ${subject}`);
    console.log(`📖 Chapter: ${chapter}`);
    console.log(`📄 File: ${pdfPath}`);
    
    // Load PDF
    const loader = new PDFLoader(pdfPath);
    const docs = await loader.load();
    console.log(`📄 Loaded ${docs.length} pages`);
    
    // Tag with metadata for filtering
    const taggedDocs = docs.map((doc, i) => ({
      ...doc,
      metadata: {
        ...doc.metadata,
        subject: subject,
        subjectCode: this.getSubjectCode(subject),
        chapter: chapter,
        chapterNumber: options.chapterNumber || 1,
        grade: options.grade || "10",
        page: i + 1,
        timestamp: new Date().toISOString()
      }
    }));
    
    // Chunk
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: options.chunkSize || 1000,
      chunkOverlap: options.chunkOverlap || 200,
      separators: ["\n\n", "\n", ".", "?", "!"]
    });
    
    const chunks = await splitter.splitDocuments(taggedDocs);
    console.log(`✂️  Split into ${chunks.length} chunks`);
    
    // Create collection (or replace)
    console.log(`💾 Storing in: ${collectionName}`);
    
    try {
      // Try to delete existing collection
      // Note: Chroma doesn't expose delete easily, but we can create new
    } catch (e) {
      // Ignore
    }
    
    // Store in vector DB
    const vectorStore = await Chroma.fromDocuments(
      chunks,
      this.embeddings,
      {
        collectionName: collectionName,
        url: this.chromaUrl
      }
    );
    
    this.loadedContexts.set(collectionName, vectorStore);
    
    console.log(`✅ Ingested successfully!`);
    console.log(`📊 ${chunks.length} chunks stored`);
    
    return {
      subject,
      chapter,
      collectionName,
      pages: docs.length,
      chunks: chunks.length
    };
  }

  /**
   * QUERY: Only search current context
   */
  async query(question, options = {}) {
    if (!this.vectorStore) {
      throw new Error("No context loaded. Call loadContext() first.");
    }
    
    console.log(`\n🔍 QUERY ------------------------------------`);
    console.log(`❓ Question: ${question.substring(0, 60)}...`);
    console.log(`📚 Context: ${this.currentSubject} - ${this.currentChapter}`);
    
    const k = options.topK || 3;
    
    // Retrieve from current context ONLY
    const relevantDocs = await this.vectorStore.similaritySearch(question, k);
    
    console.log(`🎯 Retrieved ${relevantDocs.length} chunks`);
    
    // Build context
    const context = relevantDocs.map((doc, i) => 
      `[Passage ${i + 1} - Page ${doc.metadata?.page || "?"}]\n${doc.pageContent}`
    ).join("\n\n");
    
    // Answer
    const prompt = `Answer based ONLY on the provided context from ${this.currentSubject}, ${this.currentChapter}.

Context:
${context}

Question: ${question}

Answer concisely but completely. If not in context, say: "This isn't covered in ${this.currentSubject} ${this.currentChapter}."`;

    const response = await this.llm.invoke(prompt);
    
    return {
      answer: response.content,
      subject: this.currentSubject,
      chapter: this.currentChapter,
      sources: relevantDocs.map(d => ({
        content: d.pageContent.substring(0, 150),
        page: d.metadata?.page,
        similarity: d.metadata?.score
      }))
    };
  }

  /**
   * UNLOAD: Free memory
   */
  unloadContext() {
    console.log(`\n🗑️  UNLOADING --------------------------------`);
    console.log(`Context: ${this.currentSubject || "None"} - ${this.currentChapter || "None"}`);
    
    this.currentSubject = null;
    this.currentChapter = null;
    this.currentCollection = null;
    this.vectorStore = null;
    
    // Note: Actual memory freed by garbage collector
    console.log(`✅ Context unloaded`);
  }

  /**
   * UNLOAD OTHERS: Keep only current, free memory
   */
  unloadOtherContexts(keepCollection) {
    console.log(`\n🧹 Cleaning up old contexts...`);
    
    let removed = 0;
    for (const [name, store] of this.loadedContexts) {
      if (name !== keepCollection) {
        this.loadedContexts.delete(name);
        removed++;
      }
    }
    
    console.log(`🗑️  Removed ${removed} cached contexts`);
    console.log(`💾 Current memory: ${this.loadedContexts.size} contexts`);
  }

  /**
   * LIST: All available contexts
   */
  async listContexts() {
    // This would require Chroma client API
    // For now, return cached ones
    return Array.from(this.loadedContexts.keys());
  }

  /**
   * STATS: Current state
   */
  getStats() {
    return {
      ...this.stats,
      currentSubject: this.currentSubject,
      currentChapter: this.currentChapter,
      cachedContexts: this.loadedContexts.size,
      contextNames: Array.from(this.loadedContexts.keys())
    };
  }

  getSubjectCode(subject) {
    const codes = {
      "biology": "BIO",
      "physics": "PHY",
      "chemistry": "CHEM",
      "mathematics": "MATH",
      "history": "HIST",
      "geography": "GEO"
    };
    return codes[subject.toLowerCase()] || subject.toUpperCase().slice(0, 3);
  }
}

export { NCERTContextManager };
```

---

## Usage Examples

### 1. Ingest All Chapters First

```javascript
const ctx = new NCERTContextManager();

// Biology
await ctx.ingestPDF("Biology", "Cell Unit of Life", "./ncert/bio-ch1.pdf", { chapterNumber: 1, grade: "11" });
await ctx.ingestPDF("Biology", "Cell Division", "./ncert/bio-ch2.pdf", { chapterNumber: 2, grade: "11" });
await ctx.ingestPDF("Biology", "Tissues", "./ncert/bio-ch3.pdf", { chapterNumber: 3, grade: "11" });

// Physics
await ctx.ingestPDF("Physics", "Motion", "./ncert/phy-ch1.pdf", { chapterNumber: 1, grade: "11" });
await ctx.ingestPDF("Physics", "Force", "./ncert/phy-ch2.pdf", { chapterNumber: 2, grade: "11" });
```

### 2. Hot Reload Between Contexts

```javascript
// Student in Biology Ch 1
await ctx.loadContext("Biology", "Cell Unit of Life");
const q1 = await ctx.query("What is a cell wall made of?");
console.log(q1.answer);
// Answer comes ONLY from Cell Unit of Life

// Student switches to Biology Ch 2
await ctx.loadContext("Biology", "Cell Division");
const q2 = await ctx.query("What happens in metaphase?");
console.log(q2.answer);
// Answer comes ONLY from Cell Division

// Student switches to Physics
await ctx.loadContext("Physics", "Motion");
const q3 = await ctx.query("What is Newton's first law?");
console.log(q3.answer);
// Answer comes ONLY from Physics Motion
```

### 3. Check Current Context

```javascript
console.log(ctx.getStats());
// {
//   switches: 3,
//   currentSubject: "Physics",
//   currentChapter: "Motion",
//   cachedContexts: 3,
//   contextNames: ["biology-cell-unit-of-life", "biology-cell-division", "physics-motion"]
// }
```

### 4. Memory-Conscious Mode

```javascript
// Load new, unload old (saves RAM)
await ctx.loadContext("Chemistry", "Matter", {
  unloadOthers: true  // Free memory
});
// Now only Chemistry-Matter loaded
```

```
🔄 HOT RELOAD --------------------------------
📚 From: Physics → Chemistry
📖 From: Motion → Matter
💾 Collection: chemistry-matter
🧹 Cleaning up old contexts...
🗑️  Removed 1 cached contexts
💾 Current memory: 1 contexts
✅ Context loaded: chemistry-matter
```

---

## Advanced: React Native Integration

### Context Switcher UI

```javascript
// React Native Component
import { NCERTContextManager } from "./ncert-context-manager";

function NCERTTutor() {
  const [ctx] = useState(new NCERTContextManager());
  const [currentSubject, setCurrentSubject] = useState(null);
  const [currentChapter, setCurrentChapter] = useState(null);
  const [loading, setLoading] = useState(false);

  const switchContext = async (subject, chapter) => {
    setLoading(true);
    await ctx.loadContext(subject, chapter);
    setCurrentSubject(subject);
    setCurrentChapter(chapter);
    setLoading(false);
    
    Alert.alert("Context Switched", `Now studying ${subject}: ${chapter}`);
  };

  return (
    <View>
      <Picker
        selectedValue={currentSubject}
        onValueChange={(subject) => setCurrentSubject(subject)}
      >
        <Picker.Item label="Select Subject" value={null} />
        <Picker.Item label="Biology" value="Biology" />
        <Picker.Item label="Physics" value="Physics" />
        <Picker.Item label="Chemistry" value="Chemistry" />
      </Picker>

      {currentSubject === "Biology" && (
        <Picker onValueChange={switchContext} >
          <Picker.Item label="Ch 1: Cell Unit of Life" value={["Biology", "Cell Unit of Life"]} />
          <Picker.Item label="Ch 2: Cell Division" value={["Biology", "Cell Division"]} />
          <Picker.Item label="Ch 3: Tissues" value={["Biology", "Tissues"]} />
        </Picker>
      )}

      {loading && <ActivityIndicator />}

      {currentChapter && (
        <ChatInterface 
          context={ctx}
          subject={currentSubject}
          chapter={currentChapter}
        />
      )}
    </View>
  );
}
```

---

## Comparison: Context Isolation vs Everything

| Aspect | One Big Collection | Multiple Collections | Context Switching |
|--------|-------------------|---------------------|-------------------|
| **Isolation** | ⚠️ Risk of mix-up | ✅ Perfect | ✅ Perfect |
| **Search Speed** | ⚠️ Slower (more docs) | ✅ Fast (smaller) | ✅ Fast |
| **Memory** | ⚠️ All loaded | ⚠️ All loaded | ✅ Load only what's needed |
| **Switch Time** | ✅ Instant | ✅ Instant | ⚠️ ~100-500ms |
| **Flexibility** | ✅ Cross-chapter easily | ❌ Stuck in one | ✅ Choose on the fly |
| **Backup** | ⚠️ One big file | ✅ Per subject | ✅ Per chapter |
| **Multi-user** | ⚠️ Complex | ⚠️ Separate collections | ✅ Per user-chapter |

**Winner: Context Switching with Multiple Collections**

---

## Database Schema

### For sqlite-vec (Multiple Tables)

```javascript
// Subject = Database, Chapter = Table

class SQLiteContextManager {
  constructor(basePath = "./ncert-data") {
    this.basePath = basePath;
    this.currentDb = null;
    this.currentTable = null;
  }

  async loadContext(subject, chapter) {
    const dbPath = `${this.basePath}/${subject.toLowerCase()}.db`;
    
    // Open subject database
    this.currentDb = new Database(dbPath);
    sqliteVec.load(this.currentDb);
    
    this.currentTable = `ch_${chapter.toLowerCase().replace(/\s+/g, "_")}`;
    
    // Ensure table exists
    this.currentDb.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS ${this.currentTable} USING vec0(
        embedding float[768],
        content TEXT,
        page INTEGER,
        metadata TEXT
      )
    `);
    
    console.log(`Loaded: ${subject} / ${chapter}`);
  }

  async query(question) {
    const embedding = await this.embeddings.embedQuery(question);
    const vector = Buffer.from(new Float32Array(embedding).buffer);
    
    return this.currentDb
      .prepare(`
        SELECT content, page, distance
        FROM ${this.currentTable}
        WHERE embedding MATCH ?
        ORDER BY distance
        LIMIT 3
      `)
      .all(vector);
  }
}
```

---

## Implementation Checklist

### Week 4 (When We Build This):

- [ ] Setup Chroma with multiple collections
- [ ] Create NCERTContextManager class
- [ ] Implement hot reload
- [ ] Add memory management (unloadOthers)
- [ ] Build React Native context switcher UI
- [ ] Add chapter progress tracking
- [ ] Implement context-based question generation
- [ ] Test cross-contamination (query should NOT find other chapters)

### Testing Context Isolation:

```javascript
// Test: Biology should NOT know Physics
await ctx.loadContext("Biology", "Cell Unit of Life");
const bioQ = await ctx.query("What is force?");
// Should say: "This isn't covered in Biology Cell Unit of Life."

await ctx.loadContext("Physics", "Force");
const phyQ = await ctx.query("What is force?");
// Should give physics answer
```

---

## Why Architecture Matters

**Without Context Switching:**
```
Q: "What is force?"
Context: Mix of biology, physics, chemistry
Answer: "Force is F=ma... Cell division... Chemical bonds..." (confused!)
```

**With Context Switching:**
```
Context: Physics Force
Answer: "Force is F=ma..."

Context: Biology Cell
Answer: "I don't know, this is Physics"
```

**Result:** Clean, accurate, student learns the right thing.

---

**This is Session 3-4 material**, but now you know it's possible. 

**Session 2:** Single chapter RAG (Mar 1)
**Session 4:** Multi-chapter context switching (Mar 15)

Ready to build? 🦋