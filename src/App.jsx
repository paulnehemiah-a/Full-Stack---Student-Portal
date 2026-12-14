import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/students";

const COURSES = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Mechanical Engineering",
  "Business Administration",
];

const EMPTY_FORM = {
  name: "",
  email: "",
  course: COURSES[0],
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch students from MongoDB
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load students when React starts
  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // Add or Update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();

    if (!name || !email) {
      setError("Enter name and email.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          name,
          email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      await fetchStudents();

      setForm(EMPTY_FORM);
      setEditingId(null);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setEditingId(student._id);

    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    setError("");
  };

  // Delete student
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      await fetchStudents();

      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  // Search students
  const visible = students.filter((s) =>
    `${s.name} ${s.email} ${s.course}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Student Management</h1>
        <p>
          {students.length} {students.length === 1 ? "student" : "students"}{" "}
          enrolled
        </p>
      </header>

      <main className="layout">
        <form className="panel form" onSubmit={handleSubmit} noValidate>
          <h2>{editingId ? "Edit student" : "Add student"}</h2>

          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full name"
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
          />

          <label htmlFor="course">Course</label>
          <select
            id="course"
            name="course"
            value={form.course}
            onChange={handleChange}
          >
            {COURSES.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <div className="actions">
            <button type="submit" className="btn primary">
              {editingId ? "Save changes" : "Add student"}
            </button>

            {editingId && (
              <button type="button" className="btn" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className="panel list">
          <input
            className="search"
            type="search"
            placeholder="Search by name, email or course"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search students"
          />

          {loading ? (
            <p className="empty">Loading students...</p>
          ) : visible.length === 0 ? (
            <p className="empty">
              {students.length === 0
                ? "No students yet. Add the first one."
                : "No students match your search."}
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visible.map((s) => (
                    <tr key={s._id}>
                      <td>{s.name}</td>
                      <td>{s.email}</td>
                      <td>{s.course}</td>

                      <td className="row-actions">
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => handleEdit(s)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn small danger"
                          onClick={() => handleDelete(s._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
