# PDF Processing Best Practices for Educational Content - Research Report

**Date:** February 23, 2026  
**Project:** NCERT Tutor - EDai Learning  
**Purpose:** Research on PDF ingestion best practices for educational content to inform implementation decisions

---

## Executive Summary

This report provides comprehensive research on PDF processing for educational content in AI tutoring systems. The recommendations focus on Node.js implementations for the NCERT Tutor project, covering parsing libraries, chunking strategies, context preservation, handling of visual elements, and concept extraction techniques.

---

## 1. PDF Parsing Libraries for Node.js

### 1.1 Recommended Libraries Comparison

| Library | Accuracy | Speed | Memory | Best For | Maintenance |
|---------|----------|-------|--------|----------|-------------|
| **pdf-parse** | Good | Fast | Low | Simple text extraction | ⚠️ Stale |
| **pdfjs-dist** | Excellent | Medium | Medium | Complex layouts, forms | ✅ Active |
| **pdf2json** | Good | Fast | Low | Structured data extraction | ✅ Active |
| **pdf-to-text** | Moderate | Fast | Low | Quick text extraction | ⚠️ Stale |
| ** mammoth.js** | N/A | N/A | N/A | DOCX (not PDF) | N/A |

### 1.2 Detailed Analysis

#### pdfjs-dist (Mozilla PDF.js) - **RECOMMENDED**

**Pros:**
- Industry-standard parser used by Firefox
- Excellent text extraction with positional metadata
- Supports complex layouts (multi-column, tables)
- Active development by Mozilla
- Can extract annotations and form fields
- Supports text extraction with bounding boxes

**Cons:**
- Requires worker setup
- Larger bundle size (~1MB+)
- Can be memory-intensive for large PDFs

**Installation:**
```bash
npm install pdfjs-dist
```

**Usage Example:**
```javascript
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.entry';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

async function extractTextFromPDF(pdfPath) {
  const pdf = await pdfjsLib.getDocument(pdfPath).promise;
  const textContent = [];
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    
    // Extract text with positional metadata
    const pageText = content.items.map(item => ({
      text: item.str,
      x: item.transform[4],
      y: item.transform[5],
      font: item.fontName,
      fontSize: item.height
    }));
    
    textContent.push({
      pageNumber: i,
      items: pageText,
      rawText: pageText.map(t => t.text).join(' ')
    });
  }
  
  return textContent;
}
```

#### pdf2json - **ALTERNATIVE RECOMMENDATION**

**Pros:**
- Zero dependencies (since v3.1.6)
- Very fast performance (~260 PDFs in 7-8 seconds)
- Parses interactive form elements
- Event-driven API
- Structured JSON output

**Cons:**
- Limited control over text extraction
- Less accurate for complex layouts
- Smaller community

**Installation:**
```bash
npm install pdf2json
```

**Usage Example:**
```javascript
import PDFParser from 'pdf2json';
import fs from 'fs';

const pdfParser = new PDFParser();

pdfParser.on('pdfParser_dataReady', (pdfData) => {
  // pdfData contains structured content
  const text = pdfParser.getRawTextContent();
  fs.writeFileSync('./output.txt', text);
});

pdfParser.loadPDF('./input.pdf');
```

#### pdf-parse

**Pros:**
- Simple API
- Fast extraction
- Good for basic text extraction

**Cons:**
- No longer actively maintained
- Limited metadata extraction
- Loses structural information (headers, tables)

**Installation:**
```bash
npm install pdf-parse
```

### 1.3 Recommended Approach for Educational Content

For the NCERT Tutor project, **use pdfjs-dist** because:

1. **Structured Layout Preservation**: NCERT textbooks have specific layouts (headers, side notes, examples) that need preservation
2. **Positional Metadata**: Critical for identifying headings, subheadings, and page numbers
3. **Academic Content Support**: Better handling of mathematical symbols and mixed content
4. **Long-term Maintainability**: Mozilla actively maintains it
5. **Form Support**: Future-proof for interactive worksheets

