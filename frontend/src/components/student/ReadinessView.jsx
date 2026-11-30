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

// Technical Practice Problem Sets for Campus Placement Assessment
const QUIZ_BANK = {
  DSA: [
    {
      id: 'dsa_1',
      question: 'What is the time complexity of searching in a balanced Binary Search Tree (AVL / Red-Black Tree)?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'In a self-balancing binary search tree with n nodes, height is guaranteed to be O(log n), so lookups take O(log n).'
    },
    {
      id: 'dsa_2',
      question: 'Which algorithmic paradigm does Dijkstra’s shortest path algorithm use?',
      options: ['Greedy Approach', 'Divide and Conquer', 'Dynamic Programming', 'Backtracking'],
      correctIndex: 0,
      explanation: 'Dijkstra chooses the minimum tentative distance node at each step using a min-heap, making it a canonical Greedy algorithm.'
    },
    {
      id: 'dsa_3',
      question: 'What data structure is optimal to implement an LRU (Least Recently Used) Cache with O(1) get and put operations?',
      options: ['Stack + Array', 'Doubly Linked List + Hash Map', 'Binary Heap + Set', 'Trie + Hash Table'],
      correctIndex: 1,
      explanation: 'A Hash Map gives O(1) key-to-node lookups, while a Doubly Linked List allows O(1) removal and node relocation to the head.'
    }
  ],
  'System Design': [
    {
      id: 'sd_1',
      question: 'Which database isolation level prevents "Dirty Reads" but still allows "Non-repeatable Reads"?',
      options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'],
      correctIndex: 1,
      explanation: 'Read Committed guarantees that any data read was committed at the moment it is read, preventing dirty reads.'
    },
    {
      id: 'sd_2',
      question: 'What is the primary benefit of Consistent Hashing in distributed caching (e.g., Memcached cluster)?',
      options: [
        'Guarantees ACID transactions across nodes',
        'Minimizes key reassignment when nodes are added or removed',
        'Encrypts cache payloads in transit',
        'Eliminates the need for memory replication'
      ],
      correctIndex: 1,
      explanation: 'Consistent hashing remaps only k/N keys on average when a server node is added or removed, preventing cache storms.'
    }
  ],
  DBMS: [
    {
      id: 'dbms_1',
      question: 'What type of index is most suitable for high-selectivity range queries (e.g. WHERE salary BETWEEN 50000 AND 100000)?',
      options: ['Hash Index', 'B+ Tree Index', 'Bitmap Index', 'Full-Text Index'],
      correctIndex: 1,
      explanation: 'B+ Tree leaves are linked sequentially, making range scans extremely efficient compared to hash indices.'
    },
    {
      id: 'dbms_2',
      question: 'What does the "I" in ACID properties of relational transactions ensure?',
      options: ['Integrity', 'Immutability', 'Isolation', 'Indexing'],
      correctIndex: 2,
      explanation: 'Isolation ensures that concurrent transactions do not interfere with or observe each other’s partial intermediate state.'
    }
  ],
  'Web Dev': [
    {
      id: 'web_1',
      question: 'In Node.js event loop, which queue has highest priority and executes immediately after the current operation?',
      options: ['check queue (setImmediate)', 'timers queue (setTimeout)', 'process.nextTick queue', 'poll queue (I/O)'],
      correctIndex: 2,
      explanation: 'process.nextTick queue is part of microtasks and runs immediately after the current operation before moving to the event loop phases.'
    },
    {
      id: 'web_2',
      question: 'How does React Virtual DOM optimize UI rendering performance?',
      options: [
        'By executing code directly on the GPU',
        'By batching state updates and computing minimal DOM diffs before patching the real DOM',
        'By caching HTML files in browser storage',
        'By compiling JSX to WebAssembly'
      ],
      correctIndex: 1,
      explanation: 'Reconciliation creates a virtual tree representation in memory and computes the minimal set of real DOM mutations.'
    }
  ],
  'Core CS': [
    {
      id: 'core_1',
      question: 'In Operating Systems, which of the following is NOT one of Coffman’s four conditions for Deadlock?',
      options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'],
      correctIndex: 2,
      explanation: 'Coffman requires "No Preemption" (resources cannot be forcibly taken). Preemption prevents deadlocks.'
    },
    {
      id: 'core_2',
      question: 'In TCP 3-Way Handshake, what is the sequence of control packets exchanged?',
      options: ['SYN -> SYN-ACK -> ACK', 'ACK -> SYN -> FIN', 'SYN -> ACK -> RST', 'HELO -> READY -> ACK'],
      correctIndex: 0,
      explanation: 'Client sends SYN, server responds with SYN-ACK, client acknowledges with ACK to establish a reliable connection.'
    }
  ],
  Aptitude: [
    {
      id: 'apt_1',
      question: 'A train 240 m long passes a pole in 24 seconds. How long will it take to pass a platform 650 m long?',
      options: ['65 seconds', '89 seconds', '72 seconds', '96 seconds'],
      correctIndex: 1,
      explanation: 'Speed = 240/24 = 10 m/s. Total distance for platform = 240 + 650 = 890 m. Time = 890 / 10 = 89 seconds.'
    },
    {
      id: 'apt_2',
      question: 'If two dice are thrown simultaneously, what is the probability of getting a sum of 8?',
      options: ['5/36', '1/6', '7/36', '1/9'],
      correctIndex: 0,
      explanation: 'Pairs giving 8: (2,6), (3,5), (4,4), (5,3), (6,2) -> 5 outcomes out of 36. Probability = 5/36.'
    }
  ],
  Behavioral: [
    {
      id: 'beh_1',
      question: 'In the STAR interview response framework, what does the "A" stand for?',
      options: ['Agreement', 'Action', 'Analysis', 'Ambition'],
      correctIndex: 1,
      explanation: 'STAR stands for Situation, Task, Action, and Result. Action explains the specific steps you personally took.'
    }
  ]
}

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
  // Dynamic Checklist State for Live Real-Time Updating
  const [topics, setTopics] = useState([
    { id: '1', title: 'Data Structures & Algorithms', category: 'DSA', completed: true, questions: 45 },
    { id: '2', title: 'Object-Oriented Design & System Architecture', category: 'System Design', completed: true, questions: 18 },
    { id: '3', title: 'Relational DBMS & SQL Query Optimization', category: 'DBMS', completed: false, questions: 22 },
    { id: '4', title: 'RESTful API Engineering & Node.js Runtime', category: 'Web Dev', completed: true, questions: 30 },
    { id: '5', title: 'Computer Networks & Operating Systems', category: 'Core CS', completed: false, questions: 25 },
    { id: '6', title: 'Quantitative Aptitude & Logical Reasoning', category: 'Aptitude', completed: false, questions: 50 },
    { id: '7', title: 'STAR Method Behavioral Interview Responses', category: 'Behavioral', completed: true, questions: 12 }
  ])

  // Active Quiz Modal State
  const [activeQuizTopic, setActiveQuizTopic] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [savingProgress, setSavingProgress] = useState(false)
  const [quizError, setQuizError] = useState('')

  // Cheatsheet Modal State
  const [selectedCheatsheet, setSelectedCheatsheet] = useState(null)

  // Live Score Calculator
  const completedCount = topics.filter((t) => t.completed).length
  const liveScore = Math.round((completedCount / topics.length) * 100)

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

  const categoryChartData = [
    { name: 'DSA', score: topics.find((t) => t.category === 'DSA')?.completed ? 90 : 50 },
    { name: 'System Design', score: topics.find((t) => t.category === 'System Design')?.completed ? 85 : 45 },
    { name: 'DBMS', score: topics.find((t) => t.category === 'DBMS')?.completed ? 80 : 35 },
    { name: 'Web Dev', score: topics.find((t) => t.category === 'Web Dev')?.completed ? 92 : 40 },
    { name: 'Core CS', score: topics.find((t) => t.category === 'Core CS')?.completed ? 78 : 30 },
    { name: 'Aptitude', score: topics.find((t) => t.category === 'Aptitude')?.completed ? 88 : 45 }
  ]

  const activeQuestions = activeQuizTopic ? (QUIZ_BANK[activeQuizTopic.category] || QUIZ_BANK.DSA) : []
  const currentQ = activeQuestions[currentQuestionIndex]

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {quizError && <div className="portal-alert portal-alert-error" role="alert">{quizError}</div>}
      {/* Hero Score Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900/60 via-indigo-950 to-slate-900 border border-violet-500/30 p-6 md:p-8 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Interactive Placement Readiness Engine</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Prepare for Technical & HR Rounds
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Solve interactive multiple-choice questions, read curated interview cheatsheets, and watch your readiness score elevate in real time.
            </p>
          </div>

          {/* Radial Metric */}
          <div className="flex items-center gap-4 bg-slate-950/70 p-5 rounded-2xl border border-slate-800 shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-extrabold text-xl text-white shadow-lg shadow-indigo-500/30">
              {liveScore}%
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Overall Readiness</span>
              <strong className="text-sm font-bold text-white">
                {liveScore >= 75 ? '🔥 Placement Ready' : '⚡ Keep Practicing'}
              </strong>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {completedCount} of {topics.length} modules completed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart + Interactive Problem Sets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Strength Chart */}
        <div className="lg:col-span-1 p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Category Proficiency</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Live competency distribution across assessment topics</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={85} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="score" fill="#818cf8" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block mb-1">Recommended Next Step:</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Practice <strong>Relational DBMS</strong> and <strong>Operating Systems</strong> to reach 85%+ readiness for Tier-1 corporate drives.
            </p>
          </div>
        </div>

        {/* Interactive Topic Modules */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Interactive Modules & Problem Sets</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click <strong>"Practice Now"</strong> to take an assessment, or toggle checkmarks manually.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
              Live Interactive
            </span>
          </div>

          <div className="space-y-2.5">
            {topics.map((t) => (
              <div
                key={t.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  t.completed
                    ? 'bg-white dark:bg-slate-900/80 border-emerald-300 dark:border-emerald-500/40 text-slate-800 dark:text-slate-200 shadow-xs'
                    : 'bg-white/80 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTopic(t.id)}
                    className="cursor-pointer"
                    title={t.completed ? 'Mark as incomplete' : 'Mark as complete'}
                  >
                    {t.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500" />
                    )}
                  </button>

                  <div>
                    <h4 className={`text-xs font-bold ${t.completed ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                      {t.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">{t.category}</span>
                      <span>•</span>
                      <span>{t.questions} questions curated</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => startQuiz(t)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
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
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeQuizTopic.title} Practice Assessment
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Question {currentQuestionIndex + 1} of {activeQuestions.length}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveQuizTopic(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Question & Options */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {currentQ ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-1">
                      Problem #{currentQuestionIndex + 1}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                      {currentQ.question}
                    </h4>
                  </div>

                  {/* Options */}
                  <div className="space-y-2.5">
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
                        <div
                          key={optIdx}
                          onClick={() => handleSelectAnswer(currentQ.id, optIdx)}
                          className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${style}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="text-xs">{opt}</span>
                          </div>

                          {quizSubmitted && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          {quizSubmitted && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                        </div>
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

            {/* Modal Footer Controls */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              <div className="flex items-center gap-2">
                {currentQuestionIndex < activeQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : !quizSubmitted ? (
                  <button
                    onClick={handleFinishQuiz}
                    disabled={savingProgress}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{savingProgress ? 'Saving...' : 'Submit & Update Score'}</span>
                  </button>
                ) : (
                  <button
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
