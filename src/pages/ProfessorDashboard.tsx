import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Eye,
  User,
  Mic,
  TrendingUp,
  BarChart3,
  LogOut,
  FileText,
  PlusCircle,
  BookOpenCheck,
  ClipboardList
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useExamStore, Alert, Question } from '../store/examStore'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const mockStudents = [
  { id: '1', name: 'John Smith', status: 'active', score: 85, alerts: 2 },
  { id: '2', name: 'Sarah Johnson', status: 'active', score: 92, alerts: 0 },
  { id: '3', name: 'Michael Brown', status: 'active', score: 78, alerts: 1 },
  { id: '4', name: 'Emily Davis', status: 'active', score: 95, alerts: 0 },
  { id: '5', name: 'David Wilson', status: 'warning', score: 65, alerts: 5 },
]

export default function ProfessorDashboard() {
  const { user, logout } = useAuthStore()
  const { 
    alerts, 
    removeAlert,
    exams,
    activeExamId,
    addExam,
    setActiveExam,
    studentSubmissions,
  } = useExamStore()
  const navigate = useNavigate()
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null)
  const [newExamTitle, setNewExamTitle] = useState('')
  const [newExamDuration, setNewExamDuration] = useState(60)
  const [questionDraft, setQuestionDraft] = useState('')
  const [questionType, setQuestionType] = useState<Question['type']>('multiple-choice')
  const [optionsDraft, setOptionsDraft] = useState('')
  const [draftQuestions, setDraftQuestions] = useState<Question[]>([])

  // Simulate real-time alerts
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const alertTypes: Alert['type'][] = ['face-detection', 'eye-tracking', 'multiple-people', 'audio-detection']
        const severities: Alert['severity'][] = ['low', 'medium', 'high']
        const students = ['John Smith', 'Michael Brown', 'David Wilson']
        
        useExamStore.getState().addAlert({
          studentId: Math.random().toString(),
          studentName: students[Math.floor(Math.random() * students.length)],
          type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
          message: 'Suspicious behavior detected',
          severity: severities[Math.floor(Math.random() * severities.length)],
        })
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'face-detection':
        return <User className="w-5 h-5" />
      case 'eye-tracking':
        return <Eye className="w-5 h-5" />
      case 'multiple-people':
        return <Users className="w-5 h-5" />
      case 'audio-detection':
        return <Mic className="w-5 h-5" />
      default:
        return <AlertTriangle className="w-5 h-5" />
    }
  }

  const getAlertColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 border-red-300 text-red-700'
      case 'medium':
        return 'bg-yellow-100 border-yellow-300 text-yellow-700'
      case 'low':
        return 'bg-blue-100 border-blue-300 text-blue-700'
    }
  }

  const getAlertTypeLabel = (type: Alert['type']) => {
    switch (type) {
      case 'face-detection':
        return 'Face Detection'
      case 'eye-tracking':
        return 'Eye Tracking'
      case 'multiple-people':
        return 'Multiple People'
      case 'audio-detection':
        return 'Audio Detection'
      default:
        return 'Unknown'
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const activeExam = exams.find((exam) => exam.id === activeExamId) || null
  const latestSubmission = studentSubmissions[0]
  const latestSubmissionExam = latestSubmission ? exams.find((exam) => exam.id === latestSubmission.examId) : null
    ? exams.find((exam) => exam.id === latestSubmission.examId)
    : null

  const resetQuestionDraft = () => {
    setQuestionDraft('')
    setOptionsDraft('')
    setQuestionType('multiple-choice')
  }

  const handleAddQuestion = () => {
    if (!questionDraft.trim()) {
      toast.error('Please enter a question text')
      return
    }

    let parsedOptions: string[] | undefined = undefined
    if (questionType === 'true-false') {
      parsedOptions = ['True', 'False']
    } else if (questionType === 'multiple-choice') {
      parsedOptions = optionsDraft
        .split('\n')
        .map((option) => option.trim())
        .filter(Boolean)
      if (!parsedOptions || parsedOptions.length < 2) {
        toast.error('Add at least two answer choices')
        return
      }
    }

    const newQuestion: Question = {
      id: Date.now().toString(),
      text: questionDraft.trim(),
      type: questionType,
      ...(parsedOptions ? { options: parsedOptions } : {}),
    }

    setDraftQuestions((prev) => [newQuestion, ...prev])
    resetQuestionDraft()
  }

  const handleRemoveQuestion = (id: string) => {
    setDraftQuestions((prev) => prev.filter((q) => q.id !== id))
  }

  const handleCreateExam = () => {
    if (!newExamTitle.trim()) {
      toast.error('Please enter an exam title')
      return
    }

    if (draftQuestions.length === 0) {
      toast.error('Add at least one question before publishing')
      return
    }

    if (newExamDuration <= 0) {
      toast.error('Duration must be greater than zero')
      return
    }

    addExam({
      title: newExamTitle.trim(),
      duration: newExamDuration,
      questions: draftQuestions,
    })

    toast.success('Exam published for students')
    setDraftQuestions([])
    setNewExamTitle('')
    setNewExamDuration(60)
    resetQuestionDraft()
  }

  const handleActivateExam = (examId: string) => {
    setActiveExam(examId)
    toast.success('Selected exam is now active for students')
  }

  const activeStudents = mockStudents.filter(s => s.status === 'active').length
  const totalAlerts = alerts.length
  const avgScore = Math.round(mockStudents.reduce((sum, s) => sum + s.score, 0) / mockStudents.length)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="glass-effect border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">Dashboard</h1>
                <p className="text-sm text-gray-600">{user?.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link
                to="/professor/reports"
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:border-blue-500 hover:text-blue-600 transition-all"
              >
                <FileText className="w-5 h-5" />
                <span>Reports</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-effect rounded-2xl p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-blue-600">{activeStudents}</span>
            </div>
            <h3 className="text-gray-600 text-sm">Active Students</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-effect rounded-2xl p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <span className="text-2xl font-bold text-red-600">{totalAlerts}</span>
            </div>
            <h3 className="text-gray-600 text-sm">Active Alerts</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-effect rounded-2xl p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-green-600">{avgScore}%</span>
            </div>
            <h3 className="text-gray-600 text-sm">Average Score</h3>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-effect rounded-2xl p-6 card-hover"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-purple-600">45:30</span>
            </div>
            <h3 className="text-gray-600 text-sm">Time Remaining</h3>
          </motion.div>
        </div>

        {/* Exam Builder */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-effect rounded-2xl p-6 xl:col-span-2 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <BookOpenCheck className="w-6 h-6 text-blue-600" />
                Create Exam
              </h2>
              <span className="text-sm text-gray-500">
                Visible to students once published
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-600 mb-1 block">
                  Exam Title
                </label>
                <input
                  value={newExamTitle}
                  onChange={(e) => setNewExamTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Mid-term programming exam"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 mb-1 block">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={10}
                  value={newExamDuration}
                  onChange={(e) => setNewExamDuration(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-600 mb-1 block">
                  Question Text
                </label>
                <textarea
                  value={questionDraft}
                  onChange={(e) => setQuestionDraft(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  rows={3}
                  placeholder="Explain the difference between props and state..."
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    Question Type
                  </label>
                  <select
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value as Question['type'])}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="true-false">True / False</option>
                    <option value="essay">Essay</option>
                  </select>
                </div>
                {questionType === 'multiple-choice' && (
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                      Answer Choices (one per line)
                    </label>
                    <textarea
                      value={optionsDraft}
                      onChange={(e) => setOptionsDraft(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      placeholder={`React\nVue\nAngular`}
                    />
                  </div>
                )}
                {questionType === 'true-false' && (
                  <p className="text-xs text-gray-500 bg-gray-100 rounded-xl px-3 py-2">
                    Choices automatically set to "True" and "False".
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleAddQuestion}
                className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <PlusCircle className="w-5 h-5" />
                Add Question
              </button>
              <button
                onClick={handleCreateExam}
                className="flex items-center gap-2 px-5 py-3 bg-green-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <ClipboardList className="w-5 h-5" />
                Publish Exam
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800">Draft Questions</h3>
              {draftQuestions.length === 0 ? (
                <p className="text-sm text-gray-500">No questions added yet.</p>
              ) : (
                <div className="grid gap-3">
                  {draftQuestions.map((question) => (
                    <div
                      key={question.id}
                      className="p-4 rounded-xl border-2 border-gray-200 bg-white flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                          {question.type}
                        </span>
                        <button
                          className="text-sm text-red-500 hover:text-red-600"
                          onClick={() => handleRemoveQuestion(question.id)}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="font-medium text-gray-800">{question.text}</p>
                      {question.options && (
                        <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
                          {question.options.map((option, index) => (
                            <li key={index}>{option}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-effect rounded-2xl p-6 space-y-6"
          >
            <h3 className="text-xl font-bold text-gray-800">Published Exams</h3>
            {exams.length === 0 ? (
              <p className="text-sm text-gray-500">No exams available yet.</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {exams.map((exam) => (
                  <div
                    key={exam.id}
                    className={`p-4 rounded-xl border-2 ${
                      exam.id === activeExamId
                        ? 'border-green-400 bg-green-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-800">{exam.title}</p>
                        <p className="text-xs text-gray-500">
                          {exam.questions.length} questions • {exam.duration} min
                        </p>
                      </div>
                      {exam.id !== activeExamId && (
                        <button
                          className="text-sm text-blue-600 hover:text-blue-700"
                          onClick={() => handleActivateExam(exam.id)}
                        >
                          Set Active
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-400">
                      Published {new Date(exam.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {activeExam && (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-700">
                  Active exam: <span className="font-semibold">{activeExam.title}</span>
                </p>
              </div>
            )}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Real-time Alerts */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-effect rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Real-time Alerts</h2>
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  {alerts.length} alert{alerts.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                <AnimatePresence>
                  {alerts.length === 0 ? (
                    <div className="text-center py-12">
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <p className="text-gray-600">No alerts at the moment</p>
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className={`p-4 rounded-xl border-2 ${getAlertColor(alert.severity)}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {getAlertIcon(alert.type)}
                            </div>
                            <div>
                              <h4 className="font-semibold mb-1">{alert.studentName}</h4>
                              <p className="text-sm mb-2">{alert.message}</p>
                              <div className="flex items-center gap-4 text-xs">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(alert.timestamp).toLocaleTimeString('en-US')}
                                </span>
                                <span className="px-2 py-1 bg-white/50 rounded-full">
                                  {getAlertTypeLabel(alert.type)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => removeAlert(alert.id)}
                            className="text-gray-500 hover:text-gray-700"
                          >
                            ×
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Students List */}
          <div className="space-y-6">
            <div className="glass-effect rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Students List</h2>
              <div className="space-y-3">
                {mockStudents.map((student) => (
                  <motion.div
                    key={student.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedStudent(student.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedStudent === student.id
                        ? 'border-blue-500 bg-blue-50'
                        : student.status === 'warning'
                        ? 'border-yellow-300 bg-yellow-50'
                        : 'border-gray-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          student.status === 'warning' ? 'bg-yellow-100' : 'bg-blue-100'
                        }`}>
                          <User className={`w-5 h-5 ${
                            student.status === 'warning' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{student.name}</h4>
                          <p className="text-xs text-gray-500">Score: {student.score}%</p>
                        </div>
                      </div>
                      {student.alerts > 0 && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                          {student.alerts}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            student.score >= 80 ? 'bg-green-500' :
                            student.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${student.score}%` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="glass-effect rounded-2xl p-6">
              <h3 className="font-semibold text-gray-700 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full text-left px-4 py-3 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-all">
                  Send General Alert
                </button>
                <button className="w-full text-left px-4 py-3 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-all">
                  End Exam
                </button>
                <button className="w-full text-left px-4 py-3 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-all">
                  Export Results
                </button>
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-6">
              <h3 className="font-semibold text-gray-700 mb-4">Latest Submission</h3>
              {!latestSubmission ? (
                <p className="text-sm text-gray-500">No student responses yet.</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{latestSubmission.studentName}</span>
                    <span>{new Date(latestSubmission.submittedAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Exam: <span className="font-semibold text-gray-800">{latestSubmission.examTitle}</span>
                  </p>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {Object.entries(latestSubmission.answers).map(([questionId, answer], index) => {
                      const question = latestSubmissionExam?.questions.find((q) => q.id === questionId)
                      return (
                        <div key={questionId} className="p-3 rounded-xl border border-gray-200 bg-white">
                          <p className="text-xs text-gray-500 mb-1">Answer {index + 1}</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {question?.text ?? 'Question removed'}
                          </p>
                          <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{answer}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
