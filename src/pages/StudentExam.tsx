import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { 
  Clock, 
  Camera, 
  Mic, 
  CheckCircle, 
  AlertTriangle, 
  Send,
  ChevronRight,
  ChevronLeft
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useExamStore } from '../store/examStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function StudentExam() {
  const [cameraActive, setCameraActive] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, string> | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const examInitializedRef = useRef<string | null>(null)
  const { user, logout } = useAuthStore()
  const { 
    exams,
    activeExamId,
    currentQuestion, 
    answers, 
    timeRemaining, 
    isActive, 
    setAnswer, 
    decrementTime,
    startExam,
    endExam,
    resetAnswers,
    submitCurrentAnswers,
  } = useExamStore()
  const navigate = useNavigate()

  const activeExam = exams.find((exam) => exam.id === activeExamId) || null
  const questions = activeExam?.questions ?? []

  const requestCameraAndMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
        setMicActive(true)
      }
    } catch (error) {
      toast.error('Failed to access camera or microphone')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      useExamStore.setState({ currentQuestion: currentQuestion + 1 })
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      useExamStore.setState({ currentQuestion: currentQuestion - 1 })
    }
  }

  const finalizeExam = (message: string) => {
    const snapshot = { ...answers }
    setSubmittedAnswers(snapshot)
    submitCurrentAnswers({
      studentId: user?.id ?? 'student',
      studentName: user?.name ?? 'Student',
    })
    endExam()
    toast.success(message)
    setTimeout(() => {
      logout()
      navigate('/login')
    }, 2000)
  }

  const handleSubmitExam = () => {
    finalizeExam('Answers submitted successfully')
  }

  useEffect(() => {
    requestCameraAndMic()
  }, [])

  useEffect(() => {
    if (!activeExam) return
    // Only initialize exam once per exam ID
    if (examInitializedRef.current !== activeExam.id) {
      examInitializedRef.current = activeExam.id
      if (!isActive) {
        resetAnswers()
        setSubmittedAnswers(null)
        startExam(activeExam.duration * 60)
      }
    }
  }, [activeExam?.id, isActive, resetAnswers, startExam])

  useEffect(() => {
    if (questions.length === 0) return
    if (currentQuestion >= questions.length) {
      useExamStore.setState({ currentQuestion: questions.length - 1 })
    }
  }, [currentQuestion, questions.length])

  useEffect(() => {
    if (!isActive) return
    
    const timer = setInterval(() => {
      decrementTime()
    }, 1000)

    return () => clearInterval(timer)
  }, [isActive, decrementTime])

  useEffect(() => {
    if (isActive && timeRemaining === 0) {
      finalizeExam('Time is up! Answers submitted automatically')
    }
  }, [timeRemaining, isActive])

  if (!activeExam || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="glass-effect max-w-xl w-full p-10 text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-800">No exam available yet</h1>
          <p className="text-gray-600">
            Your professor has not published an exam. Please check back later or refresh once an exam is shared.
          </p>
        </div>
      </div>
    )
  }

  const safeQuestionIndex = Math.min(currentQuestion, questions.length - 1)
  const currentQ = questions[safeQuestionIndex]
  const progress = ((safeQuestionIndex + 1) / questions.length) * 100
  const answersToDisplay = submittedAnswers ?? answers

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="glass-effect border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">{activeExam.title}</h1>
                <p className="text-sm text-gray-600">{user?.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-xl border border-red-200">
                <Clock className="w-5 h-5 text-red-600" />
                <span className="font-mono font-bold text-red-600">{formatTime(timeRemaining)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${cameraActive ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                <span className="text-sm text-gray-600">Camera</span>
              </div>
              
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${micActive ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                <span className="text-sm text-gray-600">Microphone</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Exam Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Progress Bar */}
            <div className="glass-effect rounded-2xl p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Question {safeQuestionIndex + 1} of {questions.length}
                </span>
                <span className="text-sm font-medium text-blue-600">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                />
              </div>
            </div>

            {/* Question Card */}
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-effect rounded-2xl p-8 shadow-xl"
            >
              <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-4">
                  {currentQ.type === 'multiple-choice' ? 'Multiple Choice' : 
                   currentQ.type === 'true-false' ? 'True/False' : 'Essay'}
                </span>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">{currentQ.text}</h2>
              </div>

              {/* Answer Options */}
              {currentQ.type === 'essay' ? (
                <textarea
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => setAnswer(currentQ.id, e.target.value)}
                  className="w-full h-48 p-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Write your answer here..."
                />
              ) : (
                <div className="space-y-3">
                  {currentQ.options?.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setAnswer(currentQ.id, option)}
                      className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                        answers[currentQ.id] === option
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800">{option}</span>
                        {answers[currentQ.id] === option && (
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 rounded-xl font-medium hover:border-blue-500 hover:text-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </motion.button>

              {currentQuestion === questions.length - 1 ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmitExam}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <Send className="w-5 h-5" />
                  Submit Answers
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Camera Preview */}
            <div className="glass-effect rounded-2xl p-4">
              <h3 className="font-semibold text-gray-700 mb-3">Monitoring Camera</h3>
              <div className="relative bg-gray-900 rounded-xl overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!cameraActive && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                    <Camera className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Questions Navigator */}
            <div className="glass-effect rounded-2xl p-4">
              <h3 className="font-semibold text-gray-700 mb-3">Questions</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, index) => (
                  <button
                    key={q.id}
                    onClick={() => useExamStore.setState({ currentQuestion: index })}
                    className={`aspect-square rounded-lg font-medium transition-all ${
                      safeQuestionIndex === index
                        ? 'bg-blue-600 text-white shadow-lg scale-110'
                        : answers[q.id]
                        ? 'bg-green-100 text-green-700 border-2 border-green-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </div>
            {/* Answer Summary */}
            <div className="glass-effect rounded-2xl p-4">
              <h3 className="font-semibold text-gray-700 mb-3">Your Answers</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {questions.map((question, index) => (
                  <div key={question.id} className="p-3 rounded-xl border border-gray-200 bg-white">
                    <p className="text-xs text-gray-500 mb-1">Question {index + 1}</p>
                    <p className="text-sm font-semibold text-gray-800">{question.text}</p>
                    <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">
                      {answersToDisplay[question.id] || 'No answer yet'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="glass-effect rounded-2xl p-4">
              <h3 className="font-semibold text-gray-700 mb-3">System Status</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Face Detection</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs text-green-600">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Eye Tracking</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs text-green-600">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Audio Detection</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                    <span className="text-xs text-yellow-600">Monitoring</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
