// Production-grade PDF Document Processor
// Purpose: Load PDF, extract text, preserve metadata

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import logger from "../utils/logger.js";

class DocumentProcessor {
  constructor(options = {}) {
    this.options = {
      splitPages: true,
      preserveMetadata: true,
      ...options
    };
    this.metrics = {
      documentsProcessed: 0,
      pagesExtracted: 0,
      totalCharacters: 0,
      processingTime: 0
    };
  }

  async process(filePath, metadata = {}) {
    const startTime = Date.now();
    logger.info(`Processing PDF: ${filePath}`);

    try {
      // Load PDF
      const loader = new PDFLoader(filePath, {
        splitPages: this.options.splitPages
      });

      const docs = await loader.load();
      
      // Enrich with metadata
      const enrichedDocs = docs.map((doc, index) => ({
        ...doc,
        metadata: {
          ...doc.metadata,
          ...metadata,
          page: index + 1,
          source: filePath,
          processedAt: new Date().toISOString(),
          chunkType: 'raw'
        }
      }));

      // Update metrics
      this.metrics.documentsProcessed++;
      this.metrics.pagesExtracted += docs.length;
      this.metrics.totalCharacters += enrichedDocs.reduce((acc, d) => acc + d.pageContent.length, 0);
      this.metrics.processingTime += Date.now() - startTime;

      logger.success(`Processed ${docs.length} pages in ${Date.now() - startTime}ms`);
      
      return {
        documents: enrichedDocs,
        metrics: {
          pages: docs.length,
          characters: enrichedDocs.reduce((acc, d) => acc + d.pageContent.length, 0),
          duration: Date.now() - startTime
        }
      };

    } catch (error) {
      logger.error(`Failed to process PDF: ${error.message}`);
      throw error;
    }
  }

  getMetrics() {
    return this.metrics;
  }
}

export default DocumentProcessor;
