import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Question {
  id: string
  text: string
  type: 'multiple-choice' | 'true-false' | 'essay'
  options?: string[]
  correctAnswer?: string
}

export interface Exam {
  id: string
  title: string
  duration: number // minutes
  questions: Question[]
  createdAt: string
}

export interface StudentSubmission {
  id: string
  examId: string
  examTitle: string
  studentId: string
  studentName: string
  answers: Record<string, string>
  submittedAt: string
}

export interface Alert {
  id: string
  studentId: string
  studentName: string
  type: 'face-detection' | 'eye-tracking' | 'multiple-people' | 'audio-detection'
  message: string
  timestamp: Date
  severity: 'low' | 'medium' | 'high'
}

interface ExamState {
  exams: Exam[]
  activeExamId: string | null
  studentSubmissions: StudentSubmission[]
  currentQuestion: number
  answers: Record<string, string>
  timeRemaining: number
  isActive: boolean
  alerts: Alert[]
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void
  removeAlert: (id: string) => void
  addExam: (exam: Omit<Exam, 'id' | 'createdAt'>) => void
  setActiveExam: (examId: string) => void
  resetAnswers: () => void
  setAnswer: (questionId: string, answer: string) => void
  setTimeRemaining: (time: number) => void
  decrementTime: () => void
  startExam: (timeInSeconds?: number) => void
  endExam: () => void
  submitCurrentAnswers: (payload: { studentId: string; studentName: string }) => void
}

const initialState = {
  exams: [] as Exam[],
  activeExamId: null as string | null,
  studentSubmissions: [] as StudentSubmission[],
  currentQuestion: 0,
  answers: {},
  timeRemaining: 0,
  isActive: false,
  alerts: [],
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      ...initialState,
      addAlert: (alert) =>
        set((state) => ({
          alerts: [
            ...state.alerts,
            {
              ...alert,
              id: Date.now().toString(),
              timestamp: new Date(),
            },
          ],
        })),
      removeAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.filter((alert) => alert.id !== id),
        })),
      addExam: (exam) =>
        set((state) => {
          const newExam: Exam = {
            ...exam,
            id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
            createdAt: new Date().toISOString(),
          }

          return {
            exams: [newExam, ...state.exams],
            activeExamId: newExam.id,
            currentQuestion: 0,
            answers: {},
            timeRemaining: exam.duration * 60,
          }
        }),
      setActiveExam: (examId) =>
        set(() => ({
          activeExamId: examId,
          currentQuestion: 0,
          answers: {},
        })),
      resetAnswers: () =>
        set({
          currentQuestion: 0,
          answers: {},
        }),
      setAnswer: (questionId, answer) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: answer },
        })),
      setTimeRemaining: (time) => set({ timeRemaining: time }),
      decrementTime: () =>
        set((state) => {
          const next = Math.max(state.timeRemaining - 1, 0)
          return { timeRemaining: next }
        }),
      startExam: (timeInSeconds) => {
        const duration = timeInSeconds ?? get().timeRemaining ?? 0
        set({ isActive: true, timeRemaining: duration })
      },
      endExam: () =>
        set({
          isActive: false,
          answers: {},
          currentQuestion: 0,
          timeRemaining: 0,
        }),
      submitCurrentAnswers: ({ studentId, studentName }) =>
        set((state) => {
          const activeExam = state.exams.find((exam) => exam.id === state.activeExamId)
          if (!activeExam) return state

          const submission: StudentSubmission = {
            id: Date.now().toString(),
            examId: activeExam.id,
            examTitle: activeExam.title,
            studentId,
            studentName,
            answers: { ...state.answers },
            submittedAt: new Date().toISOString(),
          }

          return {
            studentSubmissions: [submission, ...state.studentSubmissions],
          }
        }),
    }),
    {
      name: 'exam-storage',
      partialize: (state) => ({
        exams: state.exams,
        activeExamId: state.activeExamId,
        studentSubmissions: state.studentSubmissions,
      }),
    }
  )
)


