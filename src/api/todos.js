// 프로젝트 루트의 .env 에서 VITE_API_BASE_URL 읽음
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://vibe-todo-backend1-6550e9257614.herokuapp.com/todos'

export async function fetchTodos() {
  const res = await fetch(API_BASE)
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const msg = data.error || (res.status === 500 ? '백엔드 서버 오류(500). MongoDB 연결 등을 확인하세요.' : '할일 목록을 불러올 수 없습니다.')
    throw new Error(msg)
  }
  return res.json()
}

export async function createTodo(title) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || '할일 추가에 실패했습니다.')
  }
  return res.json()
}

export async function updateTodo(id, { title, completed }) {
  const body = {}
  if (title !== undefined) body.title = title
  if (completed !== undefined) body.completed = completed
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || '할일 수정에 실패했습니다.')
  }
  return res.json()
}

export async function deleteTodo(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || '할일 삭제에 실패했습니다.')
  }
  return res.json()
}
