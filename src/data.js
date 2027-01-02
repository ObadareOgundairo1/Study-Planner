import { computed, reactive, watch } from 'vue'
import { createSupabaseStore } from './supabaseStore'

const key = 'still-study-planner-v1'
const initial = {
  theme: 'dark', weeklyGoal: 18, activeNav: 'Focus',
  subjects: [
    { id: 'math', name: 'Mathematics', color: '#a78bfa', topics: [{ id: 'm1', name: 'Differentiation', done: true }, { id: 'm2', name: 'Integration', done: false }, { id: 'm3', name: 'Trigonometry', done: false }] },
    { id: 'eng', name: 'English Literature', color: '#f5a97f', topics: [{ id: 'e1', name: 'Macbeth themes', done: true }, { id: 'e2', name: 'Poetry comparison', done: false }] },
    { id: 'cs', name: 'Computer Science', color: '#70c8b0', topics: [{ id: 'c1', name: 'Data structures', done: false }, { id: 'c2', name: 'Algorithms', done: false }] }
  ],
  tasks: [
    { id: 't1', title: 'Complete integration problem set', subjectId: 'math', due: todayPlus(0), priority: 'High', done: false },
    { id: 't2', title: 'Review Macbeth key quotations', subjectId: 'eng', due: todayPlus(1), priority: 'Medium', done: false },
    { id: 't3', title: 'Read through sorting algorithms', subjectId: 'cs', due: todayPlus(2), priority: 'Low', done: false },
    { id: 't4', title: 'Revise differentiation rules', subjectId: 'math', due: todayPlus(0), priority: 'Medium', done: true }
  ],
  exams: [{ id: 'x1', title: 'Mathematics — Paper 1', subjectId: 'math', date: todayPlus(12), type: 'Exam' }, { id: 'x2', title: 'Macbeth essay', subjectId: 'eng', date: todayPlus(5), type: 'Assignment' }],
  sessions: [], assessments: [], schedule: {}, timer: { running: false, seconds: 1500, mode: 'Focus', taskId: 't1' }
}

function todayPlus(days) { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10) }
function load() { try { return { ...initial, ...JSON.parse(localStorage.getItem(key) || '{}') } } catch { return structuredClone(initial) } }
export function usePlanner() {
  const state = reactive(load())
  const cloudStatus = reactive({ status: 'disconnected', error: '' })
  let cloudStore = null
  let saveTimer
  let pendingSave = Promise.resolve()
  watch(state, value => localStorage.setItem(key, JSON.stringify(value)), { deep: true })
  watch(state, () => {
    if (!cloudStore) return
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      const snapshot = JSON.parse(JSON.stringify(state))
      const store = cloudStore
      pendingSave = pendingSave.catch(() => {}).then(() => store.save(snapshot)).then(() => {
        if (cloudStore === store) cloudStatus.status = 'connected'
      }).catch(error => {
        if (cloudStore === store) {
          cloudStatus.status = 'error'
          cloudStatus.error = error.message
        }
      })
    }, 700)
  }, { deep: true })
  async function connectSupabase(client, userId) {
    const store = createSupabaseStore(client, userId)
    cloudStatus.status = 'connecting'
    cloudStatus.error = ''
    try {
      const remote = await store.load()
      if (remote) Object.assign(state, { ...initial, ...remote })
      else await store.save(JSON.parse(JSON.stringify(state)))
      cloudStore = store
      cloudStatus.status = 'connected'
    } catch (error) {
      cloudStatus.status = 'error'
      cloudStatus.error = error.message
      throw error
    }
  }
  function disconnectSupabase() {
    clearTimeout(saveTimer)
    cloudStore = null
    cloudStatus.status = 'disconnected'
    cloudStatus.error = ''
  }
  const today = computed(() => new Date().toISOString().slice(0, 10))
  const priorityTasks = computed(() => state.tasks.filter(t => !t.done && t.due <= today.value).sort((a, b) => a.due.localeCompare(b.due)))
  const todayTasks = computed(() => state.tasks.filter(t => t.due === today.value))
  const subject = id => state.subjects.find(s => s.id === id)
  const todaySessions = computed(() => state.sessions.filter(s => s.date === today.value))
  const todayHours = computed(() => todaySessions.value.reduce((sum, s) => sum + s.minutes, 0) / 60)
  const weekHours = computed(() => { const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7)); const start = monday.toISOString().slice(0, 10); return state.sessions.filter(s => s.date >= start && s.date <= today.value).reduce((sum, s) => sum + s.minutes, 0) / 60 })
  const completedToday = computed(() => todayTasks.value.filter(t => t.done).length)
  const progressToday = computed(() => todayTasks.value.length ? Math.round(completedToday.value / todayTasks.value.length * 100) : 0)
  const streak = computed(() => { const days = new Set(state.sessions.map(s => s.date)); let count = 0; const d = new Date(); while (days.has(d.toISOString().slice(0, 10))) { count++; d.setDate(d.getDate() - 1) } return count })
  function addSession(minutes, subjectId, taskId, kind = 'Focus') { if (!minutes) return; state.sessions.push({ id: crypto.randomUUID(), date: today.value, minutes, subjectId, taskId, kind }) }
  function exportData() { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `still-backup-${today.value}.json`; a.click(); URL.revokeObjectURL(url) }
  function importData(file) { const reader = new FileReader(); reader.onload = () => { try { Object.assign(state, { ...initial, ...JSON.parse(reader.result) }) } catch { window.alert('That file is not a valid Still backup.') } }; reader.readAsText(file) }
  return { state, today, priorityTasks, todayTasks, subject, todaySessions, todayHours, weekHours, completedToday, progressToday, streak, addSession, exportData, importData, cloudStatus, connectSupabase, disconnectSupabase }
}
