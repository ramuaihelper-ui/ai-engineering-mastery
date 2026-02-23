import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Play,
  Pause,
  Volume2,
  RotateCcw,
  Target,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Brain,
  Lightbulb
} from 'lucide-react'

const learningContent = [
  {
    id: 1,
    title: 'Introduction to EM Waves',
    type: 'video',
    duration: '3:45',
    content: 'Understanding how changing electric fields create magnetic fields and vice versa.',
    visualContent: true,
    completed: true,
  },
  {
    id: 2,
    title: 'Displacement Current Concept',
    type: 'interactive',
    duration: '5:20',
    content: 'Explore how Maxwell introduced displacement current to complete Ampere\'s law.',
    visualContent: true,
    completed: false,
  },
  {
    id: 3,
    title: 'Wave Propagation Animation',
    type: 'animation',
    duration: '2:30',
    content: 'Visualize how electric and magnetic fields oscillate perpendicular to each other.',
    visualContent: true,
    completed: false,
  },
  {
    id: 4,
    title: 'Practice Problem',
    type: 'exercise',
    duration: '4:00',
    content: 'Calculate the wavelength of an EM wave given frequency.',
    visualContent: false,
    completed: false,
  },
]

export default function LearningMode({ currentSubject, currentChapter }) {
  const [currentLesson, setCurrentLesson] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(15)
  const [showNotes, setShowNotes] = useState(false)
  const [notes, setNotes] = useState('')

  const lesson = learningContent[currentLesson]

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying && progress < 100) {
        setProgress(p => Math.min(p + 0.5, 100))
      }
    }, 100)
    return () => clearInterval(interval)
  }, [isPlaying, progress])

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2 text-slate-400 text-sm mb-2">
              <Link to="/" className="hover:text-white transition-colors">Dashboard</Link>
              <span>/</span>
              <Link to="/chapter/8" className="hover:text-white transition-colors">Chapter 8</Link>
              <span>/</span>
              <span className="text-white">Learn Mode</span>
            </div>
            <h1 className="text-3xl font-bold text-white flex items-center space-x-3">
              <BookOpen className="w-8 h-8 text-blue-400" />
              <span>Learning Mode</span>
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="glass rounded-2xl px-4 py-2">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-300">{lesson.duration}</span>
              </div>
            </div>
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                showNotes ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-white'
              }`}
            >
              Notes
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Bar */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-400">Lesson {currentLesson + 1} of {learningContent.length}</span>
              <span className="text-white font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Content Card */}
          <div className="glass rounded-3xl overflow-hidden">
            {/* Content Display */}
            <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative">
              {lesson.visualContent ? (
                <div className="text-center">
                  <div className="w-24 h-24 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                    {lesson.type === 'video' && <Play className="w-10 h-10 text-blue-400" />}
                    {lesson.type === 'animation' && <Sparkles className="w-10 h-10 text-purple-400" />}
                    {lesson.type === 'interactive' && <Brain className="w-10 h-10 text-green-400" />}
                  </div>
                  <p className="text-slate-300">Interactive {lesson.type}</p>
                  <p className="text-sm text-slate-500 mt-2">Click play to begin</p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-24 h-24 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                    <Target className="w-10 h-10 text-yellow-400" />
                  </div>
                  <p className="text-slate-300">Practice Exercise</p>
                </div>
              )}

              {/* Play Overlay */}
              {isPlaying && (
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs animate-pulse">
                    Playing...
                  </span>
                </div>
              )}
            </div>

            {/* Content Info */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    lesson.type === 'video' ? 'bg-blue-500/20 text-blue-400' :
                    lesson.type === 'animation' ? 'bg-purple-500/20 text-purple-400' :
                    lesson.type === 'interactive' ? 'bg-green-500/20 text-green-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1)}
                  </span>
                  {lesson.completed && (
                    <span className="flex items-center space-x-1 text-green-400 text-xs">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>
                <span className="text-slate-400 text-sm">{lesson.duration}</span>
              </div>

              <h2 className="text-xl font-bold text-white mb-3">{lesson.title}</h2>
              <p className="text-slate-300 leading-relaxed">{lesson.content}</p>

              {/* Take Notes Section */}
              {showNotes && (
                <div className="mt-6 p-4 rounded-xl bg-slate-800/50 border border-white/10">
                  <div className="flex items-center space-x-2 text-slate-400 mb-2">
                    <Lightbulb className="w-4 h-4" />
                    <span className="text-sm font-medium">Your Notes</span>
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Take notes here..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                    rows={4}
                  />
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="px-6 pb-6">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="btn-shine inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg transition-all"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  <span>{isPlaying ? 'Pause' : 'Start Learning'}</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all">
                    <Volume2 className="w-5 h-5" />
                  </button>
                  <button className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all">
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Lesson Navigation */}
        <div className="space-y-6">
          <div className="glass rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              <span>Lesson Plan</span>
            </h3>

            <div className="space-y-3">
              {learningContent.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentLesson(idx)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    currentLesson === idx
                      ? 'bg-blue-500/20 border border-blue-500/30'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`mt-0.5 ${item.completed ? 'text-green-400' : currentLesson === idx ? 'text-blue-400' : 'text-slate-500'}`}>
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : currentLesson === idx ? (
                        <div className="w-5 h-5 rounded-full border-2 border-blue-400" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-slate-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${currentLesson === idx ? 'text-white' : 'text-slate-400'}`}>
                        {item.title}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-slate-500 capitalize">{item.type}</span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500">{item.duration}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link
                to="/review/8"
                className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>Quick Review</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tutor/8"
                className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-slate-300 hover:text-white flex items-center justify-between"
              >
                <span>Practice with Tutor</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
