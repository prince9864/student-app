// Frontend-only version: students are saved in this browser (localStorage).
// There is no server, database or real authentication.
const KEY = "students";

const SAMPLE = [
  { _id: "1", name: "Aarav Sharma", rollNumber: "STU101", email: "aarav@example.com", isActive: true,
    marks: [{ subject: "Maths", score: 88 }, { subject: "AI", score: 91 }] },
  { _id: "2", name: "Diya Patel", rollNumber: "STU102", email: "diya@example.com", isActive: true,
    marks: [{ subject: "DBMS", score: 92 }] },
  { _id: "3", name: "Kabir Singh", rollNumber: "STU103", email: "kabir@example.com", isActive: false,
    marks: [{ subject: "Maths", score: 76 }] }
];

let memory = SAMPLE; // used if the browser blocks storage

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || memory;
  } catch {
    return memory;
  }
};

const write = (students) => {
  memory = students;
  try {
    localStorage.setItem(KEY, JSON.stringify(students));
  } catch {
    // keep the in-memory copy
  }
};

// Same error shape the screens already expect
const fail = (message) => {
  const error = new Error(message);
  error.response = { data: { message } };
  throw error;
};

const checkDuplicate = (students, data, ownId) => {
  const others = students.filter((s) => s._id !== ownId);
  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  if (others.some((s) => same(s.rollNumber, data.rollNumber))) fail("Roll number already exists");
  if (others.some((s) => same(s.email, data.email))) fail("Email already exists");
};

export const loginUser = async () => ({ data: { token: "demo" } });

export const getAllStudents = async () => ({ data: read() });

export const createStudent = async (data) => {
  const students = read();
  checkDuplicate(students, data);
  const student = { ...data, _id: String(Date.now()), isActive: true };
  write([student, ...students]);
  return { data: student };
};

export const updateStudent = async (id, data) => {
  const students = read();
  checkDuplicate(students, data, id);
  write(students.map((s) => (s._id === id ? { ...s, ...data } : s)));
  return { data };
};

export const deleteStudent = async (id) => {
  write(read().filter((s) => s._id !== id));
  return {};
};
