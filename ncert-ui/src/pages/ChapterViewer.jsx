import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  ChevronLeft, 
  ChevronRight,
  BookOpen,
  Play,
  RotateCcw,
  Target,
  Clock,
  CheckCircle2,
  AlertCircle,
  Maximize2
} from 'lucide-react'

const chapterContent = {
  8: {
    title: 'Electromagnetic Waves',
    subject: 'Physics',
    sections: [
      {
        id: 1,
        title: 'Introduction',
        type: 'concept',
        content: `Maxwell showed that for logical consistency, a changing electric field must also produce a magnetic field. This effect is of great importance because it explains the existence of radio waves, gamma rays and visible light, as well as all other forms of electromagnetic waves.`,
        mastered: true,
      },
      {
        id: 2,
        title: 'Displacement Current',
        type: 'concept',
        content: `An electrical current produces a magnetic field around it. Maxwell showed that for logical consistency, a changing electric field must also produce a magnetic field. This leads to the concept of displacement current.`,
        mastered: false,
      },
      {
        id: 3,
        title: 'Electromagnetic Waves',
        type: 'concept',
        content: `Electromagnetic waves consist of time-varying electric and magnetic fields that are perpendicular to each other and to the direction of propagation. They are self-sustaining oscillations of electric and magnetic fields.`,
        mastered: false,
      },
      {
        id: 4,
        title: 'Example: Calculating Wave Speed',
        type: 'example',
        content: `Problem: An electromagnetic wave has a frequency of 6 × 10^14 Hz. Calculate its wavelength in vacuum.\n\nSolution: Using c = fλ\nλ = c/f = (3 × 10^8)/(6 × 10^14) = 5 × 10^-7 m = 500 nm`,
        mastered: false,
      },
      {
        id: 5,
        title: 'The Electromagnetic Spectrum',
        type: 'concept',
        content: `The electromagnetic spectrum includes radio waves, microwaves, infrared, visible light, ultraviolet, X-rays, and gamma rays. Each type differs in wavelength, frequency, and energy.`,
        mastered: false,
      },
    ],
    concepts: [
      'Displacement Current',
      'Maxwell\'s Equations',
      'EM Wave Propagation',
      'Wave Speed (c)',
      'EM Spectrum',
      'Frequency & Wavelength',
    ],
    estimatedTime: '40 min',
    difficulty: 'Medium',
    progress: 20,
  }
}

export default function ChapterViewer({ currentSubject, currentChapter, setCurrentChapter }) {
  const [activeSection, setActiveSection] = useState(0)
  const [showFullContent, setShowFullContent] = useState(null)
  const chapter = chapterContent[8] || chapterContent[1]

  useEffect(() => {
    if (currentChapter) {
      setActiveSection(0)
    }
  }, [currentChapter])

  const currentSection = chapter.sections[activeSection]

  return (
    <div className="animate-fade-in">
      {/* Chapter Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 text-slate-400 text-sm mb-4">
          <Link to="/" className="hover:text-white transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="capitalize">{currentSubject}</span>
          <span>/</span>
          <span className="text-white">Chapter 8</span>
        </div>

        <div className="glass rounded-3xl p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-slate-400 text-sm">Chapter 8</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  chapter.difficulty === 'Easy' ? 'difficulty-easy' :
                  chapter.difficulty === 'Medium' ? 'difficulty-medium' : 'difficulty-hard'
                }`}>
                  {chapter.difficulty}
                </span>
              </div>
              
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                {chapter.title}
              </h1>
              
              <div className="flex items-center space-x-6 text-sm text-slate-400">
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{chapter.estimatedTime}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{chapter.sections.length} sections</span>
                </span>
                <span className="flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{chapter.progress}% complete</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/learn/8"
                className="btn-shine inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
              >
                <Play className="w-5 h-5" />
                <span>Learn Mode</span>
              </Link>
              
              <Link
                to="/review/8"
                className="inline-flex items-center space-x-2 bg-white/10 text-white border border-white/20 px-6 py-3 rounded-2xl font-semibold hover:bg-white/20 transition-all"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Review</span>
              </Link>
              
              <Link
                to="/tutor/8"
                className="inline-flex items-center space-x-2 bg-white/10 text-white border border-white/20 px-6 py-3 rounded-2xl font-semibold hover:bg-white/20 transition-all"
              >
                <Target className="w-5 h-5" />
                <span>Tutor</span>
              </Link>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-400">Chapter Progress</span>
              <span className="text-white font-semibold">{chapter.progress}%</span>
            </div>
            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${chapter.progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Sidebar - Section Navigation */}
        <div className="lg:col-span-3">
          <div className="glass rounded-2xl p-6 sticky top-24">
            <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              <span>Sections</span>
            </h3>
            
            <div className="space-y-2">
              {chapter.sections.map((section, idx) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(idx)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${
                    activeSection === idx
                      ? 'bg-blue-500/20 border border-blue-500/30'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`mt-0.5 ${
                      section.mastered ? 'text-green-400' : 
                      activeSection === idx ? 'text-blue-400' : 'text-slate-500'
                    }`}>
                      {section.mastered ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : activeSection === idx ? (
                        <div className="w-5 h-5 rounded-full border-2 border-blue-400" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-slate-600" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        activeSection === idx ? 'text-white' : 'text-slate-400'
                      }`}>
                        {section.title}
                      </p>
                      
                      <span className="text-xs text-slate-500 capitalize">
                        {section.type}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Key Concepts */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <h4 className="text-white font-semibold mb-3 text-sm">Key Concepts</h4>
              <div className="flex flex-wrap gap-2">
                {chapter.concepts.map((concept, idx) => (
                  <span 
                    key={idx}
                    className="concept-chip text-xs px-3 py-1.5 rounded-full text-blue-200"
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-9">
          <div className="glass rounded-2xl p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-slate-400 text-sm">Section {activeSection + 1} of {chapter.sections.length}</span>
                <h2 className="text-2xl font-bold text-white mt-1">{currentSection.title}</h2>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowFullContent(activeSection)}
                  className="p-2 rounded-xl bg-white/10 text-slate-300 hover:text-white hover:bg-white/20 transition-all"
                  title="View full content"
                >
                <Maximize2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                {currentSection.content}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
              <button
                onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                disabled={activeSection === 0}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Previous Section</span>
              </button>
              
              <div className="flex items-center space-x-2">
                {chapter.sections.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSection(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === activeSection 
                        ? 'w-6 bg-blue-500' 
                        : idx < activeSection 
                          ? 'bg-blue-500/50' 
                          : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
              
              <button
                onClick={() => setActiveSection(Math.min(chapter.sections.length - 1, activeSection + 1))}
                disabled={activeSection === chapter.sections.length - 1}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <span>Next Section</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Action Cards */}
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <Link
              to="/learn/8"
              className="question-card rounded-2xl p-6 card-hover group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-white font-semibold mb-1">Learn Mode</h3>
              <p className="text-slate-400 text-sm">Interactive learning with guided explanations</p>
            </Link>
            
            <Link
              to="/review/8"
              className="review-card rounded-2xl p-6 card-hover group"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <RotateCcw className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-white font-semibold mb-1">Quick Review</h3>
              <p className="text-slate-400 text-sm">Auto-generated quick questions</p>
            </Link>
            
            <Link
              to="/tutor/8"
              className="question-card rounded-2xl p-6 card-hover group"
            >
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
003e
                <Target className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-white font-semibold mb-1">Tutoring</h3>
              <p className="text-slate-400 text-sm">Get hints without direct answers</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}