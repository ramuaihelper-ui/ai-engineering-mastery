import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  TrendingUp,
  Target,
  Clock,
  BookOpen,
  Brain,
  Zap,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Circle,
  ChevronsUp
} from 'lucide-react'

const weeklyProgress = [
  { day: 'Mon', hours: 2.5, lessons: 3 },
  { day: 'Tue', hours: 1.8, lessons: 2 },
  { day: 'Wed', hours: 3.2, lessons: 4 },
  { day: 'Thu', hours: 2.0, lessons: 2 },
  { day: 'Fri', hours: 4.5, lessons: 5 },
  { day: 'Sat', hours: 5.0, lessons: 6 },
  { day: 'Sun', hours: 3.5, lessons: 4 },
]

const subjectPerformance = [
  { subject: 'Physics', score: 85, trend: '+12%', color: 'blue' },
  { subject: 'Chemistry', score: 72, trend: '+8%', color: 'green' },
  { subject: 'Biology', score: 88, trend: '+15%', color: 'purple' },
  { subject: 'Math', score: 91, trend: '+5%', color: 'orange' },
]

const achievements = [
  { id: 1, title: 'Week Streak', description: 'Study 7 days in a row', earned: true, icon: Zap, color: 'yellow' },
  { id: 2, title: 'Chapter Master', description: 'Master 5 chapters', earned: true, icon: BookOpen, color: 'blue' },
  { id: 3, title: 'Quick Learner', description: 'Complete lesson in under 5 min', earned: true, icon: Clock, color: 'green' },
  { id: 4, title: 'Hint Minimalist', description: 'Solve 10 problems without hints', earned: false, icon: Brain, color: 'purple' },
  { id: 5, title: 'Tutoring Pro', description: 'Complete 20 tutor sessions', earned: false, icon: Trophy, color: 'yellow' },
]

const recentMilestones = [
  { title: 'Mastered Electromagnetic Waves', date: 'Today', type: 'mastery', score: '92%' },
  { title: 'Completed 50th Lesson', date: 'Yesterday', type: 'milestone', score: '50' },
  { title: '10-day Study Streak', date: '2 days ago', type: 'streak', score: '10' },
]

