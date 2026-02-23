# Research: Question Generation System for Educational AI Tutoring

## Executive Summary

This document presents a comprehensive research-based design for an AI-powered question generation system focused on physics education with graduated hints. The system integrates Bloom's taxonomy, Socratic questioning principles, and adaptive difficulty calibration to create an effective learning experience.

---

## 1. Best Prompting Strategies for Generating Educational Questions

### 1.1 Structured Prompt Design

**Chain-of-Thought (CoT) Prompting**
- Break down question generation into explicit reasoning steps
- Structure: Context → Learning Objective → Question Type → Difficulty Level → Generation
- Example workflow:
  ```
  1. Identify the core concept from NCERT curriculum
  2. Determine appropriate cognitive level (Bloom's)
  3. Select question format based on assessment goals
  4. Generate question with appropriate distractors/scaffolding
  5. Validate against learning objectives
  ```

**Few-Shot Prompting with Examples**
- Provide 2-3 examples of desired output format
- Include variety: MCQ, numerical, conceptual, Socratic
- Benefits: Improves format consistency and quality

**Constituent Prompting**
- Generate components separately: stem, options (for MCQ), solution steps, hints
- Assemble programmatically to ensure coherence
- Enables better control over difficulty and hint generation

### 1.2 Prompt Templates for Physics

**Template: Conceptual Question**
```
Generate a {difficulty} physics question about {topic} for {grade} level students.
Learning Objective: {objective}
Question Type: {type}
Requirements:
- Focus on conceptual understanding, not just formula application
- Include real-world context relevant to students
- Ensure single correct answer
- Avoid ambiguity

Format as:
Question: [clear, concise question]
Correct Answer: [answer]
Explanation: [why this is correct]
Common Misconceptions: [typical errors]
```

**Template: Numerical Problem**
```
Generate a {difficulty} numerical physics problem about {topic}.
Difficulty Indicators: {simple/medium/complex calculations}
Given Information: [list known variables]
Required: [what student must find]
Constraints:
- Use realistic values
- Round numbers for medium difficulty, decimals for hard
- Include unit specifications
- Ensure solvable with NCERT-level knowledge
```

### 1.3 Retrieval-Augmented Generation (RAG) Integration

**Context Source Selection**
- NCERT textbook excerpts as primary knowledge base
- Previous student performance data
- Common misconception databases
- Real-world physics applications

**Dynamic Context Injection**
```python
context_template = """
Relevant NCERT Content:
{ncert_excerpt}

Previous Student Errors on This Topic:
{common_errors}

Generate a question that addresses these specific challenges.
"""
```

### 1.4 Multi-Agent Prompting Strategy

**Specialized Agents Approach**
1. **Content Agent**: Generates question based on curriculum
2. **Difficulty Agent**: Calibrates complexity
3. **Validation Agent**: Checks for ambiguity, correctness
4. **Hint Agent**: Creates graduated hint sequence
5. **Pedagogical Agent**: Ensures Socratic value

---

## 2. Generating Different Question Types

### 2.1 Multiple Choice Questions (MCQ)

**Design Principles**
- Stem should be meaningful by itself
- Include 1 correct answer, 3-4 distractors
- Distractors should represent common misconceptions
- Avoid "all of the above" / "none of the above" when possible

**Distractor Generation Strategy**
```python
distractor_types = {
    "calculation_error": "Common arithmetic mistakes",
    "unit_confusion": "Mixing up units (m/s vs km/h)",
    "concept_misconception": "Force direction, vector vs scalar",
    "formula_confusion": "Using wrong formula variant",
    "sign_error": "Positive vs negative values"
}
```

**MCQ Example - Forces (Class 9)**
```
A box of mass 10 kg rests on a horizontal surface. 
A horizontal force of 20 N is applied, but the box doesn't move.
What is the magnitude of the friction force?

A) 0 N (The box isn't moving, so no friction)
B) 20 N [CORRECT - balancing applied force]
C) 100 N (Using F=mg instead)
D) 10 N (Arbitrary division)

Explanation: Static friction matches applied force until maximum.
```