---

## 2. Chunking Strategies for Educational Documents

### 2.1 Chunking Strategy Matrix by Document Type

| Document Type | Recommended Strategy | Chunk Size | Overlap | Reason |
|--------------|---------------------|------------|---------|--------|
| **Textbooks** | Hierarchical/Semantic | 500-1000 tokens | 10-15% | Concepts span paragraphs, need hierarchy |
| **Research Papers** | Section-based | 1000-1500 tokens | 5-10% | Self-contained sections (Abstract, Methods, etc.) |
| **General Documents** | Semantic | 500-800 tokens | 10-20% | Variable content needs semantic boundaries |
| **Math/Science** | Equation-aware | 300-600 tokens | 20% | Formulas need context |
| **Worksheets** | Question-based | Individual questions | 0% | Each question is a unit |

### 2.2 Chunking Methods Comparison

#### Fixed-Size Chunking (Baseline)

```javascript
function fixedSizeChunk(text, chunkSize = 500, overlap = 50) {
  const chunks = [];
  const words = text.split(/\s+/);
  
  let i = 0;
  while (i < words.length) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    chunks.push({
      content: chunk,
      start: i,
      end: Math.min(i + chunkSize, words.length)
    });
    i += chunkSize - overlap;
  }
  
  return chunks;
}
```

**Pros:** Simple, consistent chunk sizes  
**Cons:** Breaks concepts mid-sentence, loses semantic boundaries

#### Semantic/Hierarchical Chunking (Recommended for Textbooks)

```javascript
function semanticChunk(text) {
  // Split by semantic boundaries
  const sections = text.split(/(?=Chapter \d+|\b(?:Summary|Exercises|Review|Quiz)\b)/i);
  
  const chunks = [];
  sections.forEach((section, index) => {
    const headerMatch = section.match(/^(.*?)(?:\n|\r)/);
    const header = headerMatch ? headerMatch[1] : `Section ${index + 1}`;
    
    // Further split by subheadings
    const subsections = section.split(/(?=\d+\.\d+\s+[A-Z]|\b(?:Definition|Theorem|Example|Proof)\b)/);
    
    subsections.forEach((subsection, subIndex) => {
      if (subsection.trim().length > 50) {
        chunks.push({
          content: subsection.trim(),
          metadata: {
            section: header,
            subsection: subIndex,
            type: detectContentType(subsection) // 'definition', 'example', 'exercise'
          }
        });
      }
    });
  });
  
  return chunks;
}

function detectContentType(text) {
  if (/\bDefinition\b/i.test(text)) return 'definition';
  if (/\bExample\b/i.test(text)) return 'example';
  if (/\bExercise\b|\bProblem\b|\bQuestion\b/i.test(text)) return 'exercise';
  if (/\bTheorem\b|\bProof\b/i.test(text)) return 'theorem';
  return 'content';
}
```

**Pros:** Preserves document structure, maintains concept boundaries  
**Cons:** More complex to implement, chunk sizes vary

#### Recursive Character Text Splitting

```javascript
function recursiveChunk(text, separators = ['\n\n', '\n', '. ', ' ', ''], 
                         maxChunkSize = 500) {
  const chunks = [];
  
  function split(text, separatorIndex) {
    if (text.length <= maxChunkSize) {
      chunks.push(text);
      return;
    }
    
    const separator = separators[separatorIndex] || '';
    const parts = text.split(separator);
    
    let currentChunk = '';
    for (const part of parts) {
      const potentialChunk = currentChunk + (currentChunk ? separator : '') + part;
      
      if (potentialChunk.length <= maxChunkSize) {
        currentChunk = potentialChunk;
      } else {
        if (currentChunk) chunks.push(currentChunk);
        
        if (part.length <= maxChunkSize) {
          currentChunk = part;
        } else {
          // Recurse with next separator
          split(part, separatorIndex + 1);
          currentChunk = '';
        }
      }
    }
    
    if (currentChunk) chunks.push(currentChunk);
  }
  
  split(text, 0);
  return chunks;
}
```

