import React, { useState } from 'react'
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BookOpen,
  Award,
  ArrowRight,
  Code2,
  Check,
  X,
  FileText,
  Clock
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { api } from '../../lib/api.js'
import { PRACTICE_QUESTIONS } from '../../lib/practiceQuestions.js'

// Cheatsheet Guides
const CHEATSHEETS = [
  {
    title: 'Top 50 DSA Patterns for Campus Placement',
    category: 'DSA',
    time: '15 min read',
    highlights: ['Two Pointers & Sliding Window', 'Monotonic Stack for Next Greater Element', 'Dynamic Programming on Trees & DAGs', 'Graph BFS / DFS / Topological Sort'],
    summary: 'Master the high-frequency algorithms and patterns tested by top tech companies like Amazon, Google, and Microsoft.'
  },
  {
    title: 'System Design Primer: High-Level Architecture',
    category: 'System Design',
    time: '20 min read',
    highlights: ['Load Balancing Algorithms (Round Robin, Least Connection)', 'Database Sharding & Read Replicas', 'Message Queues (Kafka & RabbitMQ)', 'CAP Theorem Tradeoffs'],
    summary: 'A step-by-step walkthrough to design scalable, fault-tolerant architectures during technical interview rounds.'
  },
  {
    title: 'SQL Query Optimization & Indexing Cheatsheet',
    category: 'DBMS',
    time: '12 min read',
    highlights: ['EXPLAIN ANALYZE interpretation', 'Composite Index Column Ordering Rules', 'Avoiding Correlated Subqueries with JOINs', 'Normalization vs Denormalization'],
    summary: 'Practical guide to writing efficient queries and answering schema design questions with confidence.'
  },
  {
    title: 'STAR Method: Behavioral Interview Masterclass',
    category: 'Behavioral',
    time: '10 min read',
    highlights: ['Handling Conflict in Team Projects', 'Discussing a Past Failure & Learnings', 'Prioritizing Competing Deadlines', 'Salary & Role Negotiation Etiquette'],
    summary: 'How to structure compelling, authentic narratives for Managerial and HR interview rounds.'
  }
]