### 2.2 Fill-in-the-Blank Questions

**Design Principles**
- Blanks should test essential keywords/concepts
- Context should make answer unambiguous
- Good for formula recall, unit identification, key terms

**Template**
```
Statement: "When an object is thrown upward, its velocity _____ 
as it rises, while its acceleration remains _____ throughout the motion."

Answers: ["decreases", "constant (or -9.8 m/s² downward)"]

Hint Levels:
1. Think about the direction of velocity and acceleration.
2. Velocity and acceleration have same or opposite directions?
3. What is the value of g near Earth's surface?
```

### 2.3 Short Answer Questions

**Characteristics**
- 1-3 sentence response expected
- Tests specific knowledge or brief explanation
- Quick to evaluate, focused on key concepts

**Generation Template**
```
Topic: Newton's Third Law
Question: "A boy pushes a wall with 50 N force. Does the wall push back? 
If yes, with what force? Explain using Newton's Third Law."

Expected Answer: Yes, the wall pushes back with exactly 50 N force 
in the opposite direction. This is the action-reaction pair.

Keywords for auto-grading: ["50 N", "equal", "opposite", "action-reaction", "third law"]
```

### 2.4 Long Answer/Explanation Questions

**Design for Extended Response**
- Require multi-step reasoning
- Include "explain why" or "justify your answer"
- Assess deeper understanding and communication

**Rubric Generation**
```python
long_answer_components = {
    "identifies_principle": 2,      # States relevant physics law
    "applies_formula": 2,           # Uses correct equation
    "shows_calculation": 2,         # Work shown clearly
    "explains_reasoning": 2,        # Logical justification
    "arrives_correctly": 2          # Final answer correct
}
```

### 2.5 Numerical Problems

**Structured Generation**
```
Problem Components:
1. Scenario setup (real-world context)
2. Given data (with units)
3. What to find (clear statement)
4. Expected solution path

Example - Projectile Motion (Class 11):
"A cricketer hits a ball at an angle of 45° with initial 
velocity 20 m/s. Calculate:
(a) Maximum height reached
(b) Horizontal range
(c) Time of flight

Given: θ = 45°, u = 20 m/s, g = 10 m/s²
Find: H_max, R, T

Solution Structure:
- Component velocities
- Time to max height formula
- Range formula application"
```

**Difficulty Progression in Numerical Problems**
| Level | Characteristics | Example Additions |
|-------|----------------|-------------------|
| Easy | Single formula, given values | Direct substitution |
| Medium | Two-step, minimal unit conversion | May need to find intermediate value |
| Hard | Multiple concepts, unit conversions | Friction + kinematics combined |
| Expert | Real-world complications | Air resistance consideration |

---

## 3. Bloom's Taxonomy Integration

### 3.1 Taxonomy Levels for Physics

| Level | Keywords | Question Starters |
|-------|----------|-------------------|
| **Remember** | Define, list, recall, identify | "What is...", "List the...", "Identify..." |
| **Understand** | Explain, describe, summarize | "Explain why...", "Describe how..." |
| **Apply** | Calculate, solve, use, demonstrate | "Calculate the...", "Solve for..." |
| **Analyze** | Compare, contrast, differentiate | "Compare...", "What is the difference..." |
| **Evaluate** | Assess, justify, evaluate | "Which is better...", "Justify..." |
| **Create** | Design, develop, formulate | "Design an experiment...", "How would you..." |

### 3.2 Implementation Strategy

**Level Selection Algorithm**
```python
def select_bloom_level(student_history, topic):
    """
    Select appropriate Bloom's level based on:
    - Student's mastery of prerequisite concepts
    - Performance on previous questions
    - Topic complexity
    """
    if student_history.mastery_score < 0.6:
        return "Remember"  # Build foundational knowledge
    elif student_history.success_rate > 0.8:
        return "Apply"     # Move to problem-solving
    elif student_history.analysis_questions_correct > 0.7:
        return random.choice(["Analyze", "Evaluate"])
    else:
        return "Understand"
```

