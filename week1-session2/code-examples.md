# Session 2: Document Loaders & RAG

## Installation

```bash
npm install @langchain/community pdf-parse
npm install chromadb chromadb-default-embed
npm install @langchain/ollama
npm install uuid
```

## 1. Basic PDF Loader

```javascript
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

const loader = new PDFLoader("./ncert-chapter1.pdf");
const docs = await loader.load();

console.log(`Loaded ${docs.length} pages`);
console.log(docs[0].pageContent.substring(0, 500));
```

## 2. Text Splitter (Chunking)

```javascript
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,        // Characters per chunk
  chunkOverlap: 200,      // Overlap for context
  separators: ["\n\n", "\n", ".", "?", "!", " ", ""]
});

const chunks = await splitter.splitDocuments(docs);
console.log(`Split into ${chunks.length} chunks`);
```

## 3. Local Embeddings

```javascript
import { OllamaEmbeddings } from "@langchain/ollama";

const embeddings = new OllamaEmbeddings({
  model: "nomic-embed-text:latest",
  baseUrl: "http://localhost:11434"
});

const queryEmbedding = await embeddings.embedQuery("What is photosynthesis?");
console.log("Embedding size:", queryEmbedding.length); // 768
```

## 4. Vector Store (ChromaDB)

```javascript
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { v4 as uuidv4 } from 'uuid';

const vectorStore = await Chroma.fromDocuments(
  chunks,
  embeddings,
  {
    collectionName: "ncert-biology",
    url: "http://localhost:8000" // Chroma server
  }
);

console.log("✅ PDF stored in vector DB");
```

## 5. RAG Chain (Retrieval + Generation)

```javascript
import { ChatOllama } from "@langchain/ollama";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { createStuffDocumentsChain } from "langchain/chains/combine_documents";
import { createRetrievalChain } from "langchain/chains/retrieval";

// Initialize LLM
const llm = new ChatOllama({
  model: "llama3.2:latest",
  baseUrl: "http://localhost:11434",
  temperature: 0.7
});

// Create RAG prompt
const prompt = ChatPromptTemplate.fromTemplate(`
You are a helpful assistant answering questions based on the provided context.

Context:
{context}

Question:
{input}

Instructions:
- Answer ONLY using the context provided
- If the answer isn't in the context, say "I don't know"
- Be concise but complete
- Format math and scientific terms clearly

Answer:
`);

// Create the chain
const documentChain = await createStuffDocumentsChain({
  llm,
  prompt,
  outputParser: new StringOutputParser()
});

// Create retrieval chain
const ragChain = await createRetrievalChain({
  combineDocsChain: documentChain,
  retriever: vectorStore.asRetriever({ k: 3 })
});

// Ask a question
const response = await ragChain.invoke({
  input: "Explain photosynthesis for a class 10 student"
});

console.log("Answer:", response.answer);
```

## 6. Optimized Local-Only Version

```javascript
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { OllamaEmbeddings } from "@langchain/ollama";
import { ChatOllama } from "@langchain/ollama";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

// Zero-dependency local RAG (no external vector DB needed)
class LocalPDFRAG {
  constructor(options = {}) {
    this.embeddings = new OllamaEmbeddings({
      model: options.embeddingModel || "nomic-embed-text:latest",
      baseUrl: options.baseUrl || "http://localhost:11434"
    });
    
    this.llm = new ChatOllama({
      model: options.llmModel || "llama3.2:latest",
      baseUrl: options.baseUrl || "http://localhost:11434",
      temperature: options.temperature || 0.7
    });
    
    this.vectorStore = null;
    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: options.chunkSize || 1000,
      chunkOverlap: options.chunkOverlap || 200
    });
  }

  async loadPDF(filePath) {
    console.log(`📄 Loading PDF: ${filePath}`);
    const loader = new PDFLoader(filePath);
    const docs = await loader.load();
    console.log(`✅ Loaded ${docs.length} pages`);
    return docs;
  }

  async processDocuments(docs) {
    console.log("✂️  Splitting documents...");
    const chunks = await this.textSplitter.splitDocuments(docs);
    console.log(`✅ Created ${chunks.length} chunks`);
    
    console.log("🧮 Creating embeddings...");
    this.vectorStore = await MemoryVectorStore.fromDocuments(
      chunks,
      this.embeddings
    );
    console.log("✅ Vector store ready");
    
    return chunks.length;
  }

  async query(question, options = {}) {
    if (!this.vectorStore) {
      throw new Error("No documents loaded. Call processDocuments() first.");
    }

    const k = options.topK || 3;
    const retrieved = await this.vectorStore.similaritySearch(question, k);
    
    const context = retrieved.map(doc => doc.pageContent).join("\n\n---\n\n");
    
    const prompt = `Answer the question based on the context provided.

