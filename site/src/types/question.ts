export interface Question {
  id: string
  no: number
  /** 資格名。未設定の問題は「日本語教師」として扱う */
  exam?: string
  category: string
  subcategory: string
  difficulty: 1 | 2 | 3
  text: string
  choices: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
  source?: string
}

export interface QuestionBank {
  version: string
  questions: Question[]
}
