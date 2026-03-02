import { useState, useEffect } from 'react'
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api/todos'
import './App.css'

function App() {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')

  const loadTodos = async () => {
    try {
      setError('')
      const data = await fetchTodos()
      setTodos(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTodos()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    try {
      const todo = await createTodo(title)
      setTodos((prev) => [todo, ...prev])
      setNewTitle('')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggle = async (todo) => {
    try {
      const updated = await updateTodo(todo._id, { completed: !todo.completed })
      setTodos((prev) => prev.map((t) => (t._id === todo._id ? updated : t)))
    } catch (err) {
      setError(err.message)
    }
  }

  const startEdit = (todo) => {
    setEditingId(todo._id)
    setEditTitle(todo.title)
  }

  const handleSaveEdit = async () => {
    if (!editingId) return
    const title = editTitle.trim()
    if (!title) {
      setEditingId(null)
      return
    }
    try {
      const updated = await updateTodo(editingId, { title })
      setTodos((prev) => prev.map((t) => (t._id === editingId ? updated : t)))
      setEditingId(null)
      setEditTitle('')
    } catch (err) {
      setError(err.message)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }

  const handleDelete = async (id) => {
    if (!confirm('정말 삭제할까요?')) return
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <div className="app">불러오는 중...</div>
  if (error && todos.length === 0)
    return (
      <div className="app">
        <p className="error">{error}</p>
        <p className="hint">
          • 백엔드(localhost:5000)가 실행 중인지 확인하세요.<br />
          • 500 에러 시: MongoDB가 실행 중인지, DB 연결 설정이 맞는지 확인하세요.
        </p>
      </div>
    )

  return (
    <div className="app">
      <h1>할일 목록</h1>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="새 할일 입력"
          maxLength={200}
        />
        <button type="submit">추가</button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo._id} className={todo.completed ? 'completed' : ''}>
            {editingId === todo._id ? (
              <div className="edit-row">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit()
                    if (e.key === 'Escape') cancelEdit()
                  }}
                  autoFocus
                />
                <button onClick={handleSaveEdit}>저장</button>
                <button className="cancel" onClick={cancelEdit}>취소</button>
              </div>
            ) : (
              <>
                <input
                  type="checkbox"
                  checked={todo.completed || false}
                  onChange={() => handleToggle(todo)}
                />
                <span className="title" onClick={() => startEdit(todo)}>
                  {todo.title}
                </span>
                <button className="edit" onClick={() => startEdit(todo)}>
                  수정
                </button>
                <button className="delete" onClick={() => handleDelete(todo._id)}>
                  삭제
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      {todos.length === 0 && !loading && (
        <p className="empty">할일이 없습니다. 새로 추가해 보세요.</p>
      )}
    </div>
  )
}

export default App