**Question Template by Level**

**Remember (Level 1)**
```
Generate a factual recall question about {topic}.
Focus: Definitions, formulas, basic units, key figures
Format: "What is the formula for...?" or "The SI unit of X is..."
```

**Understand (Level 2)**
```
Generate a conceptual understanding question about {topic}.
Focus: Relationships between concepts, cause-and-effect
Format: "Explain why..." or "What would happen if..."
Must require reasoning beyond formula recall
```

**Apply (Level 3)**
```
Generate a problem-solving question requiring application of {concept}.
Given: [scenario with data]
Task: Apply {formula/law} to find {unknown}
Include: Multi-step reasoning path
```

**Analyze (Level 4)**
```
Generate a comparison/analysis question about {topic}.
Task: Compare two situations, identify variables, or analyze a complex scenario
Format: "Compare the forces in situation A and B..." or "What factors affect...?"
```

**Evaluate (Level 5)**
```
Generate an evaluation question requiring judgment.
Format: "Which method is better... and why?" or "Evaluate the claim that..."
Must require justification with physics principles
```

**Create (Level 6)**
```
Generate a design/invention question.
Format: "Design an experiment to..." or "Devise a method to..."
Open-ended with multiple valid approaches
```

### 3.3 Adaptive Progression Model

**The Mastery Path**
```
Remember → Understand → Apply → Analyze → Evaluate → Create
   ↓
If struggling: Step back and reinforce previous level
If excelling: Skip or accelerate to higher level
```

**Question Distribution by Session**
- Diagnostic phase: 40% Remember, 40% Understand, 20% Apply
- Building phase: 20% Remember, 30% Understand, 40% Apply, 10% Analyze
- Mastery phase: 10% Apply, 40% Analyze, 30% Evaluate, 20% Create

---

## 4. Socratic Question Generation

### 4.1 Socratic Method Principles for Physics

**Core Philosophy**
- Guide student to discover answers through questioning
- Never give direct answers
- Build on student's existing knowledge
- Use questions to expose inconsistencies or gaps

**Question Taxonomy**

**1. Clarification Questions**
- "What do you mean by...?"
- "Can you put that another way?"
- "What is your understanding of [concept]?"

**2. Assumption Probing**
- "What are you assuming here?"
- "Is it always true that...?"
- "What if that assumption doesn't hold?"

**3. Evidence/Eliciting Questions**
- "Why do you think that is true?"
- "What evidence supports your conclusion?"
- "How would you demonstrate/explain that to someone else?"

**4. Alternative Perspective**
- "What might someone who disagrees say?"
- "Is there another way to interpret the data?"
- "What if we considered it from the perspective of [different frame]?"

**5. Implication/Consequence Questions**
- "What follows from what you just said?"
- "What would happen if...?"
- "Is there a contradiction here?"

**6. Meta-Cognitive Questions**
- "How did you arrive at that answer?"
- "What strategy did you use?"
- "How confident are you and why?"

### 4.2 Socratic Dialogue Flow for Physics

**Example: Understanding Force and Motion**

```
Student: "The object stops because the force runs out."

Tutor (Clarification): "What do you mean by 'force runs out'? 
                       Can you describe what happens to the force?"

Student: "The pushing force is gone, so it stops."

Tutor (Assumption Check): "So you're saying that motion requires 
                          a continuous force? What happens to a ball 
                          rolling on a smooth floor?"

Student: "It keeps rolling... but eventually stops."

Tutor (Evidence): "Why does it eventually stop? Is there still 
                  a force acting on it?"

Student: "Friction?"

Tutor (Implication): "If there were no friction, what would happen?"

Student: "It would keep moving forever?"

Tutor (Integration): "So what's the relationship between force and motion?"
```

### 4.3 Socratic Prompt Template

```
The student has made this statement/answer: "{student_response}"

The concept being learned is: {concept}

Common misconception present: {misconception_type}

Generate 1-2 Socratic questions that:
1. Don't give away the answer
2. Guide the student to discover the correct understanding
3. Build on what they already know
4. Use their statement as a starting point

The question should help them realize: {learning_point}

Format:
Tutor: [Socratic question that continues the dialogue]
Purpose: [brief explanation of the pedagogical intent]
```