### 2.3 Educational-Specific Chunking Rules

For NCERT-style textbooks, implement these specific rules:

1. **Chapter-Level Chunking**: Each chapter is a separate processing unit
2. **Exercise Separation**: Keep exercises/questions separate from content
3. **Example Preservation**: Keep examples and their solutions together
4. **Definition Boxes**: Extract definitions as individual chunks with special metadata
5. **Page Numbers**: Include page numbers in metadata for citation

```javascript
function educationSpecificChunk(pdfText) {
  const chunks = [];
  
  // Extract NCERT-specific patterns
  const chapterMatch = pdfText.match(/Chapter\s+(\d+)[:\s]*(.+?)(?=\n|$)/i);
  const chapterNum = chapterMatch ? chapterMatch[1] : 'Unknown';
  const chapterTitle = chapterMatch ? chapterMatch[2].trim() : 'Unknown';
  
  // Split by NCERT-style patterns
  const contentBlocks = pdfText.split(
    /(?=\d+\.\d+\s+[A-Z])|(?=Think About It)|(?=Activity)|(?=Example\s+\d+)/g
  );
  
  contentBlocks.forEach((block, index) => {
    if (block.trim().length < 30) return;
    
    const type = detectNcertBlockType(block);
    const chunk = {
      id: `ch${chapterNum}-blk${index}`,
      content: block.trim(),
      metadata: {
        chapter: chapterNum,
        chapterTitle: chapterTitle,
        type: type,
        estimatedGrade: inferGradeLevel(block),
        keywords: extractKeywords(block)
      }
    };
    
    chunks.push(chunk);
  });
  
  return chunks;
}

function detectNcertBlockType(text) {
  if (/^\d+\.\d+\s+[A-Z]/.test(text)) return 'section';
  if (/Think About It/i.test(text)) return 'reflection';
  if (/Activity/i.test(text)) return 'activity';
  if (/Example\s+\d+/i.test(text)) return 'example';
  if (/Exercise\s+\d+\.\d+/i.test(text)) return 'exercise';
  if (/\bDefinition\b/i.test(text)) return 'definition';
  return 'content';
}
```

---

## 3. Context Preservation Across Chunks

### 3.1 Overlapping Strategy

**Recommended: Sliding Window with Context**

```javascript
function createOverlappingChunks(text, chunkSize = 800, overlapPercent = 0.15) {
  const chunks = [];
  const sentences = text.match(/[^\.!?]+[\.!?]+/g) || [text];
  const overlapSize = Math.floor(chunkSize * overlapPercent);
  
  let currentChunk = [];
  let currentLength = 0;
  let previousOverlap = '';
  
  for (const sentence of sentences) {
    const sentenceLength = sentence.split(/\s+/).length;
    
    if (currentLength + sentenceLength > chunkSize) {
      // Save current chunk
      const chunkContent = previousOverlap + currentChunk.join(' ');
      chunks.push({
        content: chunkContent,
        tokenCount: currentLength + (previousOverlap ? overlapSize : 0),
        overlapFromPrevious: previousOverlap ? true : false
      });
      
      // Calculate overlap for next chunk
      const overlapText = currentChunk.slice(-Math.ceil(overlapPercent * currentChunk.length));
      previousOverlap = overlapText.join(' ');
      
      // Start new chunk
      currentChunk = [sentence];
      currentLength = sentenceLength;
    } else {
      currentChunk.push(sentence);
      currentLength += sentenceLength;
    }
  }
  
  // Don't forget the last chunk
  if (currentChunk.length > 0) {
    chunks.push({
      content: previousOverlap + currentChunk.join(' '),
      tokenCount: currentLength,
      overlapFromPrevious: previousOverlap ? true : false
    });
  }
  
  return chunks;
}
```

### 3.2 Semantic Context Enrichment

Add contextual headers to each chunk:

