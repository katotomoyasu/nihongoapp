<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { examOf, useQuestionsStore } from '../stores/questions'
import { useProgressStore } from '../stores/progress'
import { extractWeakQuestionIds } from '../utils/weakPoint'
import { QUIZ_SESSION_SIZE_OPTIONS, QUIZ_SESSION_SIZE_DEFAULT } from '../utils/constants'

const router = useRouter()
const questionsStore = useQuestionsStore()
const progressStore = useProgressStore()

const selectedCategory = ref('')
const sessionSize = ref(QUIZ_SESSION_SIZE_DEFAULT)

const weakCount = computed(
  () =>
    extractWeakQuestionIds(progressStore.data.records).filter((id) => {
      const q = questionsStore.byId(id)
      return !!q && examOf(q) === questionsStore.selectedExam
    }).length,
)

function changeExam(exam: string) {
  questionsStore.selectExam(exam)
  selectedCategory.value = ''
}

function startAll() {
  router.push({ path: '/quiz', query: { mode: 'all', count: String(sessionSize.value) } })
}

function startCategory() {
  if (!selectedCategory.value) return
  router.push({
    path: '/quiz',
    query: { mode: 'category', category: selectedCategory.value, count: String(sessionSize.value) },
  })
}

function startWeak() {
  router.push({ path: '/quiz', query: { mode: 'review_wrong', count: String(sessionSize.value) } })
}
</script>

<template>
  <section>
    <div v-if="questionsStore.exams.length > 1" class="exam-tabs" role="tablist" aria-label="資格の切り替え">
      <button
        v-for="e in questionsStore.exams"
        :key="e"
        type="button"
        role="tab"
        :aria-selected="questionsStore.selectedExam === e"
        :class="{ active: questionsStore.selectedExam === e }"
        @click="changeExam(e)"
      >
        {{ e }}
      </button>
    </div>

    <h1>演習モードを選択</h1>
    <p>{{ questionsStore.selectedExam }}：全{{ questionsStore.current.length }}問</p>

    <div class="session-size">
      <span class="session-size-label">出題数</span>
      <div class="session-size-buttons">
        <button
          v-for="n in QUIZ_SESSION_SIZE_OPTIONS"
          :key="n"
          type="button"
          :class="{ active: sessionSize === n }"
          @click="sessionSize = n"
        >
          {{ n }}問
        </button>
      </div>
    </div>

    <div class="mode-card">
      <h2>全範囲演習</h2>
      <p>未回答・間違えたことがある問題を優先しつつ出題します。</p>
      <button @click="startAll">開始する</button>
    </div>

    <div class="mode-card">
      <h2>カテゴリ別演習</h2>
      <select v-model="selectedCategory">
        <option value="" disabled>カテゴリを選択</option>
        <option v-for="c in questionsStore.categories" :key="c" :value="c">{{ c }}</option>
      </select>
      <button :disabled="!selectedCategory" @click="startCategory">開始する</button>
    </div>

    <div class="mode-card">
      <h2>苦手克服モード</h2>
      <p v-if="weakCount === 0">まだ苦手な問題はありません。演習を進めるとここに表示されます。</p>
      <p v-else>苦手な問題が {{ weakCount }} 問あります。</p>
      <button :disabled="weakCount === 0" @click="startWeak">開始する</button>
    </div>
  </section>
</template>

<style scoped>
.exam-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #e2e2e2;
}
.exam-tabs button {
  margin-top: 0;
  border: none;
  background: transparent;
  padding: 0.5rem 1.1rem;
  cursor: pointer;
  font-weight: 600;
  color: #666;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
}
.exam-tabs button.active {
  color: #1976d2;
  border-bottom-color: #42a5f5;
}
.session-size {
  margin-bottom: 1rem;
}
.session-size-label {
  display: block;
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.35rem;
}
.session-size-buttons {
  display: flex;
  gap: 0.5rem;
}
.session-size-buttons button {
  margin-top: 0;
  border: 1px solid #e2e2e2;
  background: #fff;
  border-radius: 6px;
  padding: 0.35rem 0.9rem;
  cursor: pointer;
}
.session-size-buttons button.active {
  background: #42a5f5;
  border-color: #42a5f5;
  color: #fff;
}
.mode-card {
  border: 1px solid #e2e2e2;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.mode-card h2 {
  margin-top: 0;
  font-size: 1.1rem;
}
button {
  margin-top: 0.5rem;
}
select {
  display: block;
  margin-bottom: 0.5rem;
}
</style>
