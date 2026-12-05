import { defineStore } from 'pinia'
import type { Question, QuestionBank } from '../types/question'
import questionBank from '../data/questions.json'

/** exam が未設定の問題（既存の日本語教師の問題）の資格名 */
export const DEFAULT_EXAM = '日本語教師'
const EXAM_STORAGE_KEY = 'quiz_selected_exam_v1'

export function examOf(q: Question): string {
  return q.exam ?? DEFAULT_EXAM
}

function loadSelectedExam(): string {
  try {
    return localStorage.getItem(EXAM_STORAGE_KEY) ?? DEFAULT_EXAM
  } catch {
    return DEFAULT_EXAM
  }
}

export const useQuestionsStore = defineStore('questions', {
  state: (): { bank: QuestionBank; selectedExam: string } => ({
    bank: questionBank as QuestionBank,
    selectedExam: loadSelectedExam(),
  }),
  getters: {
    /** 全資格の全問題（問題の取り込み・マージ用） */
    all(state): Question[] {
      return state.bank.questions
    },
    exams(state): string[] {
      // 既定の資格（日本語教師）を先頭に、残りは問題データでの登場順に並べる
      const names = new Set(state.bank.questions.map(examOf))
      return [...names].sort((a, b) => Number(b === DEFAULT_EXAM) - Number(a === DEFAULT_EXAM))
    },
    /** 選択中の資格の問題（出題・件数・成績の対象） */
    current(state): Question[] {
      return state.bank.questions.filter((q) => examOf(q) === state.selectedExam)
    },
    categories(): string[] {
      return [...new Set(this.current.map((q) => q.category))]
    },
    subcategoriesByCategory(): Record<string, string[]> {
      const map: Record<string, Set<string>> = {}
      for (const q of this.current) {
        map[q.category] ??= new Set()
        map[q.category].add(q.subcategory)
      }
      return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v]]))
    },
    byId(state): (id: string) => Question | undefined {
      return (id: string) => state.bank.questions.find((q) => q.id === id)
    },
  },
  actions: {
    selectExam(exam: string) {
      if (!this.exams.includes(exam)) return
      this.selectedExam = exam
      try {
        localStorage.setItem(EXAM_STORAGE_KEY, exam)
      } catch {
        // localStorage が使えない環境では、選択を保存せずに続行する
      }
    },
  },
})
