import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navigation from './components/Navigation'
import Dashboard from './pages/Dashboard'
import ChapterViewer from './pages/ChapterViewer'
import LearningMode from './pages/LearningMode'
import ReviewMode from './pages/ReviewMode'
import TutoringSession from './pages/TutoringSession'
import ProgressAnalytics from './pages/ProgressAnalytics'
import { BookOpen, Brain, Target, TrendingUp, Zap } from 'lucide-react'

const subjects = [
  { id: 'physics', name: 'Physics', color: 'from-blue-500 to-cyan-500', icon: Zap, chapters: 15 },
  { id: 'chemistry', name: 'Chemistry', color: 'from-green-500 to-emerald-500', icon: BookOpen, chapters: 14 },
  { id: 'biology', name: 'Biology', color: 'from-purple-500 to-pink-500', icon: Brain, chapters: 16 },
  { id: 'math', name: 'Mathematics', color: 'from-orange-500 to-red-500', icon: Target, chapters: 13 },
]

function App() {
  const [currentSubject, setCurrentSubject] = useState('physics')
  const [currentChapter, setCurrentChapter] = useState(null)
  const [progress, setProgress] = useState({
    physics: { completed: 3, total: 15, mastery: 65 },
    chemistry: { completed: 2, total: 14, mastery: 45 },
    biology: { completed: 4, total: 16, mastery: 70 },
    math: { completed: 5, total: 13, mastery: 80 },
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <Navigation subjects={subjects} currentSubject={currentSubject} setCurrentSubject={setCurrentSubject} />
      
      <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Routes>
          <Route 
            path="/" 
            element={<Dashboard 
              subjects={subjects} 
              currentSubject={currentSubject} 
              progress={progress}
              setCurrentChapter={setCurrentChapter}
            />} 
          />
          <Route 
            path="/chapter/:chapterId" 
            element={<ChapterViewer 
              currentSubject={currentSubject}
              currentChapter={currentChapter}
              setCurrentChapter={setCurrentChapter}
            />} 
          />
          <Route 
            path="/learn/:chapterId" 
            element={<LearningMode 
              currentSubject={currentSubject}
              currentChapter={currentChapter}
            />} 
          />
          <Route 
            path="/review/:chapterId" 
            element={<ReviewMode 
              currentSubject={currentSubject}
              currentChapter={currentChapter}
            />} 
          />
          <Route 
            path="/tutor/:chapterId" 
            element={<TutoringSession 
              currentSubject={currentSubject}
              currentChapter={currentChapter}
            />} 
          />
          <Route 
            path="/progress" 
            element={<ProgressAnalytics 
              subjects={subjects}
              progress={progress}
            />} 
          />
        </Routes>
      </div>
    </div>
  )
}

export default App