```javascript
function enrichWithContext(chunks, documentMetadata) {
  const enrichedChunks = chunks.map((chunk, index) => {
    const context = {
      document: documentMetadata.title,
      chapter: chunk.metadata?.chapter || 'Unknown',
      section: chunk.metadata?.section || 'Unknown',
      surrounding: {
        previous: index > 0 ? chunks[index - 1].content.substring(0, 200) : null,
        next: index < chunks.length - 1 ? chunks[index + 1].content.substring(0, 200) : null
      }
    };
    
    // Create contextualized text
    const contextualizedContent = `
      [Context: Chapter ${context.chapter}, Section: ${context.section}]
      ${chunk.content}
      ${context.surrounding.next ? `[Next: ${context.surrounding.next}...]` : ''}
    `.trim();
    
    return {
      ...chunk,
      context: context,
      contextualizedContent: contextualizedContent,
      embeddingText: contextualizedContent // Text used for embeddings
    };
  });
  
  return enrichedChunks;
}
```

### 3.3 Parent Document Context (Hierarchical Retrieval)

Store documents at multiple granularities:

```javascript
// Parent-child chunking strategy
function createHierarchicalChunks(text) {
  const hierarchy = {
    document: text, // Full document
    pages: splitIntoPages(text), // Page-level
    sections: extractSections(text), // Section-level
    chunks: semanticChunk(text) // Semantic chunks
  };
  
  // Create parent-child relationships
  const chunksWithParents = hierarchy.chunks.map(chunk => {
    const parentSection = hierarchy.sections.find(s => 
      s.content.includes(chunk.content.substring(0, 100))
    );
    const parentPage = hierarchy.pages.find(p =>
      p.content.includes(chunk.content.substring(0, 100))
    );
    
    return {
      ...chunk,
      parent: {
        section: parentSection?.title,
        page: parentPage?.number
      },
      // Include parent summary in metadata
      parentSummary: parentSection?.content.substring(0, 500)
    };
  });
  
  return chunksWithParents;
}
```

### 3.4 Contextual Retrieval (Anthropic Pattern)

```javascript
async function addContextualDescription(chunk, fullDocument, llm) {
  // Use LLM to create context about how chunk fits in document
  const prompt = `
Given this document and chunk, provide a brief context (<50 words) situating the chunk:

Document Title: ${fullDocument.title}
Document Summary: ${fullDocument.summary}

Chunk: ${chunk.content.substring(0, 300)}...

Context:`;

  const contextualDescription = await llm.generate(prompt);
  
  return {
    ...chunk,
    contextualDescription: contextualDescription.trim(),
    fullContext: `${contextualDescription}\n\n${chunk.content}`
  };
}
```

---

## 4. Handling Visual Elements in Educational PDFs

### 4.1 Diagram Processing Strategies

#### Strategy 1: Image Extraction + Vision LLM