export default function ReadinessView({ onRefresh }) {
  const [topics, setTopics] = useState([
    { id: '1', title: 'Data Structures & Algorithms', category: 'DSA', completed: false },
    { id: '2', title: 'Object-Oriented Design & System Architecture', category: 'System Design', completed: false },
    { id: '3', title: 'Relational DBMS & SQL Query Optimization', category: 'DBMS', completed: false },
    { id: '4', title: 'RESTful API Engineering & Node.js Runtime', category: 'Web Dev', completed: false },
    { id: '5', title: 'Computer Networks & Operating Systems', category: 'Core CS', completed: false },
    { id: '6', title: 'Quantitative Aptitude & Logical Reasoning', category: 'Aptitude', completed: false },
    { id: '7', title: 'STAR Method Behavioral Interview Responses', category: 'Behavioral', completed: false }
  ])

  const [activeQuizTopic, setActiveQuizTopic] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [assessmentResults, setAssessmentResults] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [savingProgress, setSavingProgress] = useState(false)
  const [quizError, setQuizError] = useState('')

  const [selectedCheatsheet, setSelectedCheatsheet] = useState(null)

  const completedCount = topics.filter((t) => t.completed).length
  const liveScore = Math.round((completedCount / topics.length) * 100)
  const totalQuestionCount = Object.values(PRACTICE_QUESTIONS).reduce((total, questions) => total + questions.length, 0)
  const unattemptedTopic = topics.find((topic) => !assessmentResults[topic.category])
  const recommendedTopic = unattemptedTopic || topics.reduce((lowest, topic) => (
    assessmentResults[topic.category].accuracy < assessmentResults[lowest.category].accuracy ? topic : lowest
  ), topics[0])

  const toggleTopic = (id) => {
    setTopics((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  // Launch Interactive Quiz
  const startQuiz = (topic) => {
    setActiveQuizTopic(topic)
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setQuizSubmitted(false)
    setQuizError('')
  }

  const handleSelectAnswer = (qId, optionIdx) => {
    if (quizSubmitted) return
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }))
  }

  const handleFinishQuiz = async () => {
    setQuizSubmitted(true)
    setSavingProgress(true)
    setQuizError('')
    const questions = PRACTICE_QUESTIONS[activeQuizTopic?.category] || []
    const correct = questions.filter((question) => selectedAnswers[question.id] === question.correctIndex).length
    const accuracy = questions.length ? Math.round((correct / questions.length) * 100) : 0
    if (activeQuizTopic && questions.length) {
      setAssessmentResults((previous) => ({
        ...previous,
        [activeQuizTopic.category]: { correct, total: questions.length, accuracy }
      }))
    }

    try {
      await api.updatePrepProgress({
        resourceId: activeQuizTopic?.category || 'General',
        status: 'completed'
      })
      if (activeQuizTopic) {
        setTopics((previous) =>
          previous.map((topic) => (topic.id === activeQuizTopic.id ? { ...topic, completed: true } : topic))
        )
      }
      if (onRefresh) onRefresh()
    } catch (requestError) {
      setQuizError(requestError.message || 'Could not save your quiz progress.')
    } finally {
      setSavingProgress(false)
    }
  }

  const categoryChartData = topics
    .filter((topic) => assessmentResults[topic.category])
    .map((topic) => ({
      name: topic.category,
      score: assessmentResults[topic.category].accuracy
    }))

  const activeQuestions = activeQuizTopic ? (PRACTICE_QUESTIONS[activeQuizTopic.category] || []) : []
  const currentQ = activeQuestions[currentQuestionIndex]
  const activeCorrectCount = activeQuestions.filter(
    (question) => selectedAnswers[question.id] === question.correctIndex
  ).length
  const activeAccuracy = activeQuestions.length
    ? Math.round((activeCorrectCount / activeQuestions.length) * 100)
    : 0

  return (
    <div className="space-y-7 animate-in fade-in duration-300">
      {quizError && <div className="portal-alert portal-alert-error" role="alert">{quizError}</div>}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-800 to-slate-950 border border-indigo-400/30 p-6 md:p-8 shadow-xl shadow-indigo-950/15">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-violet-300/10 blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-violet-100 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Placement practice studio</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Build confidence for every interview round
            </h2>
            <p className="text-sm text-indigo-100/80 max-w-2xl leading-relaxed">
              Practice {totalQuestionCount} questions across technical, aptitude, and behavioral topics. Review explanations and track your latest quiz scores.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-4 bg-slate-950/35 p-4 md:p-5 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-white text-indigo-700 flex items-center justify-center font-extrabold text-xl shadow-lg shadow-black/15">
              {liveScore}%
            </div>
            <div className="min-w-36">
              <span className="text-xs text-indigo-100/70 block">Practice plan</span>
              <strong className="text-sm font-bold text-white block mt-0.5">
                {completedCount === topics.length ? 'All modules complete' : 'Keep practicing'}
              </strong>
              <span className="text-xs text-indigo-100/70 block mt-1">
                {completedCount} of {topics.length} modules completed
              </span>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden mt-2.5">
                <div className="h-full rounded-full bg-emerald-300 transition-all" style={{ width: `${liveScore}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1 p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Latest quiz accuracy</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Based on your latest submitted attempt in each topic</p>
              </div>
              <span className="shrink-0 rounded-full bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                {categoryChartData.length}/{topics.length} tried
              </span>
            </div>

            {categoryChartData.length ? (
              <div className="h-64 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData} layout="vertical" margin={{ left: 4, right: 12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                    <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickFormatter={(value) => `${value}%`} />
                    <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={95} />
                    <Tooltip
                      formatter={(value) => [`${value}%`, 'Latest accuracy']}
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="score" fill="#6366f1" radius={[0, 7, 7, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 mt-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 flex flex-col items-center justify-center text-center px-6">
                <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center mb-3">
                  <Award className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Your score chart starts here</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">Complete a practice quiz to see your actual accuracy by topic.</p>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block mb-1">Recommended next step</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {assessmentResults[recommendedTopic.category]
                ? `Retake ${recommendedTopic.title}; your latest accuracy is ${assessmentResults[recommendedTopic.category].accuracy}%.`
                : `Start with ${recommendedTopic.title} to build your first topic score.`}
            </p>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Interactive Modules & Problem Sets</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a topic to practice, then review your answers and explanations.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
              Live Interactive
            </span>
          </div>

          <div className="space-y-3">
            {topics.map((t) => (
              <div
                key={t.id}
                className={`p-4 md:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  t.completed
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-slate-800 dark:text-slate-200 shadow-sm'
                    : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTopic(t.id)}
                    aria-label={`${t.completed ? 'Mark incomplete' : 'Mark complete'}: ${t.title}`}
                    aria-pressed={t.completed}
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                    title={t.completed ? 'Mark as incomplete' : 'Mark as complete'}
                  >
                    {t.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500" />
                    )}
                  </button>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold">{t.category}</span>
                      <span>{PRACTICE_QUESTIONS[t.category].length} practice questions</span>
                      {assessmentResults[t.category] && (
                        <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                          Latest: {assessmentResults[t.category].accuracy}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {PRACTICE_QUESTIONS[t.category].length * 2} min
                  </span>
                  <button
                    type="button"
                    onClick={() => startQuiz(t)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Practice Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Curated Interview Cheatsheets Section */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              Curated Interview Study Guides & Cheatsheets
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              High-yield summary sheets authored by senior engineers for campus placement revision.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {CHEATSHEETS.map((guide, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3 hover:border-indigo-400 dark:hover:border-indigo-500/50 transition"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20">{guide.category}</span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" />
                    {guide.time}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                  {guide.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {guide.summary}
                </p>
              </div>

              <button
                onClick={() => setSelectedCheatsheet(guide)}
                className="w-full py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold text-xs border border-slate-200 dark:border-slate-700 transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Read Notes</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Assessment Modal */}
      {activeQuizTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-assessment-title"
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-5 md:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 id="practice-assessment-title" className="text-base font-bold text-slate-900 dark:text-white">
                      {activeQuizTopic.title} Practice Assessment
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeQuestions.length} questions · About {activeQuestions.length * 2} minutes
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close assessment"
                  onClick={() => setActiveQuizTopic(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>Question {currentQuestionIndex + 1} of {activeQuestions.length}</span>
                  <span>{Object.keys(selectedAnswers).length} answered</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Assessment progress"
                  aria-valuemin={0}
                  aria-valuemax={activeQuestions.length}
                  aria-valuenow={currentQuestionIndex + 1}
                  className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${((currentQuestionIndex + 1) / activeQuestions.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6 overflow-y-auto space-y-6 flex-1">
              {currentQ ? (
                <div className="space-y-4">
                  {quizSubmitted && (
                    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/40 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">Assessment result</p>
                        <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
                          {activeCorrectCount} of {activeQuestions.length} correct
                        </p>
                      </div>
                      <strong className="text-2xl text-indigo-700 dark:text-indigo-200">{activeAccuracy}%</strong>
                    </div>
                  )}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-2">
                      Question {currentQuestionIndex + 1}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                      {currentQ.question}
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {currentQ.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[currentQ.id] === optIdx
                      const isCorrect = optIdx === currentQ.correctIndex

                      let style = 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                      if (quizSubmitted) {
                        if (isCorrect) {
                          style = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold'
                        } else if (isSelected && !isCorrect) {
                          style = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-800 dark:text-rose-200'
                        }
                      } else if (isSelected) {
                        style = 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-900 dark:text-indigo-200 font-semibold shadow-xs'
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={quizSubmitted}
                          onClick={() => handleSelectAnswer(currentQ.id, optIdx)}
                          className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition ${style} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="text-sm">{opt}</span>
                          </div>

                          {quizSubmitted && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          {quizSubmitted && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* Explanation after submit */}
                  {quizSubmitted && (
                    <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 space-y-1">
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        Explanation & Key Concept:
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {currentQ.explanation}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
              <button
                type="button"
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              <div className="flex items-center gap-2">
                {currentQuestionIndex < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : !quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleFinishQuiz}
                    disabled={savingProgress}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{savingProgress ? 'Saving...' : 'Submit & Update Score'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveQuizTopic(null)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cheatsheet View Modal */}
      {selectedCheatsheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedCheatsheet.title}
                  </h3>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                    {selectedCheatsheet.category} • {selectedCheatsheet.time}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedCheatsheet(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedCheatsheet.summary}
              </p>

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Key Interview Concepts & High-Yield Bullet Points:
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {selectedCheatsheet.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-700 dark:text-slate-200 font-medium">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50 dark:bg-slate-950/60">
              <button
                onClick={() => setSelectedCheatsheet(null)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
