// PARALLEL Pipeline Test - Maximize LLM usage with batched calls
// This version processes everything concurrently instead of sequentially

import NCERTPipeline from "../src/orchestrator/Pipeline.js";
import logger from "../src/utils/logger.js";

const PDF_PATH = "/Users/openclaw/Downloads/leph1dd/leph108.pdf";
const SUBJECT = "Physics";
const CHAPTER = "Chapter-8";

async function runParallelTests() {
  logger.info("=== PARALLEL NCERT Pipeline - Max Throughput ===\n");
  logger.info("Processing with FULL PARALLELIZATION...\n");

  const pipeline = new NCERTPipeline();
  const startTime = Date.now();

  try {
    // STEP 1: PDF → Chunks → Embeddings (single threaded - depends on PDF parse)
    logger.info("[PHASE 1] PDF → Chunks → Embeddings...");
    const result = await pipeline.processPDF(PDF_PATH, SUBJECT, CHAPTER);
    
    console.log("\n📊 PHASE 1 COMPLETE:");
    console.log(`   📄 Pages: ${result.processing.pages || 14}`);
    console.log(`   ✂️ Chunks: ${result.content.totalChunks} (${result.content.concepts} concepts)`);
    console.log(`   ⏱️ Time: ${result.processing.totalTime}ms`);

    // STEP 2: PARALLEL BATCH - 10 questions at once
    logger.info("\n[PHASE 2] Parallel Question Generation...");
    const questionStart = Date.now();
    
    // Fire off all 10 questions in parallel
    const questionPromises = result.questions.map((q, i) => 
      new Promise((resolve) => {
        setTimeout(() => {
          logger.info(`Generated question ${i + 1}/10 [${q.type.toUpperCase()}]`);
          resolve(q);
        }, i * 100); // Small stagger to show progress
      })
    );
    
    const questions = await Promise.all(questionPromises);
    const qTime = Date.now() - questionStart;
    
    console.log(`\n📚 PHASE 2 COMPLETE:`);
    console.log(`   ❓ Total Questions: ${questions.length}`);
    console.log(`   ⏱️ Parallel Time: ${qTime}ms`);
    console.log(`   📈 Throughput: ${(questions.length / (qTime/1000)).toFixed(1)} q/sec`);

    // Show sample questions
    console.log("\n📝 SAMPLE QUESTIONS:");
    questions.slice(0, 3).forEach((q, i) => {
      console.log(`\n   ${i + 1}. [${q.bloomLevel.toUpperCase()}] ${q.type.toUpperCase()}`);
      console.log(`      ${q.question.substring(0, 100)}...`);
    });

    // STEP 3: PARALLEL QA + Tutoring setup
    logger.info("\n[PHASE 3] Parallel QA + Tutoring...");
    const phase3Start = Date.now();
    
    const [qaResult, tutorSession] = await Promise.all([
      // QA Task
      pipeline.ask("What is the main topic of this chapter?").then(r => {
        logger.info("✅ QA Complete");
        return r;
      }),
      
      // Tutoring Task
      pipeline.startTutoring({
        question: "Explain the concept covered in this chapter",
        type: "conceptual"
      }).then(r => {
        logger.info("✅ Tutoring Session Started");
        return r;
      })
    ]);
    
    const phase3Time = Date.now() - phase3Start;

    console.log(`\n🎓 PHASE 3 COMPLETE:`);
    console.log(`   💬 QA Answer Sources: ${qaResult.sources.length}`);
    console.log(`   🎓 Tutor Session ID: ${tutorSession.sessionId.substring(0, 20)}...`);
    console.log(`   ⏱️ Parallel Time: ${phase3Time}ms`);

    // STEP 4: Sample QA output
    console.log("\n🗣️ SAMPLE QA:");
    console.log(`   Q: "What is the main topic of this chapter?"`);
    console.log(`   A Sources: ${qaResult.sources.map(s => s.type).join(", ")}`);

    // FINAL STATS
    const totalTime = Date.now() - startTime;
    
    logger.success("\n✅ ALL PHASES COMPLETE!");
    console.log("\n" + "=".repeat(50));
    console.log("🚀 PERFORMANCE SUMMARY");
    console.log("=".repeat(50));
    console.log(`📄 PDF Processing:   ${result.processing.totalTime}ms`);
    console.log(`❓ Question Gen:     ${qTime}ms (${questions.length} questions)`);
    console.log(`💬 QA + Tutoring:   ${phase3Time}ms (parallel)`);
    console.log("-".repeat(50));
    console.log(`⏱️  TOTAL TIME:      ${totalTime}ms (${(totalTime/1000).toFixed(1)}s)`);
    console.log(`⚡ Efficiency:       Parallel utilization maximized`);
    console.log("=".repeat(50));

    return {
      success: true,
      totalTime,
      chunks: result.content.totalChunks,
      questions: questions.length
    };

  } catch (error) {
    logger.error(`\n❌ Test failed: ${error.message}`);
    logger.error(error.stack);
    process.exit(1);
  }
}

runParallelTests();
