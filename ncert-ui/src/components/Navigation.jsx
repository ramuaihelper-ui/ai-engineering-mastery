import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, 
  BookOpen, 
  PlayCircle, 
  HelpCircle, 
  BarChart3,
  Menu,
  X,
  Sparkles,
  GraduationCap
} from 'lucide-react'

const navItems = [
  { name: 'Dashboard', icon: Home, path: '/' },
  { name: 'Chapters', icon: BookOpen, path: '/chapter/1' },
  { name: 'Learn', icon: PlayCircle, path: '/learn/1' },
  { name: 'Review', icon: HelpCircle, path: '/review/1' },
  { name: 'Tutor', icon: GraduationCap, path: '/tutor/1' },
  { name: 'Progress', icon: BarChart3, path: '/progress' },
]

export default function Navigation({ subjects, currentSubject, setCurrentSubject }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false)
  const location = useLocation()

  const currentNav = navItems.find(item => item.path === location.pathname) || navItems[0]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 p-2.5 rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
            <span className="text-xl font-bold gradient-text">NCERT AI Tutor</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                  location.pathname === item.path
                    ? 'bg-white/10 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>

          {/* Subject Selector */}
          <div className="hidden md:block relative">
            <button
              onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
            >
              <span className="capitalize text-sm font-medium">{currentSubject}</span>
              <svg 
                className={`w-4 h-4 transition-transform ${subjectDropdownOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {subjectDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-800 border border-white/10 shadow-2xl overflow-hidden animate-fade-in">
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => {
                      setCurrentSubject(subject.id)
                      setSubjectDropdownOpen(false)
                    }}
                    className={`w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-white/10 transition-colors ${
                      currentSubject === subject.id ? 'bg-white/10' : ''
                    }`}
                  >
                    <subject.icon className="w-5 h-5" />
                    <span>{subject.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10 animate-slide-up">
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl flex items-center space-x-3 transition-colors ${
                    location.pathname === item.path
                      ? 'bg-white/10 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="px-4 text-sm text-slate-400 mb-2">Select Subject:</p>
              <div className="space-y-1">
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => {
                      setCurrentSubject(subject.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full px-4 py-3 rounded-xl flex items-center space-x-3 transition-colors ${
                      currentSubject === subject.id
                        ? 'bg-white/10 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <subject.icon className="w-5 h-5" />
                    <span>{subject.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}