---

## 5. Question Difficulty Calibration and Adaptive Learning

### 5.1 Difficulty Dimensions

**Multi-Factor Difficulty Model**
```python
class QuestionDifficulty:
    """
    Difficulty is not unidimensional.
    Multiple factors contribute to perceived difficulty.
    """
    def __init__(self):
        self.concept_complexity = 0.0      # Number of concepts involved
        self.calculation_steps = 0.0      # Steps from given to answer
        self.abstraction_level = 0.0      # Concrete to abstract
        self.formula_recognition = 0.0    # Obvious vs disguised formula need
        self.prerequisite_knowledge = 0.0 # Concepts assumed known
        self.units_complexity = 0.0        # Simple vs compound units
        self.context_familiarity = 0.0     # Everyday vs novel context
    
    def overall_difficulty(self):
        return weighted_average([
            self.concept_complexity,
            self.calculation_steps,
            self.abstraction_level,
            self.formula_recognition,
            self.prerequisite_knowledge,
            self.units_complexity,
            1 - self.context_familiarity  # Lower familiarity = higher difficulty
        ])
```

### 5.2 Adaptive Difficulty Adjustment

**Item Response Theory (IRT) Inspired Model**
```python
def calculate_difficulty_for_student(student_ability, target_success_rate=0.7):
    """
    Target 70% success rate for optimal learning (Vygotsky's ZPD).
    If success rate > 0.8, increase difficulty
    If success rate < 0.6, decrease difficulty
    """
    recent_performance = student.recent_questions(n=10)
    current_success_rate = recent_performance.success_rate()
    
    if current_success_rate > 0.8:
        return increase_difficulty(by=1)
    elif current_success_rate < 0.6:
        return decrease_difficulty(by=1)
    else:
        return maintain_current_difficulty()
```

**Dynamic Difficulty Scaling**

| Metric | Action | Implementation |
|--------|--------|----------------|
| 3+ consecutive correct | Increase difficulty | Add complexity layer |
| 3+ consecutive wrong | Decrease difficulty | Add scaffolding, hint |
| Mixed results | Maintain or adjust granularity | Finer difficulty levels |
| Time per question | Adjust format | Simplify if too slow |

### 5.3 Granular Difficulty Levels for Physics

**Level Definitions**

| Level | Name | Characteristics |
|-------|------|-----------------|
| 1 | Foundational | Single concept, direct formula, given all values |
| 2 | Basic | One concept, simple substitution, no unit conversion |
| 3 | Developing | One concept, simple calculation steps, basic unit conversion |
| 4 | Intermediate | Two concepts, multi-step, unit conversion required |
| 5 | Proficient | Two+ concepts, requires synthesis, unfamiliar context |
| 6 | Advanced | Three+ concepts, complex calculations, novel application |
| 7 | Expert | Multiple concepts, real-world complexity, design/analyze |

**Difficulty Modifier Tags**
```python
difficulty_modifiers = {
    "scaffolded": -1,           # Add hints, break into sub-questions
    "guiding_questions": -1,    # Provide intermediate stepping stones
    "multiple_choice": -1,      # Easier than open-ended
    "calculator_allowed": 0,    # Neutral modifier
    "formula_provided": -1,     # Don't need to recall
    "real_world_context": 0,     # May increase or decrease based on familiarity
    "abstract_variables": +1,   # Use symbols vs numbers
    "inverse_problem": +1,      # Given result, find input
    "missing_information": +2   # Must identify what's needed
}
```

### 5.4 Spaced Repetition Integration

**Adaptive Question Selection**
```python
def select_next_question(student_model, topic):
    """
    Balance between:
    1. Spaced repetition of weak areas
  2. Building on recent successes
    3. Maintaining appropriate challenge
    """
    due_for_review = get_review_due_questions(student_model)
    current_topic_progress = student_model.topic_progress[topic]
    
    if due_for_review and random() < 0.3:
        # 30% chance to review previous material
        return select_from(due_for_review)
    
    # Otherwise, continue with adaptive difficulty on current topic
    return generate_adaptive_question(topic, current_topic_progress)
```

