import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  BookOpen, 
  Trophy, 
  Target, 
  Clock, 
  Zap, 
  ChevronRight,
  Play,
  RotateCcw,
  CheckCircle2,
  Circle,
  Flame
} from 'lucide-react'

const recentActivity = [
  { action: 'Completed Chapter 8', subject: 'Physics', time: '2 hours ago', type: 'completion' },
  { action: 'Reviewed 15 questions', subject: 'Mathematics', time: '5 hours ago', type: 'review' },
  { action: 'Started tutoring session', subject: 'Chemistry', time: '1 day ago', type: 'tutor' },
  { action: 'Mastered Newton\'s Laws', subject: 'Physics', time: '2 days ago', type: 'mastery' },
]

const chapters = [
  { id: 1, title: 'Electric Charges and Fields', duration: '45 min', difficulty: 'medium', mastered: 85 },
  { id: 2, title: 'Electrostatic Potential', duration: '52 min', difficulty: 'hard', mastered: 60 },
  { id: 3, title: 'Current Electricity', duration: '38 min', difficulty: 'easy', mastered: 92 },
  { id: 4, title: 'Moving Charges and Magnetism', duration: '48 min', difficulty: 'medium', mastered: 45 },
  { id: 5, title: 'Magnetism and Matter', duration: '35 min', difficulty: 'easy', mastered: 78 },
  { id: 6, title: 'Electromagnetic Induction', duration: '55 min', difficulty: 'hard', mastered: 30 },
  { id: 7, title: 'Alternating Current', duration: '42 min', difficulty: 'medium', mastered: 55 },
  { id: 8, title: 'Electromagnetic Waves', duration: '40 min', difficulty: 'medium', mastered: 0, status: 'new' },
]

