import React, { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  MessageSquare,
  Brain,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Send,
  RotateCcw,
  Target,
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  Sparkles,
  Zap
} from 'lucide-react'

const mockTutoringSession = {
  sessionId: 'tutor-123',
  question: {
    text: 'A capacitor connected to a 5V battery is disconnected and then connected to another identical uncharged capacitor. What happens to the energy stored?',
    type: 'conceptual',
    difficulty: 'hard',
    concept: 'Energy Conservation in Capacitors',
    context: 'This question tests understanding of charge conservation and energy redistribution in capacitor systems.'
  },
  attempts: [],
  currentHintLevel: 0,
  status: 'active'
}

const hintLevels = [
  {
    level: 1,
    title: 'Initial Direction',
    message: 'Think about what happens to charge when capacitors are connected. Does charge increase, decrease, or redistribute?',
    style: 'bg-blue-500/10 border-l-4 border-blue-500'
  },
  {
    level: 2,
    title: 'Key Principle',
    message: 'Charge is conserved - the total charge remains constant. But what about the voltage across each capacitor after connection?',
    style: 'bg-purple-500/10 border-l-4 border-purple-500'
  },
  {
    level: 3,
    title: 'Detailed Guidance',
    message: 'Use Q = CV. Initial: Q = C × 5V. After connection: capacitors share charge equally. V_final = (C × 5V) / (2C) = 2.5V. Energy U = ½CV². Calculate U_initial and U_final.',
    style: 'bg-orange-500/10 border-l-4 border-orange-500'
  }
]

