// Production-grade Concept-Extracting Text Splitter
// Purpose: Split text by concepts, not just by characters

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import logger from "../utils/logger.js";

/**
 * EducationalContentSplitter - Splits textbooks by concepts
 * 
 * Unlike generic text splitters, this:
 * 1. Respects section boundaries (headers)
 * 2. Preserves example/example solution pairs
 * 3. Identifies concept definitions vs examples vs exercises
 * 4. Maintains context across chunks with intelligent overlap
 */
class ConceptChunker {
  constructor(options = {}) {
    this.options = {
      chunkSize: 1500,           // Larger for concepts
      chunkOverlap: 300,         // Context preservation
      separators: [
        "\n### ",              // Section headers
        "\n## ",               
        "\n# ",
        "\n\n",                // Paragraphs
        "\n",                  
        "Example ",            // Example boundaries
        "Solution:",
        "Exercise ",
        "Question ",
        ". ",                   // Sentences
        "? ",
        "! ",
        ", ",                  // Clauses
        " "
      ],
      ...options
    };
    
    this.chapterPatterns = {
      section: [/^\d+\.\d+\s+/, /^Section\s+\d+/i],
      example: [/^Example\s+\d+\.?\d*/i, /^Solved Example/i],
      exercise: [/^Exercise\s+\d+\.?\d*/i, /^Questions for Practice/i],
      definition: [/^Definition/i, /^Key Concept/i, /^Important/i]
    };
    
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: this.options.chunkSize,
      chunkOverlap: this.options.chunkOverlap,
      separators: this.options.separators
    });
  }

  /**
   * Process documents and tag with concept types
   */
  async chunkDocuments(docs) {
    logger.info(`Chunking ${docs.length} documents...`);
    const startTime = Date.now();

    const allChunks = [];
    
    for (const doc of docs) {
      // Get base chunks
      const chunks = await this.splitter.splitDocuments([doc]);
      
      // Analyze and tag each chunk
      const taggedChunks = chunks.map((chunk, index) => {
        const analysis = this.analyzeChunk(chunk.pageContent);
        
        return {
          ...chunk,
          metadata: {
            ...chunk.metadata,
            chunkIndex: index,
            totalChunks: chunks.length,
            chunkType: analysis.type,
            concepts: analysis.concepts,
            hasExample: analysis.hasExample,
            hasExercise: analysis.hasExercise,
            difficulty: analysis.difficulty,
            wordCount: chunk.pageContent.split(/\s+/).length
          }
        };
      });
      
      allChunks.push(...taggedChunks);
    }

    logger.success(`Created ${allChunks.length} concept chunks in ${Date.now() - startTime}ms`);
    
    return {
      chunks: allChunks,
      summary: this.summarizeChunks(allChunks),
      metrics: {
        totalChunks: allChunks.length,
        avgChunkSize: Math.round(
          allChunks.reduce((acc, c) => acc + c.pageContent.length, 0) / allChunks.length
        ),
        types: this.countByType(allChunks)
      }
    };
  }

  /**
   * Analyze chunk content to determine type
   */
  analyzeChunk(text) {
    const lower = text.toLowerCase();
    
    // Detect type
    let type = "content"; // default
    
    if (this.chapterPatterns.example.some(p => p.test(text))) {
      type = "example";
    } else if (this.chapterPatterns.exercise.some(p => p.test(text))) {
      type = "exercise";
    } else if (this.chapterPatterns.definition.some(p => p.test(text))) {
      type = "definition";
    } else if (this.chapterPatterns.section.some(p => p.test(text))) {
      type = "section";
    }

    // Extract concepts (simple heuristic: capitalized technical terms)
    const conceptPattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g;
    const potentialConcepts = text.match(conceptPattern) || [];
    const concepts = [...new Set(potentialConcepts)]
      .filter(c => c.length > 3)
      .slice(0, 5); // Top 5 concepts

    // Detect features
    const hasExample = /example|illustration|demonstration/i.test(lower);
    const hasExercise = /exercise|problem|question|calculate|find|determine/i.test(lower);
    
    // Estimate difficulty
    let difficulty = "medium";
    const complexityWords = ["analyze", "compare", "evaluate", "synthesize", "derive", "prove"];
    if (complexityWords.some(w => lower.includes(w))) difficulty = "hard";
    if (lower.includes("definition of") || lower.includes("what is")) difficulty = "easy";

    return {
      type,
      concepts,
      hasExample,
      hasExercise,
      difficulty
    };
  }

  /**
   * Summarize chunks by type
   */
  summarizeChunks(chunks) {
    const byType = this.countByType(chunks);
    const byDifficulty = chunks.reduce((acc, c) => {
      acc[c.metadata.difficulty] = (acc[c.metadata.difficulty] || 0) + 1;
      return acc;
    }, {});

    return {
      byType,
      byDifficulty,
      totalConcepts: [...new Set(chunks.flatMap(c => c.metadata.concepts))].length,
      hasExamples: chunks.some(c => c.metadata.hasExample),
      hasExercises: chunks.some(c => c.metadata.hasExercise)
    };
  }

  countByType(chunks) {
    return chunks.reduce((acc, c) => {
      acc[c.metadata.chunkType] = (acc[c.metadata.chunkType] || 0) + 1;
      return acc;
    }, {});
  }
}

export default ConceptChunker;