export default function Dashboard({ subjects, currentSubject, progress, setCurrentChapter }) {
  const currentProgress = progress[currentSubject] || { completed: 0, total: 0, mastery: 0 }
  const subjectInfo = subjects.find(s => s.id === currentSubject)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 p-8 lg:p-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2"></div>
        
        <div className="relative">
          <p className="text-blue-100 text-sm font-medium mb-2">Welcome back! 👋</p>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to master {subjectInfo?.name}?
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl mb-6">
            You've completed {currentProgress.completed} out of {currentProgress.total} chapters. 
            Keep up the momentum!
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Link 
              to={`/chapter/8`}
              onClick={() => setCurrentChapter({ id: 8, title: 'Electromagnetic Waves' })}
              className="btn-shine inline-flex items-center space-x-2 bg-white text-blue-700 px-6 py-3 rounded-2xl font-semibold hover:bg-blue-50 transition-all shadow-lg shadow-blue-900/20"
            >
              <Play className="w-5 h-5" />
              <span>Continue Learning</span>
            </Link>
            
            <Link 
              to="/review/8"
              className="inline-flex items-center space-x-2 bg-white/10 text-white border border-white/20 px-6 py-3 rounded-2xl font-semibold hover:bg-white/20 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Quick Review</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Chapters Completed', value: `${currentProgress.completed}/${currentProgress.total}`, icon: BookOpen, color: 'blue' },
          { label: 'Overall Mastery', value: `${currentProgress.mastery}%`, icon: Trophy, color: 'yellow' },
          { label: 'Study Streak', value: '12 Days', icon: Flame, color: 'orange' },
          { label: 'Time Spent', value: '48h 32m', icon: Clock, color: 'purple' },
        ].map((stat, idx) => (
          <div 
            key={stat.label}
            className="glass rounded-2xl p-6 card-hover"
          >
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-${stat.color}-500/20 mb-4`}>
              <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
            </div>
            <p className="text-slate-400 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Chapters List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <BookOpen className="w-6 h-6 text-blue-400" />
              <span>Your Chapters</span>
            </h2>
            <button className="text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors flex items-center space-x-1">
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {chapters.map((chapter) => (
              <div 
                key={chapter.id}
                className="question-card rounded-2xl p-5 card-hover group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        chapter.mastered === 100 
                          ? 'bg-green-500/20' 
                          : chapter.mastered > 0 
                            ? 'bg-blue-500/20' 
                            : 'bg-slate-700/50'
                      }`}>
                        {chapter.mastered === 100 ? (
                          <CheckCircle2 className="w-6 h-6 text-green-400" />
                        ) : chapter.mastered > 0 ? (
                          <div className="relative w-8 h-8">
                            <svg className="w-8 h-8 transform -rotate-90">
                              <circle
                                cx="16"
                                cy="16"
                                r="14"
                                stroke="currentColor"
                                strokeWidth="3"
                                fill="none"
                                className="text-slate-700"
                              />
                              <circle
                                cx="16"
                                cy="16"
                                r="14"
                                stroke="currentColor"
                                strokeWidth="3"
                                fill="none"
                                className="text-blue-400"
                                strokeDasharray={`${chapter.mastered} ${100 - chapter.mastered}`}
                                strokeDashoffset="25"
                              />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-blue-400">
                              {chapter.mastered}%
                            </span>
                          </div>
                        ) : (
                          <Circle className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      
                      <div className="absolute -top-1 -right-1">
                        {chapter.status === 'new' && (
                          <span className="bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full">NEW</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <Link 
                        to={`/chapter/${chapter.id}`}
                        onClick={() => setCurrentChapter(chapter)}
                        className="font-semibold text-white group-hover:text-blue-300 transition-colors"
                      >
                        {chapter.id}. {chapter.title}
                      </Link>
                      
                      <div className="flex items-center space-x-3 mt-1.5">
                        <span className="text-slate-400 text-sm flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{chapter.duration}</span>
                        </span>
                        
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          chapter.difficulty === 'easy' ? 'difficulty-easy' :
                          chapter.difficulty === 'medium' ? 'difficulty-medium' : 'difficulty-hard'
                        }`}>
                          {chapter.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/learn/${chapter.id}`}
                      className="p-2 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 hover:text-blue-300 transition-all"
                      title="Learn"
                    >
                      <Play className="w-5 h-5" />
                    </Link>
                    
                    <Link
                      to={`/review/${chapter.id}`}
                      className="p-2 rounded-xl bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-all"
                      title="Review"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </Link>
                    
                    <Link
                      to={`/tutor/${chapter.id}`}
                      className="p-2 rounded-xl bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-all"
                      title="Tutor"
                    >
                      <Target className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span>Recent Activity</span>
            </h3>
            
            <div className="space-y-4">
              {recentActivity.map((activity, idx) => (
                <div key={idx} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    activity.type === 'completion' ? 'bg-green-400' :
                    activity.type === 'review' ? 'bg-blue-400' :
                    activity.type === 'tutor' ? 'bg-purple-400' : 'bg-yellow-400'
                  }`} />
                  <div>
                    <p className="text-sm text-white font-medium">{activity.action}</p>
                    <p className="text-xs text-slate-400">{activity.subject} • {activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Study Tip */}
          <div className="glass rounded-2xl p-6 border border-yellow-500/20">
            <div className="flex items-start space-x-3">
              <div className="bg-yellow-500/20 p-2 rounded-xl">
                <Zap className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h4 className="font-semibold text-white mb-1">Study Tip 💡</h4>
                <p className="text-sm text-slate-300">
                  Review Chapter 8 with the new auto-generated questions. 
                  Students who review immediately after learning retain 85% more!
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
            
            <div className="space-y-2">
              {[
                { label: 'Start Practice Quiz', path: '/review/8', color: 'bg-blue-500/20 text-blue-400' },
                { label: 'Browse All Chapters', path: '/chapter/1', color: 'bg-slate-700/50 text-slate-300' },
                { label: 'View Progress Report', path: '/progress', color: 'bg-slate-700/50 text-slate-300' },
              ].map((action) => (
                <Link
                  key={action.label}
                  to={action.path}
                  className={`block p-3 rounded-xl ${action.color} hover:opacity-80 transition-opacity text-sm font-medium`}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}