---

## 6. Graduated Hint Generation System

### 6.1 Hint Design Principles

**Progressive Disclosure Model**
- Level 1: Vague direction
- Level 2: Identify relevant concept/formula
- Level 3: Partial solution steps
- Level 4: Specific guidance
- Level 5: Nearly complete (last resort)

**Hint Effectiveness Criteria**
1. **Helpful but not revealing**: Guides thinking without giving answer
2. **Appropriate to difficulty**: Harder questions = more vague initial hints
3. **Builds understanding**: Each hint teaches something
4. **Scaffolded**: Each hint builds on previous

### 6.2 Hint Templates by Type

**Type 1: Directional Hint**
```
"Think about what principle relates force and motion."
"Consider what happens to acceleration when net force is zero."
```

**Type 2: Conceptual Hint**
```
"Remember: Newton's Second Law connects these variables."
"Hint: Acceleration is the rate of change of..."
```

**Type 3: Procedural Hint**
```
"Start by drawing a free body diagram."
"First, calculate the net force in each direction."
```

**Type 4: Partial Answer Hint**
```
"The formula you'll need is F = ma."
"The answer should be in Newtons. Is your calculation giving you kg·m/s²?"
```

**Type 5: Verification Hint**
```
"Check: Does your answer make physical sense?"
"If m = 0, what should a be? Does your formula give that?"
```

### 6.3 Physics-Specific Hint Sequences

**Example: Projectile Motion Problem**

*Problem: "A ball is thrown at 20 m/s, 45° angle. Find range."*

```
Hint Level 1 (Directional):
"Think about the horizontal and vertical motions separately."

Hint Level 2 (Conceptual):
"The horizontal velocity is constant. What about vertical? 
 What formulae relate velocity, time, and displacement vertically?"

Hint Level 3 (Procedural):
"Step 1: Find the time to reach maximum height (where vertical v = 0).
 Step 2: Total time = 2 × time to max height.
 Step 3: Range = horizontal velocity × total time"

Hint Level 4 (Partial Calculation):
"Initial vertical velocity = 20 × sin(45°) ≈ 14.14 m/s
 Time to top = 14.14 / 9.8 ≈ 1.44 s
 Total time = 2.88 s
 Now calculate horizontal distance..."

Hint Level 5 (Almost Complete):
"Horizontal velocity = 20 × cos(45°) ≈ 14.14 m/s (constant)
 Range = 14.14 × 2.88 = ?"
```

### 6.4 Hint Generation Prompt Template

```
Problem: {problem_text}
Correct Solution: {solution_steps}
Common Student Error: {typical_mistake}

Generate 5 graduated hints for this problem.

Hint Level 1 (Vague direction - should make student think about approach):

Hint Level 2 (Identify concept/formula - name but don't elaborate):

Hint Level 3 (Procedural guidance - outline steps without values):

Hint Level 4 (Partial calculation - show some steps with actual numbers):

Hint Level 5 (Near-complete - leave only final calculation):

Rules:
- Each hint must build on previous
- Never give final numerical answer before Level 5
- Use Socratic questioning where possible
- Match hint complexity to typical error pattern
```

### 6.5 Student-Specific Hint Adaptation

**Hint Personalization Factors**
```python
class HintPersonalizer:
    def adjust_hints(self, student_profile, base_hints):
        """
        Adapt hints based on student characteristics:
        - Learning style (visual, verbal, kinesthetic)
        - Common error patterns
        - Language preference
        - Prior hint effectiveness
        """
        if student_profile.visual_learner:
            hints = self.add_visual_references(base_hints)
        
        if student_profile.common_errors['algebra']:
            hints = self.add_algebra_scaffolding(hints)
        
        if student_profile.language != "English":
            hints = self.simplify_language(hints)
        
        return hints
```

---

