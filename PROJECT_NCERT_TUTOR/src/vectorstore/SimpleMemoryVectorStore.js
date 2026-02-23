// Simple In-Memory Vector Store for demo purposes
// Replaces ChromaDB dependency for quick testing

/**
 * SimpleMemoryVectorStore - In-memory vector storage for demos
 * No external server required
 */
export class SimpleMemoryVectorStore {
  constructor(embeddings, config = {}) {
    this.embeddings = embeddings;
    this.vectors = [];
    this.documents = [];
  }

  /**
   * Add documents to the store
   */
  async addDocuments(documents) {
    const texts = documents.map((doc) => doc.pageContent);
    return this.addVectors(await this.embeddings.embedDocuments(texts), documents);
  }

  /**
   * Add vectors to the store
   */
  async addVectors(vectors, documents) {
    this.vectors.push(...vectors);
    this.documents.push(...documents);
  }

  /**
   * Search for similar documents
   */
  async similaritySearch(query, k = 4) {
    const queryVector = await this.embeddings.embedQuery(query);
    
    // Calculate cosine similarity for all vectors
    const similarities = this.vectors.map((vector, i) => ({
      index: i,
      similarity: this._cosineSimilarity(queryVector, vector),
      document: this.documents[i]
    }));

    // Sort by similarity (highest first) and return top k
    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k)
      .map(item => item.document);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  _cosineSimilarity(a, b) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Create from documents (static factory)
   */
  static async fromDocuments(documents, embeddings) {
    const store = new SimpleMemoryVectorStore(embeddings);
    await store.addDocuments(documents);
    return store;
  }
}

export default SimpleMemoryVectorStore;