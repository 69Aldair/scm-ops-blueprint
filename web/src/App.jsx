import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  async function loadTasks() {
    try {
      const response = await fetch(`${API_URL}/tasks`);
      const result = await response.json();
      setTasks(result.data || []);
    } catch (error) {
      console.error("Error loading tasks:", error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status: "todo" })
      });
      setTitle("");
      await loadTasks();
    } catch (error) {
      console.error("Error creating task:", error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteTask(id) {
    if (!confirm("¿Estás seguro de eliminar esta tarea?")) return;
    try {
      await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });
      await loadTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  }

  async function updateTaskStatus(id, newStatus) {
    try {
      await fetch(`${API_URL}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      await loadTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  }

  async function updateTaskTitle(id, newTitle) {
    if (!newTitle.trim()) return;
    try {
      await fetch(`${API_URL}/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle })
      });
      setEditingId(null);
      await loadTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  }

  function getStatusColor(status) {
    switch(status) {
      case 'done': return { bg: '#4CAF50', text: '✅ Completada' };
      case 'in_progress': return { bg: '#FF9800', text: '⚙️ En progreso' };
      default: return { bg: '#9E9E9E', text: '📝 Pendiente' };
    }
  }

  useEffect(() => { loadTasks(); }, []);

  return (
    <div style={{ 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", 
      padding: "2rem", 
      maxWidth: "900px", 
      margin: "0 auto",
      backgroundColor: "#f5f5f5",
      minHeight: "100vh"
    }}>
      <div style={{
        backgroundColor: "white",
        borderRadius: "12px",
        padding: "2rem",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
      }}>
        <h1 style={{ 
          color: "#333", 
          marginBottom: "1.5rem",
          fontSize: "2rem",
          borderBottom: "3px solid #4CAF50",
          paddingBottom: "0.5rem",
          display: "inline-block"
        }}>
          📋 Plan de operaciones de SCM
        </h1>

        <form onSubmit={handleSubmit} style={{ 
          marginBottom: "2rem",
          display: "flex",
          gap: "10px",
          alignItems: "center"
        }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Escribe una nueva tarea..."
            style={{ 
              padding: "12px 16px",
              fontSize: "16px",
              flex: 1,
              border: "2px solid #e0e0e0",
              borderRadius: "8px",
              outline: "none",
              transition: "border-color 0.3s"
            }}
            onFocus={(e) => e.target.style.borderColor = "#4CAF50"}
            onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
          />
          <button 
            type="submit" 
            style={{ 
              padding: "12px 24px",
              fontSize: "16px",
              backgroundColor: "#4CAF50",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              transition: "background-color 0.3s"
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = "#45a049"}
            onMouseLeave={(e) => e.target.style.backgroundColor = "#4CAF50"}
          >
            {loading ? "Guardando..." : "+ Crear tarea"}
          </button>
        </form>

        <div>
          <h3 style={{ 
            color: "#666", 
            marginBottom: "1rem",
            fontSize: "1.2rem"
          }}>
            Mis tareas ({tasks.length})
          </h3>
          
          {tasks.length === 0 ? (
            <p style={{ textAlign: "center", color: "#999", padding: "2rem" }}>
              🎉 No hay tareas. ¡Crea una para comenzar!
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {tasks.map((t) => {
                const statusStyle = getStatusColor(t.status);
                return (
                  <div key={t.id} style={{ 
                    backgroundColor: "#fafafa",
                    border: "1px solid #e0e0e0",
                    borderRadius: "10px",
                    padding: "1rem",
                    transition: "all 0.3s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "10px"
                  }}>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      {editingId === t.id ? (
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            style={{ 
                              padding: "8px 12px",
                              fontSize: "14px",
                              flex: 1,
                              border: "2px solid #4CAF50",
                              borderRadius: "6px",
                              outline: "none"
                            }}
                            autoFocus
                          />
                          <button 
                            onClick={() => updateTaskTitle(t.id, editTitle)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#4CAF50",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer"
                            }}
                          >
                            💾 Guardar
                          </button>
                          <button 
                            onClick={() => setEditingId(null)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#f44336",
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer"
                            }}
                          >
                            ❌ Cancelar
                          </button>
                        </div>
                      ) : (
                        <div>
                          <strong style={{ fontSize: "16px", color: "#333", display: "block", marginBottom: "8px" }}>
                            {t.title}
                          </strong>
                          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                            <span style={{ 
                              backgroundColor: statusStyle.bg,
                              color: "white",
                              padding: "4px 12px",
                              borderRadius: "20px",
                              fontSize: "12px",
                              fontWeight: "bold",
                              display: "inline-block"
                            }}>
                              {statusStyle.text}
                            </span>
                            <span style={{ 
                              fontSize: "11px", 
                              color: "#999",
                              display: "inline-block"
                            }}>
                              📅 {new Date(t.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {editingId !== t.id && (
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button 
                          onClick={() => {
                            setEditingId(t.id);
                            setEditTitle(t.title);
                          }}
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#2196F3",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px"
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = "#0b7dda"}
                          onMouseLeave={(e) => e.target.style.backgroundColor = "#2196F3"}
                        >
                          ✏️ Editar
                        </button>
                        
                        <select
                          value={t.status}
                          onChange={(e) => updateTaskStatus(t.id, e.target.value)}
                          style={{
                            padding: "8px 12px",
                            fontSize: "14px",
                            border: "2px solid #e0e0e0",
                            borderRadius: "6px",
                            cursor: "pointer",
                            backgroundColor: "white"
                          }}
                        >
                          <option value="todo">📝 Pendiente</option>
                          <option value="in_progress">⚙️ En progreso</option>
                          <option value="done">✅ Completada</option>
                        </select>
                        
                        <button 
                          onClick={() => deleteTask(t.id)}
                          style={{ 
                            backgroundColor: "#f44336", 
                            color: "white", 
                            border: "none",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px"
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = "#da190b"}
                          onMouseLeave={(e) => e.target.style.backgroundColor = "#f44336"}
                        >
                          🗑️ Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;