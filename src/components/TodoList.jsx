import React, { useEffect, useState } from "react";

const USER = "damloop";
const API = "https://playground.4geeks.com/todo";

export default function TodoList() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createUser = async () => {
    try {
      const resp = await fetch(`${API}/users/${USER}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([])
      });

      if (!resp.ok && resp.status !== 409) {
        throw new Error("No se pudo crear el usuario");
      }
    } catch (err) {
      console.warn("Usuario ya existe o no se pudo crear");
    }
  };

  const getTasks = async () => {
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch(`${API}/todos/${USER}`);
      if (!resp.ok) throw new Error("Error al cargar tareas");

      const data = await resp.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await createUser();
      await getTasks();
    };
    init();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    const label = input.trim();
    if (!label) return;

    const newTask = { label, is_done: false };

    setLoading(true);
    setError(null);

    try {
      const resp = await fetch(`${API}/todos/${USER}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask)
      });

      if (!resp.ok) throw new Error("No se pudo añadir la tarea");

      const created = await resp.json();
      setTasks((prev) => [...prev, created]);
      setInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch(`${API}/todos/${id}`, {
        method: "DELETE"
      });

      if (!resp.ok) throw new Error("No se pudo eliminar la tarea");

      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearAll = async () => {
    if (tasks.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      await Promise.all(
        tasks.map((t) =>
          fetch(`${API}/todos/${t.id}`, { method: "DELETE" })
        )
      );
      setTasks([]);
    } catch (err) {
      setError("Error al borrar todas las tareas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="todo-container">
      <h1>Todo List + Fetch</h1>

      <form onSubmit={addTask} className="todo-form">
        <input
          type="text"
          placeholder="Añadir tarea..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Agregar</button>
      </form>

      {loading && <p>Cargando...</p>}
      {error && <p className="error">{error}</p>}

      <ul className="todo-list">
        {tasks.map((task) => (
          <li key={task.id}>
            <span>{task.label}</span>
            <button onClick={() => deleteTask(task.id)}>❌</button>
          </li>
        ))}
      </ul>

      <div className="todo-footer">
        <span>{tasks.length} tareas</span>
        <button onClick={clearAll}>Borrar todas</button>
      </div>
    </div>
  );
}