## 7. Existing Educational Question Generation Systems

### 7.1 Academic and Commercial Systems

**1. E-qSystem (Educational Question System)**
- Rule-based template generation
- Focus on MCQs from learning materials
- Limited natural language understanding
- Strength: Reliable, consistent output
- Weakness: Rigid, limited variety

**2. DeepQG (Neural Question Generation)**
- Uses BERT/RoBERTa encoders
- Generates from text passages
- Trained on SQuAD, educational datasets
- Strength: High-quality natural language
- Weakness: Limited to factual recall

**3. QuizGPT/Educational LLMs**
- Fine-tuned GPT models
- Conversational question generation
- Can explain answers
- Strength: Flexible, conversational
- Weakness: May hallucinate, consistency issues

**4. Canvas/Blackboard Question Banks**
- Large repository of instructor-created questions
- Categorized by difficulty and topic
- Strength: High quality, peer-reviewed
- Weakness: Limited customization, static

**5. Khan Academy Exercises**
- Adaptive question paths
- Mastery-based progression
- Hints and video integration
- Strength: Pedagogically sound
- Weakness: Limited to existing content

**6. Wolfram Problem Generator**
- Algorithmic problem generation
- Infinite variations
- Step-by-step solutions
- Strength: Mathematical rigor
- Weakness: Language quality, physics-specificity

### 7.2 Research Findings on Question Generation

**Effectiveness Studies**
- **Quality**: Neural generation + human review > pure neural
- **Engagement**: Contextualized questions > abstract questions
- **Learning**: Socratic questioning aids retention
- **Hints**: Graduated hints reduce frustration without reducing learning

**Best Practices from Literature**
1. **Hybrid Approach**: Template + AI generation for balance of consistency and creativity
2. **Human-in-the-Loop**: Expert review for physics questions (safety-critical correctness)
3. **A/B Testing**: Continuously evaluate question effectiveness
4. **Error Analysis**: Track common student errors to improve generation
5. **Diversity**: Vary question types to maintain engagement

### 7.3 Physics-Specific Considerations

**Unique Challenges**
- **Dimensional Analysis**: Answers must have correct units
- **Significant Figures**: Precision matters
- **Diagram Integration**: Many problems require visual components
- **Vector vs Scalar**: Must track directional information
- **Approximation**: Real-world vs ideal conditions

**Physics Question Validation**
```python
def validate_physics_question(question, answer):
    checks = {
        "unit_consistency": check_dimensional_analysis(answer),
        "physical_plausibility": check_reasonable_range(question, answer),
        "mathematical_correctness": verify_calculation(solution_path),
        "clarity": check_language_complexity(question),
        "uniqueness": verify_no_ambiguity(question, answer)
    }
    return all(checks.values())
```

---

## 8. System Architecture Recommendations

### 8.1 Component Design