export default function TutoringSession({ currentSubject, currentChapter }) {
  const [session, setSession] = useState(mockTutoringSession)
  const [showHint, setShowHint] = useState(false)
  const [currentHintIndex, setCurrentHintIndex] = useState(-1)
  const [studentAnswer, setStudentAnswer] = useState('')
  const [attempts, setAttempts] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [attempts, feedback])

  const handleSubmitAttempt = () => {
    if (!studentAnswer.trim()) return

    const newAttempt = {
      id: attempts.length + 1,
      answer: studentAnswer,
      timestamp: new Date(),
      correct: studentAnswer.toLowerCase().includes('loss') || studentAnswer.toLowerCase().includes('half')
    }

    setAttempts([...attempts, newAttempt])
    setStudentAnswer('')
    setIsTyping(true)

    // Simulate tutor response
    setTimeout(() => {
      setIsTyping(false)
      
      if (newAttempt.correct) {
        setFeedback({
          type: 'success',
          message: 'Excellent! You correctly identified that energy is lost. This loss appears as heat in the connecting wires.',
          explanation: 'When capacitors are connected, charge redistributes but some energy is lost to electromagnetic radiation and heating of conductors. Mathematically: U_initial = ½C(5)² = 12.5C, while U_final = ½(2C)(2.5)² = 6.25C. The "missing" energy = 6.25C.'
        })
      } else {
        setFeedback({
          type: 'hint',
          message: 'Not quite. Let me give you a hint...',
          hintLevel: currentHintIndex + 1
        })
        if (currentHintIndex < hintLevels.length - 1) {
          setCurrentHintIndex(currentHintIndex + 1)
        }
      }
    }, 1500)
  }

  const getMasteryColor = (percentage) => {
    if (percentage >= 80) return 'text-green-400'
    if (percentage >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-6rem)] animate-fade-in">
      <div className="grid lg:grid-cols-3 gap-6 h-full">
        {/* Main Chat Area */}
        <div className="lg:col-span-2 flex flex-col glass rounded-3xl overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 text-slate-400 text-sm mb-2">
                  <Link to="/" className="hover:text-white transition-colors">Dashboard</Link>
                  <span>/</span>
                  <Link to="/chapter/8" className="hover:text-white transition-colors">Chapter 8</Link>
                  <span>/</span>
                  <span className="text-white">Tutoring</span>
                </div>
                <h1 className="text-xl font-bold text-white flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <span>Socratic Tutoring Session</span>
                </h1>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${session.status === 'active' ? 'bg-green-400 animate-pulse' : 'bg-slate-400'}`} />
                  <span className="text-sm text-slate-400">Session Active</span>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="p-2 rounded-xl bg-white/10 text-slate-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="p-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border-b border-white/10">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="concept-chip text-xs px-3 py-1 rounded-full text-blue-200 flex items-center space-x-1">
                  <Target className="w-3 h-3" />
                  <span>{session.question.concept}</span>
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full difficulty-${session.question.difficulty}`}>
                  {session.question.difficulty}
                </span>
              </div>
              <span className="text-xs text-slate-400">Attempt {attempts.length + 1}</span>
            </div>
            <p className="text-white text-lg leading-relaxed">{session.question.text}</p>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {/* Attempts History */}
            {attempts.map((attempt, idx) => (
              <div key={attempt.id} className="space-y-3">
                {/* Student Answer */}
                <div className="flex justify-end">
                  <div className="bg-blue-500/20 border border-blue-500/30 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%]">
                    <p className="text-white text-sm">{attempt.answer}</p>
                    <span className="text-xs text-blue-300 mt-1 block">
                      {attempt.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Tutor Feedback */}
                {idx === attempts.length - 1 && feedback && (
                  <div className="flex justify-start">
                    <div className={`rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%] ${
                      feedback.type === 'success' 
                        ? 'bg-green-500/20 border border-green-500/30' 
                        : 'bg-purple-500/20 border border-purple-500/30'
                    }`}>
                      <div className="flex items-start space-x-2">
                        {feedback.type === 'success' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <Lightbulb className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className={`text-sm ${feedback.type === 'success' ? 'text-green-200' : 'text-purple-200'}`}>
                            {feedback.message}
                          </p>
                          {feedback.explanation && (
                            <div className="mt-2 text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-2">
                              {feedback.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-700/50 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">Tutor is thinking</span>
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-white/10 bg-white/5">
            {feedback?.type !== 'success' && (
              <>
                {/* Hint Toggle */}
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="flex items-center space-x-2 text-sm text-slate-400 hover:text-yellow-400 transition-colors"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{showHint ? 'Hide Hints' : 'Show Hints'}</span>
                  </button>
                  <span className="text-xs text-slate-500">
                    Hint Level: {currentHintIndex + 1}/3
                  </span>
                </div>

                {/* Hints Display */}
                {showHint && currentHintIndex >= 0 && (
                  <div className="mb-4 space-y-3">
                    {hintLevels.slice(0, currentHintIndex + 1).map((hint, idx) => (
                      <div key={idx} className={`p-3 rounded-xl ${hint.style}`}>
                        <div className="flex items-start space-x-2">
                          <span className="text-xs font-bold text-white/60 bg-white/10 px-2 py-0.5 rounded">
                            L{hint.level}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-white/80 mb-1">{hint.title}</p>
                            <p className="text-sm text-slate-300">{hint.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Input Box */}
                <div className="flex space-x-3">
                  <div className="flex-1 relative">
                    <textarea
                      value={studentAnswer}
                      onChange={(e) => setStudentAnswer(e.target.value)}
                      placeholder="Type your answer or thoughts..."
                      className="w-full bg-slate-800 border border-white/10 rounded-2xl px-4 py-3 pr-12 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                      rows={2}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSubmitAttempt()
                        }
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSubmitAttempt}
                    disabled={!studentAnswer.trim()}
                    className="bg-purple-500 text-white p-3 rounded-2xl hover:bg-purple-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">Press Enter to submit, Shift+Enter for new line</p>
              </>
            )}

            {feedback?.type === 'success' && (
              <div className="text-center py-4">
                <p className="text-green-400 font-semibold mb-2">✓ Concept Mastered!</p>
                <div className="flex justify-center space-x-4">
                  <Link
                    to="/review/8"
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    Continue to Review →
                  </Link>
                  <Link
                    to="/chapter/8"
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    Back to Chapter →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          {/* Session Stats */}
          <div className="glass rounded-3xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <span>Session Progress</span>
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Attempts</span>
                  <span className="text-white font-semibold">{attempts.length}</span>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(attempts.length * 25, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 text-sm">Hint Level</span>
                <span className={`font-semibold ${getMasteryColor((currentHintIndex + 1) / 3 * 100)}`}>
                  {currentHintIndex + 1}/3
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <span className="text-slate-400 text-sm">Time Elapsed</span>
                <span className="text-white font-semibold flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>12:34</span>
                </span>
              </div>

              {attempts.length > 0 && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 text-sm font-medium">Persistence Bonus!</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">+10 XP for multiple learning attempts</p>
                </div>
              )}
            </div>
          </div>

          {/* Learning Tips */}
          <div className="glass rounded-3xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span>Learning Tips</span>
            </h3>

            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 text-blue-400 font-bold text-xs">1</div>
                <p>Don't worry about getting it wrong - wrong attempts teach more than passive reading</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 text-purple-400 font-bold text-xs">2</div>
                <p>The hints will guide you step-by-step, never giving away the full answer</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 text-green-400 font-bold text-xs">3</div>
                <p>Try to explain your reasoning - the tutor analyzes your thinking process</p>
              </div>
            </div>
          </div>

          {/* Related Chapters */}
          <div className="glass rounded-3xl p-6">
            <h3 className="text-white font-semibold mb-4">Related Topics</h3>
            <div className="space-y-2">
              <Link 
                to="/learn/4" 
                className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-slate-300 hover:text-white"
              >
                <span className="text-slate-500 text-xs block">Chapter 4</span>
                Moving Charges & Magnetism
              </Link>
              <Link 
                to="/learn/6" 
                className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-slate-300 hover:text-white"
              >
                <span className="text-slate-500 text-xs block">Chapter 6</span>
                Electromagnetic Induction
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