Context:
${context}

Question: ${question}

Answer concisely but completely. If the answer isn't in the context, say "I don't have that information."`;

    const response = await this.llm.invoke(prompt);
    return {
      answer: response.content,
      sources: retrieved.map(doc => ({
        content: doc.pageContent.substring(0, 200) + "...",
        page: doc.metadata?.page || "unknown"
      }))
    };
  }
}

// Usage
const rag = new LocalPDFRAG({
  llmModel: "llama3.2:latest",
  embeddingModel: "nomic-embed-text:latest",
  chunkSize: 1000
});

const docs = await rag.loadPDF("./ncert-chapter1.pdf");
await rag.processDocuments(docs);

const result = await rag.query("What is photosynthesis?");
console.log("Answer:", result.answer);
console.log("\nSources:", result.sources);
```

## 7. Tiny Footprint Version (sqlite-vec)

```javascript
// For absolute minimal footprint, use sqlite-vec
// Install: npm install better-sqlite3 sqlite-vec

import Database from "better-sqlite3";
import * as sqliteVec from "sqlite-vec";
import { OllamaEmbeddings } from "@langchain/ollama";

class TinyRAG {
  constructor(dbPath = "./embeddings.db") {
    this.db = new Database(dbPath);
    sqliteVec.load(this.db);
    this.embeddings = new OllamaEmbeddings({
      model: "nomic-embed-text:latest"
    });
    this.initTable();
  }

  initTable() {
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS documents USING vec0(
        embedding float[768],
        content TEXT,
        metadata TEXT
      )
    `);
  }

  async addDocuments(chunks) {
    const insert = this.db.prepare(`
      INSERT INTO documents(embedding, content, metadata)
      VALUES (?, ?, ?)
    `);

    for (const chunk of chunks) {
      const vector = await this.embeddings.embedQuery(chunk.pageContent);
      const vectorBuffer = Buffer.from(new Float32Array(vector).buffer);
      
      insert.run(
        vectorBuffer,
        chunk.pageContent,
        JSON.stringify(chunk.metadata)
      );
    }
  }

  async search(query, k = 3) {
    const queryVector = await this.embeddings.embedQuery(query);
    const queryBuffer = Buffer.from(new Float32Array(queryVector).buffer);
    
    return this.db
      .prepare(`
        SELECT content, metadata, distance
        FROM documents
        WHERE embedding MATCH ?
        ORDER BY distance
        LIMIT ?
      `)
      .all(queryBuffer, k);
  }
}

export { LocalPDFRAG, TinyRAG };
```

## 8. Hinglish PDF RAG

```javascript
import { LocalPDFRAG } from "./local-pdf-rag.js";
import { z } from "zod";

class HinglishPDFTutor {
  constructor() {
    this.rag = new LocalPDFRAG({
      llmModel: "kimi-k2.5:cloud",  // Better for Hinglish
      embeddingModel: "nomic-embed-text:latest"
    });
  }

  async explainInHinglish(topic) {
    const result = await this.rag.query(topic);
    
    // Translate to Hinglish
    const hinglishPrompt = `
    Translate this explanation into conversational Hinglish (Hindi + English mix).
    Make it natural for Indian students. Use Roman Hindi script.
    
    Explanation:
    ${result.answer}
    
    Respond in JSON:
    {
      "hinglish_explanation": "...",
      "hindi_translation": "...",
      "key_terms": [{"english": "...", "hinglish": "...", "definition": "..."}]
    }
    `;

    const hinglishResponse = await this.rag.llm.invoke(hinglishPrompt);
    return JSON.parse(hinglishResponse.content);
  }
}
```

## Next Steps

1. Download a sample NCERT PDF
2. Try the LocalPDFRAG with llama3.2
3. Measure RAM usage and query speed
4. Experiment with chunk sizes

**Session 2: Saturday, March 1, 2:00 PM EST** 🦋
