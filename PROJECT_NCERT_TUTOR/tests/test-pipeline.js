// Test Script for NCERT Pipeline
// Usage: node tests/test-pipeline.js

import NCERTPipeline from "../src/orchestrator/Pipeline.js";
import logger from "../src/utils/logger.js";

const PDF_PATH = "/Users/openclaw/Downloads/leph1dd/leph108.pdf";
const SUBJECT = "Physics";
const CHAPTER = "Chapter-8";

async function runTests() {
  logger.info("=== NCERT Pipeline Test Suite ===\n");

  const pipeline = new NCERTPipeline();

  try {
    // Test 1: Process PDF
    logger.info("TEST 1: Processing PDF...");
    const result = await pipeline.processPDF(PDF_PATH, SUBJECT, CHAPTER);
    
    console.log("\n📊 Processing Results:");
    console.log(JSON.stringify(result.processing, null, 2));
    console.log("\n📚 Content Summary:");
    console.log(JSON.stringify(result.content, null, 2));
    console.log("\n❓ Question Preview:");
    console.log(JSON.stringify(result.questions.slice(0, 2), null, 2));

    // Test 2: QA
    logger.info("\nTEST 2: Testing QA...");
    const qa = await pipeline.ask("What is the main topic of this chapter?");
    console.log("\nQA Result:", JSON.stringify(qa, null, 2));

    // Test 3: Tutoring
    logger.info("\nTEST 3: Testing Tutoring...");
    const tutorSession = await pipeline.startTutoring({
      question: "Explain the concept covered in this chapter",
      type: "conceptual"
    });
    console.log("Tutor Session:", tutorSession);

    logger.success("\n✅ All tests passed!");

  } catch (error) {
    logger.error(`\n❌ Test failed: ${error.message}`);
    logger.error(error.stack);
    process.exit(1);
  }
}

runTests();