```
┌─────────────────────────────────────────────────────────────┐
│                    QUESTION GENERATION SYSTEM                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │   Prompt     │    │   Content    │    │   Difficulty │ │
│  │   Builder    │───▶│   Generator  │───▶│   Calibrator │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│         │                   │                   │          │
│         ▼                   ▼                   ▼          │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              Validation Layer                         │ │
│  │  (Physics correctness, clarity, Bloom's alignment)   │ │
│  └──────────────────────────────────────────────────────┘ │
│                         │                                  │
│                         ▼                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              Hint Generation Engine                   │ │
│  │  (5-level graduated, personalized, Socratic)         │ │
│  └──────────────────────────────────────────────────────┘ │
│                         │                                  │
│                         ▼                                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              Student Model Adapter                    │ │
│  │  (Adaptive selection, spaced repetition, progress)   │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 Implementation Priorities

**Phase 1: Core Generation**
- [ ] Template-based question generation
- [ ] NCERT content integration
- [ ] Basic hint generation (3 levels)
- [ ] MCQ and numerical question types

**Phase 2: Intelligence Layer**
- [ ] Bloom's taxonomy classification
- [ ] Difficulty calibration
- [ ] Socratic questioning module
- [ ] Student model integration

**Phase 3: Advanced Features**
- [ ] Fully graduated hints (5 levels)
- [ ] Adaptive difficulty in real-time
- [ ] Physics diagram generation
- [ ] Multi-concept problem synthesis

### 8.3 Quality Assurance Framework

**Automated Checks**
```python
quality_checks = {
    "pedagogical": [
        "Aligns with learning objective",
        "Appropriate Bloom's level",
        "Clear and unambiguous"
    ],
    "physics": [
        "Mathematically correct",
        "Units consistent",
        "Physically plausible"
    ],
    "accessibility": [
        "Grade-appropriate language",
        "No bias in examples",
        "Contextually relevant"
    ]
}
```

---

## 9. NCERT-Specific Implementation

### 9.1 Curriculum Mapping

**Physics Topics by Class**

**Class 9**
- Motion (position, velocity, acceleration)
- Force and Laws of Motion
- Gravitation
- Work and Energy
- Sound

**Class 10**
- Light (reflection, refraction)
- Electricity
- Magnetic Effects of Electric Current

**Class 11**
- Physical World & Measurement
- Kinematics
- Laws of Motion
- Work, Energy, Power
- Rotational Motion
- Gravitation
- Properties of Matter
- Thermodynamics
- Oscillations & Waves

**Class 12**
- Electrostatics
- Current Electricity
- Magnetic Effects
- EMI & AC
- Optics
- Modern Physics
- Electronic Devices

### 9.2 Question Type Distribution by Topic

| Topic | MCQ (%) | Numerical (%) | Conceptual (%) | Socratic (%) |
|-------|---------|---------------|----------------|--------------|
| Motion | 30 | 40 | 20 | 10 |
| Forces | 25 | 35 | 25 | 15 |
| Energy | 25 | 45 | 20 | 10 |
| Electricity | 30 | 40 | 20 | 10 |
| Modern Physics | 35 | 30 | 25 | 10 |

### 9.3 NCERT Exercise Alignment

**Question Generation Strategy**
- Map to NCERT exercise questions as reference
- Generate variations on solved examples
- Create questions bridging textbook theory to applications
- Maintain similar difficulty progression as NCERT exercises

---

## 10. Evaluation Metrics

### 10.1 Question Quality Metrics

```python
question_metrics = {
    "clarity": "Student comprehension without ambiguity",
    "difficulty_accuracy": "Alignment with intended difficulty",
    "hint_helpfulness": "Student success rate after hints",
    "engagement": "Time spent and voluntary attempts",
    "learning_gain": "Pre-test to post-test improvement",
    "retention": "Performance on delayed assessments"
}
```

### 10.2 System Performance Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Generation success rate | >95% | % valid questions generated |
| Physics correctness | 100% | Expert validation required |
| Student satisfaction | >4.0/5 | Post-question rating |
| Learning efficiency | >70% | Success rate at appropriate difficulty |
| Hint utilization | 40-60% | % questions where hints used |
| Hint effectiveness | >75% | Success after hints |

---

## 11. Conclusion

This research establishes a comprehensive framework for an AI-powered question generation system for physics education. The key innovations include:

1. **Multi-dimensional difficulty model** considering calculation complexity, abstraction, and context
2. **Graduated hint system** with 5 levels of progressive disclosure
3. **Socratic questioning integration** for deep conceptual learning
4. **Bloom's taxonomy alignment** for systematic skill development
5. **NCERT curriculum fidelity** ensuring relevance to Indian education standards

The system design prioritizes:
- **Pedagogical soundness** over generation speed
- **Graduated scaffolding** over immediate answers
- **Adaptive difficulty** over fixed question sets
- **Physics correctness** through validation layers

**Next Steps**
1. Implement template-based generators for each question type
2. Build hint generation pipeline with personalization
3. Create student model for adaptive selection
4. Establish validation workflow with physics experts
5. Deploy A/B testing for continuous improvement

---

*Document Version: 1.0*
*Created: 2026-02-22*
*Purpose: Research foundation for NCERT Physics Tutor question generation system*