```javascript
import { getDocument } from 'pdfjs-dist';
import OpenAI from 'openai';

const openai = new OpenAI();

async function processPDFWithDiagrams(pdfPath) {
  const pdf = await getDocument(pdfPath).promise;
  const elements = [];
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    
    // Get images from page
    const operatorList = await page.getOperatorList();
    const images = await extractImages(operatorList);
    
    // Get text from page
    const textContent = await page.getTextContent();
    const text = textContent.items.map(item => item.str).join(' ');
    
    // Analyze each image with vision model
    for (const image of images) {
      const imageDescription = await describeImage(image.data);
      elements.push({
        type: 'image',
        page: i,
        description: imageDescription,
        altText: imageDescription,
        embeddingText: `[Diagram on page ${i}]: ${imageDescription}`
      });
    }
    
    elements.push({
      type: 'text',
      page: i,
      content: text
    });
  }
  
  return elements;
}

async function describeImage(imageBuffer) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Describe this educational diagram in detail. What concepts does it illustrate? What labels or annotations are present?"
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/png;base64,${imageBuffer.toString('base64')}`
            }
          }
        ]
      }
    ]
  });
  
  return response.choices[0].message.content;
}
```

#### Strategy 2: HTML/Markdown Conversion

For diagrams that need to be interactive:

```javascript
async function extractAndConvertDiagrams(pdfPath) {
  // Option 1: Convert to SVG
  const svgOutput = await convertDiagramToSVG(pdfPath);
  
  // Option 2: Generate Mermaid diagram from description
  const mermaidDiagram = await generateMermaidFromImage(imagePath);
  
  return {
    svg: svgOutput,
    mermaid: mermaidDiagram,
    description: 'Human-readable description'
  };
}
```

### 4.2 Equation/Math Processing

For mathematical content, use specialized libraries:

```javascript
// Approach 1: pdfjs-dist with math detection
function extractMathWithPDFJS(textContent) {
  const mathPatterns = [
    /[\$\$](.+?)[\$\$]/g,  // LaTeX display math
    /\$(.+?)\$/g,          // LaTeX inline math
    /\\\[.+?\\\]/g,        // LaTeX brackets
    /\\\(.+?\\\)/g       // LaTeX parens
  ];
  
  // Also look for math-specific fonts
  const mathItems = textContent.items.filter(item => {
    const fontName = item.fontName?.toLowerCase() || '';
    return fontName.includes('math') || 
           fontName.includes('symbol') ||
           fontName.includes('cmr'); // Computer Modern Roman
  });
  
  return mathItems;
}

// Approach 2: Convert to MathML/LaTeX
async function convertMathToLaTeX(pdfMath) {
  // Use MathJax or KaTeX for rendering
  const latex = await pdfToLatex(pdfMath);
  return latex;
}
```

**Recommended libraries for math:**
- **mathjax-node**: Convert MathML to SVG/HTML
- **katex**: Fast math rendering
- **temml**: MathML conversion

### 4.3 Table Processing

Tables are crucial for educational content:

```javascript
function extractTablesFromText(text) {
  // Look for tabular patterns
  const tablePatterns = [
    // Grid-based tables
    /(\|.+\|(?:\n\|.+\|)+)/g,
    // Whitespace-aligned columns
    /((?:\S+\s{2,}\S+(?:\n|\r|\r?\n|\s{2,}))+)/g
  ];
  
  const tables = [];
  
  for (const pattern of tablePatterns) {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => {
        tables.push({
          raw: match,
          markdown: convertToMarkdownTable(match),
          csv: convertToCSV(match)
        });
      });
    }
  }
  
  return tables;
}

function convertToMarkdownTable(text) {
  const lines = text.split('\n').filter(l => l.trim());
  const rows = lines.map(line => 
    line.split(/\s{2,}|\|/).filter(cell => cell.trim())
  );
  
  // Build Markdown table
  let md = '| ' + rows[0].join(' | ') + ' |\n';
  md += '| ' + rows[0].map(() => '---').join(' | ') + ' |\n';
  
  for (let i = 1; i < rows.length; i++) {
    md += '| ' + rows[i].join(' | ') + ' |\n';
  }
  
  return md;
}
```

### 4.4 Multimodal RAG for Visual Elements

Store visual elements with text representation:

```javascript
function createMultimodalChunks(elements) {
  const chunks = [];
  
  elements.forEach((element, index) => {
    if (element.type === 'image') {
      chunks.push({
        id: `img-${index}`,
        // Text representation for vector search
        text: element.description,
        // Original image for display
        imageUrl: element.imageUrl,
        // Metadata
        metadata: {
          type: 'diagram',
          page: element.page,
          altText: element.altText
        },
        // For embeddings
        embeddingText: `Diagram showing: ${element.description}`
      });
    } else if (element.type === 'text') {
      // Split text separately
      const textChunks = semanticChunk(element.content);
      chunks.push(...textChunks);
    }
  });
  
  return chunks;
}
```

---

## 5. Concept Extraction from Educational Content

### 5.1 Key Concept Identification Methods

#### Method 1: TF-IDF with Educational Domain Filtering

```javascript
import natural from 'natural';
const TfIdf = natural.TfIdf;

