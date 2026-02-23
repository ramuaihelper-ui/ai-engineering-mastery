// Quick PDF Analysis Script
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

const PDF_PATH = "/Users/openclaw/Downloads/leph1dd/leph108.pdf";

async function analyzePDF() {
  console.log("📄 Loading PDF...\n");
  
  const loader = new PDFLoader(PDF_PATH, {
    splitPages: true  // Split by pages
  });
  
  const startTime = Date.now();
  const docs = await loader.load();
  const loadTime = Date.now() - startTime;
  
  console.log(`✅ PDF Loaded in ${loadTime}ms`);
  console.log(`📊 ${docs.length} pages found\n`);
  
  // Calculate stats
  let totalChars = 0;
  const pageStats = [];
  
  for (let i = 0; i < Math.min(docs.length, 10); i++) {
    const doc = docs[i];
    const charCount = doc.pageContent.length;
    totalChars += charCount;
    
    // Preview
    const preview = doc.pageContent.substring(0, 200).replace(/\n/g, " ");
    
    console.log(`--- Page ${i + 1} ---`);
    console.log(`Characters: ${charCount}`);
    console.log(`Preview: ${preview}...\n`);
    
    pageStats.push({ page: i + 1, chars: charCount });
  }
  
  // If more than 10 pages
  if (docs.length > 10) {
    console.log(`... and ${docs.length - 10} more pages\n`);
  }
  
  console.log("--- Document Stats ---");
  console.log(`Total Pages: ${docs.length}`);
  console.log(`Total Characters: ~${docs.length * 2000} (estimated)`);
  console.log(`Estimated Tokens: ~${Math.round(docs.length * 2000 / 4)}\n`);
  
  // Now let's try chunking
  console.log("✂️  Testing Text Splitter...\n");
  
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
    separators: ["\n\n", "\n", ".", "?", "!", " ", ""]
  });
  
  const chunkStart = Date.now();
  const chunks = await splitter.splitDocuments(docs);
  const chunkTime = Date.now() - chunkStart;
  
  console.log(`✅ Chunked in ${chunkTime}ms`);
  console.log(`📦 ${chunks.length} chunks created`);
  console.log(`Avg chunk size: ${Math.round(chunks.reduce((acc, c) => acc + c.pageContent.length, 0) / chunks.length)} chars\n`);
  
  // Show sample chunks
  console.log("--- Sample Chunks ---\n");
  for (let i = 0; i < Math.min(chunks.length, 3); i++) {
    const chunk = chunks[i];
    console.log(`--- Chunk ${i + 1} ---`);
    console.log(`Length: ${chunk.pageContent.length} chars`);
    console.log(`From page: ${chunk.metadata?.loc?.pageNumber || 'unknown'}`);
    console.log(`Content: ${chunk.pageContent.substring(0, 300)}...\n`);
  }
  
  console.log("✅ Analysis Complete!");
  console.log("\nNext steps:");
  console.log("1. Create embeddings");
  console.log("2. Store in vector DB");
  console.log("3. Start asking questions!");
}

analyzePDF().catch(console.error);
