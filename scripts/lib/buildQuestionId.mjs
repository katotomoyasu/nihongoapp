const DIFFICULTY_MAP = { '★': 1, '★★': 2, '★★★': 3 }
const ANSWER_INDEX = { A: 0, B: 1, C: 2, D: 3 }

export function difficultyToNumber(mark) {
  return DIFFICULTY_MAP[mark] ?? null
}

export function answerLetterToIndex(letter) {
  return ANSWER_INDEX[letter] ?? null
}

/**
 * カテゴリ情報を解決する。科目キー（「科目9」「G101」など）で category-master.json を引き、
 * 資格名・大分類名・カテゴリスラッグ・中分類スラッグを返す。未登録の場合は null。
 * exam は category-master.json のエントリに指定した場合のみ返す（未指定は日本語教師として扱う）。
 */
export function resolveCategory(categoryMaster, subjectKey, subcategoryRaw) {
  const entry = categoryMaster[subjectKey]
  if (!entry) return null
  const subcategorySlug = entry.subcategories?.[subcategoryRaw]
  if (!subcategorySlug) return null
  return {
    ...(entry.exam ? { exam: entry.exam } : {}),
    category: entry.category,
    categorySlug: entry.categorySlug,
    subcategory: subcategoryRaw,
    subcategorySlug,
  }
}

export function buildQuestionId(categorySlug, subcategorySlug, no) {
  return `${categorySlug}-${subcategorySlug}-${String(no).padStart(3, '0')}`
}