function extractKeyConcepts(documents) {
  const tfidf = new TfIdf();
  
  // Add documents
  documents.forEach(doc => tfidf.addDocument(doc.content));
  
  // Educational-specific stop words + custom stoplist
  const stopWords = new Set([
    ...natural.stopwords,
    'chapter', 'section', 'page', 'figure', 'table',
    'example', 'exercise', 'solution', 'answer'
  ]);
  
  const concepts = [];
  
  documents.forEach((doc, docIndex) => {
    tfidf.listTerms(docIndex).forEach(item => {
      if (item.tfidf > 0.5 && item.term.length > 2 && !stopWords.has(item.term)) {
        concepts.push({
          term: item.term,
          score: item.tfidf,
          document: doc.id
        });
      }
    });
  });
  
  return concepts;
}
```

#### Method 2: Educational Pattern Matching

```javascript
const EDUCATIONAL_PATTERNS = {
  definition: /\bDefinition\s*:?\s*([^\.]+)/gi,
  theorem: /\bTheorem\s*\d*\.?\d*\s*:?(.*?)(?=Proof|$)/gi,
  formula: /([A-Z][a-z]+'s\s+Formula|(?:The|A)\s+[A-Z][a-z]+\s+Formula)/g,
  principle: /\bPrinciple\s+of\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
  law: /\b(?:Law|Rule)\s+of\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
  keyTerms: /"(.+?)"|""(.+?)""|\*\*(.+?)\*\*/g // Bold/quoted terms
};

function extractEducationalConcepts(text) {
  const concepts = [];
  
  for (const [type, pattern] of Object.entries(EDUCATIONAL_PATTERNS)) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      concepts.push({
        type: type,
        concept: match[1] || match[0],
        context: text.substring(Math.max(0, match.index - 100), 
                              match.index + match[0].length + 100)
      });
    }
  }
  
  return concepts;
}
```

#### Method 3: LLM-based Concept Extraction (Recommended)

```javascript
async function extractConceptsWithLLM(text, llm) {
  const prompt = `
Analyze this educational text and extract key concepts suitable for tutoring:

TEXT:
${text.substring(0, 2000)}

TASK:
1. Identify all KEY CONCEPTS that a student needs to understand (the "must-knows")
2. Identify SUPPORTING CONCEPTS that provide additional context
3. Identify PREREQUISITE CONCEPTS that should be known beforehand

For each concept, provide:
- Name
- Type (definition, theorem, formula, process, fact)
- Importance (critical, important, supplementary)
- Learning objective

Respond in JSON format:
{
  "keyConcepts": [{"name": "...", "type": "...", "importance": "..."}],
  "supportingConcepts": [...],
  "prerequisiteConcepts": [...]
}
`;

  const response = await llm.generate(prompt);
  return JSON.parse(response);
}
```

#### Method 4: Named Entity Recognition (NER) for Educational Terms

```javascript
// Using a transformer NER model
async function extractEntitiesWithNER(text) {
  // Load an education-specific NER model
  // Examples: scibert, or fine-tuned bert on educational content
  
  const model = await loadNerModel('educational-ner');
  const entities = await model(text);
  
  return entities.filter(e => 
    ['CONCEPT', 'TERM', 'FORMULA', 'LAW'].includes(e.label)
  );
}
```

### 5.2 Filler vs Key Content Distinction

```javascript
function classifyContentImportance(text) {
  // Filler patterns
  const FILLER_PATTERNS = [
    /As we have seen/i,
    /In the previous chapter/i,
    /You will recall/i,
    /Let us now/i,
    /It is interesting to note/i,
    /For example,/i,
    /In other words/i
  ];
  
  // Key content patterns
  const KEY_PATTERNS = [
    /\bDefinition\b/i,
    /\bTheorem\b/i,
    /\bFormula\b/i,
    /\bKey\s+Points?\b/i,
    /\bImportant\b/i,
    /\bRemember\b/i,
    /\bSummary\b/i
  ];
  
  // Calculate importance score
  let score = 0;
  
  FILLER_PATTERNS.forEach(pattern => {
    if (pattern.test(text)) score -= 1;
  });
  
  KEY_PATTERNS.forEach(pattern => {
    if (pattern.test(text)) score += 2;
  });
  
  // Check for mathematical content (usually key)
  if (/[\d\+\-\*\/=]+/.test(text) && /[a-zA-Z]/.test(text)) {
    score += 1;
  }
  
  // Check for definitions
  if (/:|is defined as|means/.test(text)) {
    score += 2;
  }
  
  return {
    importance: score > 2 ? 'key' : score > 0 ? 'medium' : 'filler',
    score: score
  };
}
```

### 5.3 Concept Relationships

```javascript
function mapConceptRelationships(concepts, text) {
  const relationships = [];
  
  concepts.forEach(concept => {
    // Find prerequisite relationships
    const prerequisitePattern = new RegExp(
      `before\\s+studying\\s+${concept.name}|` +
      `prerequisite[s]?\\s+for\\s+${concept.name}|` +
      `${concept.name}\\s+requires`, 
      'gi'
    );
    
    if (prerequisitePattern.test(text)) {
      const match = text.match(prerequisitePattern);
      relationships.push({
        from: extractConceptFromMatch(match),
        to: concept.name,
        type: 'prerequisite'
      });
    }
    
    // Find hierarchical relationships
    if (new RegExp(`${concept.name}\\s+is\\s+a\\s+type\\s+of`, 'i').test(text)) {
      relationships.push({
        from: concept.name,
        to: extractParentConcept(text, concept.name),
        type: 'is-a'
      });
    }
    
    // Find application relationships
    if (new RegExp(`${concept.name}\\s+is\\s+used\\s+in`, 'i').test(text)) {
      relationships.push({
        from: concept.name,
        to: extractApplicationContext(text, concept.name),
        type: 'applied-in'
      });
    }
  });
  
  return relationships;
}
```

### 5.4 Bloom's Taxonomy Classification

```javascript
const BLOOMS_VERBS = {
  remember: ['define', 'list', 'name', 'identify', 'recall', 'recognize'],
  understand: ['explain', 'describe', 'summarize', 'classify', 'compare'],
  apply: ['solve', 'calculate', 'apply', 'demonstrate', 'use'],
  analyze: ['analyze', 'distinguish', 'examine', 'investigate'],
  evaluate: ['evaluate', 'justify', 'defend', 'critique'],
  create: ['create', 'design', 'develop', 'formulate']
};