export default function ProgressAnalytics({ subjects, progress }) {
  const [selectedSubject, setSelectedSubject] = useState('all')
  const [timeRange, setTimeRange] = useState('week')

  const totalHours = weeklyProgress.reduce((acc, day) => acc + day.hours, 0)
  const totalLessons = weeklyProgress.reduce((acc, day) => acc + day.lessons, 0)
  const avgScore = subjectPerformance.reduce((acc, s) => acc + s.score, 0) / subjectPerformance.length

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center space-x-3">
            <BarChart3 className="w-8 h-8 text-blue-400" />
            <span>Progress & Analytics</span>
          </h1>
          <p className="text-slate-400 mt-2">Track your learning journey and celebrate your growth</p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Subjects</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500"
          >
            <option value="week">Past Week</option>
            <option value="month">Past Month</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Study Hours', value: `${totalHours}h`, change: '+23%', icon: Clock, color: 'blue' },
          { label: 'Lessons Completed', value: totalLessons.toString(), change: '+18%', icon: BookOpen, color: 'green' },
          { label: 'Avg Score', value: `${Math.round(avgScore)}%`, change: '+12%', icon: Target, color: 'purple' },
          { label: 'Current Streak', value: '12 days', change: '+4', icon: Zap, color: 'orange' },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-2xl p-6 card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-${stat.color}-500/20 flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
              </div>
              <span className="text-green-400 text-sm font-medium flex items-center space-x-1">
                <ChevronsUp className="w-4 h-4" />
                <span>{stat.change}</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm">{stat.label}</p>
            <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Activity */}
        <div className="lg:col-span-2 glass rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-semibold flex items-center space-x-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <span>Weekly Activity</span>
            </h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-slate-400">Hours</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                <span className="text-slate-400">Lessons</span>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between h-64 space-x-2">
            {weeklyProgress.map((day) => (
              <div key={day.day} className="flex-1 flex flex-col items-center">
                <div className="w-full flex flex-col items-center space-y-1">
                  {/* Hours bar */}
                  <div
                    className="w-full max-w-12 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all"
                    style={{ height: `${(day.hours / 5) * 140}px` }}
                  />
                  {/* Lessons bar */}
                  <div
                    className="w-full max-w-8 bg-gradient-to-t from-purple-500 to-purple-400 rounded-t-lg transition-all"
                    style={{ height: `${(day.lessons / 6) * 80}px` }}
                  />
                </div>
                <span className="text-xs text-slate-400 mt-2">{day.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Performance */}
        <div className="glass rounded-3xl p-6">
          <h3 className="text-white font-semibold mb-6 flex items-center space-x-2">
            <PieChart className="w-5 h-5 text-purple-400" />
            <span>Subject Performance</span>
          </h3>

          <div className="space-y-4">
            {subjectPerformance.map((subject) => (
              <div key={subject.subject}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-300 text-sm">{subject.subject}</span>
                  <div className="flex items-center space-x-2">
                    <span className={`text-${subject.color}-400 font-semibold`}>{subject.score}%</span>
                    <span className="text-green-400 text-xs">{subject.trend}</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-${subject.color}-500 transition-all`}
                    style={{ width: `${subject.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Overall Average</span>
              <span className="text-white font-bold">{Math.round(avgScore)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements & Milestones */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Achievements */}
        <div className="glass rounded-3xl p-6">
          <h3 className="text-white font-semibold mb-6 flex items-center space-x-2">
            <Award className="w-5 h-5 text-yellow-400" />
            <span>Achievements</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-4 rounded-2xl border transition-all ${
                  achievement.earned
                    ? `bg-${achievement.color}-500/10 border-${achievement.color}-500/30`
                    : 'bg-white/5 border-white/10 opacity-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                  achievement.earned ? `bg-${achievement.color}-500/20` : 'bg-slate-700'
                }`}>
                  <achievement.icon className={`w-5 h-5 ${
                    achievement.earned ? `text-${achievement.color}-400` : 'text-slate-500'
                  }`} />
                </div>
                <p className={`font-semibold text-sm mb-1 ${achievement.earned ? 'text-white' : 'text-slate-400'}`}>
                  {achievement.title}
                </p>
                {achievement.earned && (
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Milestones */}
        <div className="glass rounded-3xl p-6">
          <h3 className="text-white font-semibold mb-6 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            <span>Recent Milestones</span>
          </h3>

          <div className="space-y-4">
            {recentMilestones.map((milestone, idx) => (
              <div key={idx} className="flex items-start space-x-4 p-4 rounded-xl bg-white/5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  milestone.type === 'mastery' ? 'bg-green-500/20' :
                  milestone.type === 'streak' ? 'bg-orange-500/20' : 'bg-blue-500/20'
                }`}>
                  {milestone.type === 'mastery' && <Trophy className="w-5 h-5 text-green-400" />}
                  {milestone.type === 'streak' && <Zap className="w-5 h-5 text-orange-400" />}
                  {milestone.type === 'milestone' && <Award className="w-5 h-5 text-blue-400" />}
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">{milestone.title}</p>
                  <p className="text-slate-400 text-sm">{milestone.date}</p>
                </div>
                <span className={`font-bold ${
                  milestone.type === 'score' ? 'text-green-400' : 'text-blue-400'
                }`}>
                  {milestone.score}
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/chapter/8"
            className="mt-4 w-full py-3 rounded-xl bg-blue-500/20 text-blue-400 font-medium text-center block hover:bg-blue-500/30 transition-colors"
          >
            Continue Learning →
          </Link>
        </div>
      </div>

      {/* Study Tips */}
      <div className="glass rounded-3xl p-6 border border-yellow-500/20">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
            <Brain className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h4 className="text-white font-semibold mb-2">Smart Study Recommendation</h4>
            <p className="text-slate-300 leading-relaxed">
              Based on your progress, we recommend focusing on <span className="text-green-400">Chemistry</span> next.
              Your Physics mastery is excellent (85%), but Chemistry shows the fastest growth potential (+8% trend).
              Try the <span className="text-blue-400">Tutoring Mode</span> for topics you're struggling with!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
