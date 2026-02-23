// Main Pipeline Orchestrator
// Coordinates: PDF → Chunks → Embeddings → Questions → Tutoring

import DocumentProcessor from "../pipeline/DocumentProcessor.js";
import ConceptChunker from "../pipeline/ConceptChunker.js";
import { OllamaEmbeddings } from "@langchain/ollama";
import SimpleMemoryVectorStore from "../vectorstore/SimpleMemoryVectorStore.js";
import QuestionGenerator from "../tutoring/QuestionGenerator.js";
import SocraticTutor from "../tutoring/SocraticTutor.js";
import logger from "../utils/logger.js";

import { getModelConfig, checkModelAvailability } from "../config/modelUpgrades.js";

/**
 * NCERTPipeline - Complete ingestion and tutoring system
 * NOW WITH MODEL UPGRADES!
 */
 * 1. Load PDF → DocumentProcessor
 * 2. Chunk by concepts → ConceptChunker
 * 3. Generate embeddings → OllamaEmbeddings
 * 4. Store in vector DB → Chroma
 * 5. Generate questions → QuestionGenerator
 * 6. Enable tutoring → SocraticTutor
 */
class NCERTPipeline {
  constructor(options = {}) {
    // Get upgraded model configuration
    const modelConfig = getModelConfig();
    
    this.config = {
      chromaUrl: options.chromaUrl || "http://localhost:8000",
      ollamaUrl: options.ollamaUrl || "http://localhost:11434",
      embeddingModel: options.embeddingModel || "nomic-embed-text:latest",
      llmModel: options.llmModel || modelConfig.llm,
      fastLlmModel: options.fastLlmModel || modelConfig.fastLlm,
      chunkSize: options.chunkSize || 1500,
      // Temperature settings from upgrade config
      llmTemperature: modelConfig.temperature,
      questionTemperature: modelConfig.questionTemp,
      tutoringTemperature: modelConfig.tutoringTemp
    };

    // Components with upgraded models
    this.documentProcessor = new DocumentProcessor();
    this.conceptChunker = new ConceptChunker({ chunkSize: this.config.chunkSize });
    
    this.embeddings = new OllamaEmbeddings({
      model: this.config.embeddingModel,
      baseUrl: this.config.ollamaUrl
    });

    this.questionGenerator = new QuestionGenerator({
      model: this.config.llmModel,
      baseUrl: this.config.ollamaUrl,
      llmOptions: {
        temperature: this.config.questionTemperature
      }
    });

    this.tutor = new SocraticTutor({
      model: this.config.llmModel,
      baseUrl: this.config.ollamaUrl,
      llmOptions: {
        temperature: this.config.tutoringTemperature
      }
    });

    // State
    this.vectorStore = null;
    this.currentCollection = null;
    this.modelStatus = null;
  }

  /**
   * Check and report model status
   */
  async checkModels() {
    this.modelStatus = await checkModelAvailability(this.config.ollamaUrl);
    return this.modelStatus;
  }

  /**
   * Complete pipeline: PDF → Vector Store
   */
  async processPDF(pdfPath, subject, chapter) {
    const collectionName = `${subject}-${chapter}`.toLowerCase().replace(/\s+/g, "-");
    
    logger.info(`Starting pipeline for ${collectionName}...`);
    const startTime = Date.now();

    try {
      // Step 1: Process PDF
      const { documents, metrics: docMetrics } = await this.documentProcessor.process(
        pdfPath,
        { subject, chapter }
      );

      // Step 2: Chunk by concepts
      const { chunks, summary: chunkSummary, metrics: chunkMetrics } = 
        await this.conceptChunker.chunkDocuments(documents);

      // Step 3: Create vector store
      logger.info("Creating embeddings...");
      const embedStart = Date.now();
      
      this.vectorStore = await SimpleMemoryVectorStore.fromDocuments(
        chunks,
        this.embeddings
      );
      
      this.currentCollection = collectionName;
      const embedTime = Date.now() - embedStart;

      // Step 4: Generate questions (optional, can be done later)
      logger.info("Generating question bank...");
      const questions = await this.questionGenerator.generateFromChunks(chunks, {
        numQuestions: 10,
        types: ["mcq", "numerical", "short"]
      });

      const totalTime = Date.now() - startTime;

      logger.success(`Pipeline complete in ${totalTime}ms!`);
      logger.success(`Ready for: ${subject} - ${chapter}`);

      // Return comprehensive report
      return {
        success: true,
        collection: collectionName,
        subject,
        chapter,
        processing: {
          ...docMetrics,
          ...chunkMetrics,
          embeddingTime: embedTime,
          totalTime
        },
        content: chunkSummary,
        questions: questions.questions.slice(0, 5), // Preview first 5
        questionSummary: questions.summary
      };

    } catch (error) {
      logger.error(`Pipeline failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * QA: Retrieve and answer
   */
  async ask(question, options = {}) {
    if (!this.vectorStore) {
      throw new Error("No context loaded. Process PDF first or call loadContext()");
    }

    const k = options.topK || 3;
    
    // Retrieve
    const chunks = await this.vectorStore.similaritySearch(question, k);
    
    // Simple RAG (non-tutoring mode)
    const context = chunks.map(c => c.pageContent).join("\n\n");
    
    return {
      question,
      sources: chunks.map(c => ({
        content: c.pageContent.substring(0, 150) + "...",
        page: c.metadata.page,
        type: c.metadata.chunkType
      })),
      context,
      readyForTutoring: true
    };
  }

  /**
   * Start tutoring session
   */
  startTutoring(questionData, sessionConfig = {}) {
    // Get relevant context for this question
    return this.ask(questionData.question || questionData, { topK: 5 })
      .then(contextData => {
        const sessionId = this.tutor.startSession(
          sessionConfig.studentId || "student",
          questionData,
          contextData.sources
        );
        return {
          sessionId,
          question: questionData,
          context: contextData
        };
      });
  }

  /**
   * Get full pipeline status with model info
   */
  getStatus() {
    return {
      currentCollection: this.currentCollection,
      hasContext: !!this.vectorStore,
      config: this.config,
      modelStatus: this.modelStatus,
      tier: require('../config/modelUpgrades.js').activeTier
    };
  }
}

export default NCERTPipeline;