function classifyCognitiveLevel(text) {
  const lowerText = text.toLowerCase();
  
  for (const [level, verbs] of Object.entries(BLOOMS_VERBS)) {
    for (const verb of verbs) {
      if (lowerText.includes(verb)) {
        return level;
      }
    }
  }
  
  return 'unknown';
}
```

---

## 6. Specific Recommendations for NCERT Tutor Implementation

### 6.1 Architecture Recommendation

```
PDF Input
    ↓
┌─────────────────────────────────────────────────────┐
│              PDF Parser (pdfjs-dist)                │
│  - Text extraction with positional metadata         │
│  - Image extraction                                 │
│  - Math detection                                   │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Content Classification                      │
│  - Detect: definitions, examples, exercises         │
│  - Classify: text, math, diagrams, tables         │
│  - Extract: keywords, concepts                      │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Semantic Chunking                           │
│  - Chapter → Section → Subsection hierarchy         │
│  - 500-800 token chunks with 15% overlap            │
│  - Special handling for exercises                   │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Context Enrichment                          │
│  - Add parent section summaries                     │
│  - Include page numbers and citations               │
│  - Generate contextual descriptions                 │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Visual Processing                           │
│  - Vision LLM for diagram descriptions              │
│  - MathJax for equation rendering                   │
│  - Metadata for tables                              │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Vector Storage                              │
│  - Text → embeddings (e.g., text-embedding-ada-002)│
│  - Images → CLIP embeddings or descriptions           │
│  - Metadata-rich chunks for filtering               │
└─────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────┐
│           Concept Graph                               │
│  - Extract key concepts                             │
│  - Map relationships (prerequisite, related)        │
│  - Bloom's taxonomy classification                  │
└─────────────────────────────────────────────────────┘
```

### 6.2 Recommended Technology Stack

| Component | Library | Version | Reason |
|-----------|---------|---------|--------|
| PDF Parsing | pdfjs-dist | ^4.x | Best accuracy, active maintenance |
| Text Processing | compromise | latest | NLP utilities |
| Math Rendering | katex | ^0.16 | Fast LaTeX rendering |
| Vector DB | pgvector | latest | Native PostgreSQL integration |
| Embeddings | text-embedding-3-small | OpenAI | Cost-effective, 1536-dim |
| Vision | gpt-4o-mini | OpenAI | Diagram analysis |

### 6.3 Chunk Size Recommendations by Grade Level

| Grade Level | Chunk Size | Overlap | Notes |
|-------------|------------|---------|-------|
| Primary (1-5) | 300-400 tokens | 20% | Simpler concepts, more repetition |
| Middle (6-8) | 500-600 tokens | 15% | Building complexity |
| Secondary (9-10) | 600-800 tokens | 15% | Dense concepts |
| Senior (11-12) | 800-1000 tokens | 10% | Complex, self-contained sections |

### 6.4 Quality Checklist

Before deploying:

- [ ] Test with sample NCERT PDFs from each grade level
- [ ] Verify all mathematical expressions render correctly
- [ ] Confirm diagrams have alt-text descriptions
- [ ] Check chunk boundaries don't split formulas
- [ ] Validate exercise questions are complete
- [ ] Test with complex table structures
- [ ] Verify citation references are preserved
- [ ] Confirm UTF-8 (Hindi/English) text extraction

---

## 7. References

1. Pinecone - Chunking Strategies for LLM Applications
2. Mozilla PDF.js Documentation
3. Unstructured.io - Document Processing Best Practices
4. Anthropic - Contextual Retrieval (2024)
5. LlamaIndex - Multi-Modal RAG Tutorial
6. HuggingFace Transformers Documentation
7. OpenAI Vision API Documentation

---

## Appendix A: Sample Implementation Code

### Complete PDF Processing Pipeline

```javascript
import * as pdfjsLib from 'pdfjs-dist';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

