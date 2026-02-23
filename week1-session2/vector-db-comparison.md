# Vector Database Comparison for Local PDF + LLM Apps

## Quick Decision Matrix

| Use Case | Recommended | Why |
|----------|-------------|-----|
| **Minimal footprint** | sqlite-vec | Zero deps, 10MB, SQL interface |
| **Learning/LangChain** | Chroma | Best integration, rich features |
| **Speed prioritized** | LanceDB | Fastest queries, evolving rapidly |
| **Production** | PGVector | Battle-tested, scalable |
| **Personal app** | MemoryVectorStore | Zero config, in-memory |

---

## Detailed Comparison

### 1. sqlite-vec ⭐ (Recommended for Tiny Apps)

**Overview:**
- SQLite extension for vector search
- Embeds directly into SQLite database
- Written in C, extremely fast

**Pros:**
- ✅ Smallest footprint (~500KB)
- ✅ Zero dependencies (just SQLite)
- ✅ SQL interface
- ✅ Disk-based (survive restarts)
- ✅ ACID transactions

**Cons:**
- ❌ No built-in embedding generation
- ❌ Manual metadata handling
- ❌ Newer ecosystem

**Best For:**
- Desktop apps
- Minimal resource environments
- When you already use SQLite

**Code:**
```javascript
// See TinyRAG class in session2/code-examples.md
```

---

### 2. Chroma 🥇 (Recommended for Learning)

**Overview:**
- Vector database designed for LLM apps
- First-class LangChain support
- Embeddings + storage + search

**Pros:**
- ✅ Best LangChain integration
- ✅ Automatic embedding generation
- ✅ Metadata filtering
- ✅ Distance/similarity metrics
- ✅ Python + JS support

**Cons:**
- ❌ Larger footprint (~100MB)
- ❌ Needs running server (or embedded)
- ❌ Overkill for simple apps

**Best For:**
- Learning RAG concepts
- Complex queries with filters
- LangChain ecosystem

**Usage:**
```javascript
import { Chroma } from "@langchain/community/vectorstores/chroma";

// Requires: chroma run --path ./chroma-data
const vectorStore = await Chroma.fromDocuments(docs, embeddings, {
  collectionName: "ncert",
  url: "http://localhost:8000"
});
```

---

### 3. LanceDB ⚡ (Recommended for Speed)

**Overview:**
- Modern vector database
- Columnar format (Apache Arrow)
- Designed for ML use cases

**Pros:**
- ✅ Fast queries
- ✅ Zero-copy queries possible
- ✅ Hybrid search (vector + SQL)
- ✅ Embeddable (no server needed)
- ✅ Good Node.js support

**Cons:**
- ❌ Newer, less documentation
- ❌ Smaller community
- ❌ Some features experimental

**Best For:**
- Performance-critical apps
- Hybrid search needs
- Modern stack preferences

**Usage:**
```javascript
import lancedb from "vectordb";

const db = await lancedb.connect("./lancedb-data");
const table = await db.createTable("embeddings", data);
const results = await table.search(vector).limit(3).execute();
```

---

### 4. PGVector 🏭 (Production Choice)

**Overview:**
- PostgreSQL extension
- Production-ready for years
- Industry standard

**Pros:**
- ✅ Battle-tested at scale
- ✅ Full SQL support
- ✅ Concurrent access
- ✅ Backup/restore tools
- ✅ Managed options (Supabase, etc.)

**Cons:**
- ❌ Requires PostgreSQL setup
- ❌ Heavier infrastructure
- ❌ Not ideal for desktop apps

**Best For:**
- Production applications
- Team collaboration
- When you need Postgres features

**Usage:**
```javascript
// Requires PostgreSQL + pgvector extension
import { PGVectorStore } from "@langchain/community/vectorstores/pgvector";
```

---

### 5. MemoryVectorStore 🧠 (Simplest)

**Overview:**
- In-memory storage
- Zero persistence
- Included in LangChain

**Pros:**
- ✅ Zero config
- ✅ Fast (in-memory)
- ✅ Zero dependencies
- ✅ Perfect for testing

**Cons:**
- ❌ Data lost on restart
- ❌ Limited to RAM
- ❌ No persistence

**Best For:**
- Prototyping
- Testing
- Session-based usage

**Usage:**
```javascript
import { MemoryVectorStore } from "langchain/vectorstores/memory";

const store = await MemoryVectorStore.fromDocuments(docs, embeddings);
```

---

## NCERT-Specific Recommendation

### For Your Learning Journey:

**Phase 1 (Now - Week 4): MemoryVectorStore**
- Zero friction
- Focus on concepts, not infrastructure

**Phase 2 (Week 5 - 8): Chroma**
- Best LangChain support
- Learn proper patterns

**Phase 3 (Week 9+): sqlite-vec or LanceDB**
- Minimal footprint for mobile
- Fast queries for app

### For Production NCERT App:

**Development:** Chroma (easy)
**Testing:** MemoryVectorStore (fast)
**Beta/Users:** sqlite-vec or LanceDB (compact)
**Scale:** PGVector or Pinecone (managed)

---

## Footprint Comparison

| Database | Dependencies | Disk Size | RAM | Best For |
|----------|---------------|-----------|-----|----------|
| MemoryVectorStore | None | None (in-memory) | Varies | Testing |
| sqlite-vec | better-sqlite3 | ~10MB | Minimal | Desktop apps |
| LanceDB | vectordb | ~50MB | Low | Speed |
| Chroma | chromadb | ~100MB + SQLite | Medium | Learning |
| PGVector | postgres | Large | High | Production |

---

## Your Minimal-Footprint Stack

**For tiny local PDF app:**
1. **Loader:** pdf-parse (npm)
2. **Splitter:** LangChain RecursiveCharacterTextSplitter
3. **Embeddings:** Ollama + nomic-embed-text (300MB)
4. **Vector DB:** sqlite-vec (500KB)
5. **LLM:** Ollama + llama3.2 (2GB)

**Total:** ~3GB RAM, minimal dependencies, fully offline

**For NCERT app (optimal):**
1. **Loader:** pdf-parse
2. **Splitter:** Recursive + Markdown
3. **Embeddings:** nomic-embed-text
4. **Vector DB:** Chroma (local server)
5. **LLM:** kimi-k2.5 or qwen2.5 (4GB)

**Total:** ~6GB RAM, better accuracy, LangChain native

---

## Quick Start Commands

### sqlite-vec:
```bash
npm install better-sqlite3 sqlite-vec
```

### Chroma:
```bash
pip install chromadb
chroma run --path ./chroma-data
# Or use Docker:
docker run -p 8000:8000 chromadb/chroma
```

### LanceDB:
```bash
npm install vectordb
```

---

**Your homework:** Try MemoryVectorStore first, then Chroma for Session 2! 🦋