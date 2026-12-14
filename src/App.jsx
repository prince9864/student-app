import { useEffect, useState } from "react";
import {
  GraduationCap,
  Users,
  BookOpen,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";

import { loginUser, getAllStudents, deleteStudent } from "./services/api";
import AddStudent from "./components/AddStudent";
import EditStudent from "./components/EditStudent";
import "./App.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("accessToken"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("dashboard");
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const loadStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAllStudents();
      setStudents(result.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load students.");

      if (err.response?.status === 401) {
        localStorage.removeItem("accessToken");
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadStudents();
    }
  }, [token]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await loginUser({ email, password });
      const accessToken = result.data.token;

      localStorage.setItem("accessToken", accessToken);
      setToken(accessToken);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    setToken(null);
    setStudents([]);
    setPassword("");
    setEditingStudent(null);
    setActivePage("dashboard");
  };

  const handleDeleteStudent = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${student.name}?`
    );

    if (!confirmed) return;

    try {
      await deleteStudent(student._id);
      await loadStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete student.");
    }
  };

  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase();

    return (
      student.name.toLowerCase().includes(query) ||
      student.rollNumber.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query)
    );
  });

  const totalSubjects = new Set(
    students.flatMap((student) =>
      (student.marks || []).map((mark) => mark.subject)
    )
  ).size;

  if (!token) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="brand-icon">
            <GraduationCap size={34} />
          </div>

          <h1>Student Management</h1>
          <p className="login-subtitle">
            Sign in to manage your student records.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="admin@student.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && <div className="error-message">{error}</div>}

            <button className="primary-button login-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="secure-note">
            <ShieldCheck size={16} />
            Demo: use any email and password
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <GraduationCap size={30} />
          <span>StudentHub</span>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <button
          type="button"
          className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setActivePage("dashboard");
            setError("");
          }}
        >
          <BookOpen size={19} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activePage === "students" ? "active" : ""}`}
          onClick={() => {
            setActivePage("students");
            setError("");
          }}
        >
          <Users size={19} />
          <span>Students</span>
        </button>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="topbar-label">STUDENT MANAGEMENT SYSTEM</p>
            <h2>{activePage === "dashboard" ? "Dashboard" : "Students"}</h2>
          </div>

          <button
            className="refresh-button"
            onClick={loadStudents}
            disabled={loading}
          >
            <RefreshCw size={17} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        {activePage === "dashboard" && (
          <>
            <section className="welcome-section">
              <div>
                <h1>Welcome back, Admin!</h1>
                <p>Here's an overview of your student records.</p>
              </div>

              <button
                className="add-student-button"
                onClick={() => setActivePage("students")}
              >
                <Users size={18} />
                Manage Students
              </button>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <Users size={23} />
                </div>
                <p>Total Students</p>
                <h2>{students.length}</h2>
                <span>Registered records</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <ShieldCheck size={23} />
                </div>
                <p>Active Students</p>
                <h2>{students.filter((student) => student.isActive).length}</h2>
                <span>Currently active</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">
                  <BookOpen size={23} />
                </div>
                <p>Total Subjects</p>
                <h2>{totalSubjects}</h2>
                <span>Across all records</span>
              </div>
            </section>
          </>
        )}

        {activePage === "students" && (
          <>
            <section className="welcome-section">
              <div>
                <h1>Student Records</h1>
                <p>Manage, add, edit and review registered students.</p>
              </div>

              <button
                className="add-student-button"
                onClick={() => setShowAddStudent(true)}
              >
                <Plus size={18} />
                Add Student
              </button>
            </section>

            <section className="table-section">
              <div className="table-header">
                <div>
                  <h2>All Students</h2>
                  <p>View and manage your student records.</p>
                </div>

                <div className="search-box">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll Number</th>
                      <th>Email</th>
                      <th>Marks</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          Loading student records...
                        </td>
                      </tr>
                    ) : filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-state">
                          No student records found.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => (
                        <tr key={student._id}>
                          <td className="student-name">{student.name}</td>
                          <td>{student.rollNumber}</td>
                          <td>{student.email}</td>
                          <td>
                            {student.marks?.length
                              ? student.marks
                                  .map((mark) => `${mark.subject}: ${mark.score}`)
                                  .join(", ")
                              : "No marks"}
                          </td>
                          <td>
                            <span
                              className={`status ${
                                student.isActive
                                  ? "active-status"
                                  : "inactive-status"
                              }`}
                            >
                              {student.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <button
                              className="edit-button"
                              onClick={() => setEditingStudent(student)}
                              title="Edit student"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              className="delete-button"
                              onClick={() => handleDeleteStudent(student)}
                              title="Delete student"
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                Showing {filteredStudents.length} of {students.length} students
              </div>
            </section>
          </>
        )}
      </main>

      {showAddStudent && (
        <AddStudent
          onStudentAdded={async () => {
            await loadStudents();
            setShowAddStudent(false);
          }}
          onClose={() => setShowAddStudent(false)}
        />
      )}

      {editingStudent && (
        <EditStudent
          student={editingStudent}
          onStudentUpdated={async () => {
            await loadStudents();
            setEditingStudent(null);
          }}
          onClose={() => setEditingStudent(null)}
        />
      )}
    </div>
  );
}

export default App;