class NcertPDFProcessor {
  constructor(config) {
    this.openai = new OpenAI({ apiKey: config.openaiKey });
    this.supabase = createClient(config.supabaseUrl, config.supabaseKey);
  }
  
  async process(pdfPath, metadata) {
    // Step 1: Parse PDF
    const content = await this.parsePDF(pdfPath);
    
    // Step 2: Classify content
    const classified = this.classifyContent(content);
    
    // Step 3: Create chunks
    const chunks = this.createChunks(classified);
    
    // Step 4: Enrich with context
    const enriched = await this.enrichChunks(chunks, metadata);
    
    // Step 5: Extract concepts
    const concepts = await this.extractConcepts(enriched);
    
    // Step 6: Generate embeddings and store
    await this.storeChunks(enriched);
    await this.storeConcepts(concepts);
    
    return { chunks: enriched.length, concepts: concepts.length };
  }
  
  async parsePDF(pdfPath) {
    // Implementation here
  }
  
  classifyContent(content) {
    // Implementation here
  }
  
  createChunks(classifiedContent) {
    // Implementation here
  }
  
  async enrichChunks(chunks, metadata) {
    // Implementation here
  }
  
  async extractConcepts(chunks) {
    // Implementation here
  }
  
  async storeChunks(chunks) {
    // Implementation here
  }
  
  async storeConcepts(concepts) {
    // Implementation here
  }
}
```

---

*End of Report*
