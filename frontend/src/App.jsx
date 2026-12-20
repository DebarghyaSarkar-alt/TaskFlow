
import { useState } from "react";
import "./App.css";

const API_URL = "https://taskflow-backend-h1w1.onrender.com";

function App() {
  const [page, setPage] = useState("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");

  // REGISTER
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("Creating account...");

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setOtp("");
        setPage("otp");
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  // VERIFY SIGNUP OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setMessage("Verifying OTP...");

    try {
      const response = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setOtp("");
        setPage("login");
        setMessage("Email verified! Please login.");
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  // FORGOT PASSWORD
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage("Sending reset OTP...");

    try {
      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setOtp("");
        setNewPassword("");
        setPage("reset");
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("Resetting password...");

    try {
      const response = await fetch(
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword }),
        }
      );

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setOtp("");
        setNewPassword("");
        setPassword("");
        setPage("login");
        setMessage("Password reset successful! Please login.");
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  // GET TASKS
  const fetchTasks = async (token) => {
    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(data);
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Could not load tasks.");
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("Logging in...");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setName(data.user.name);
        await fetchTasks(data.token);
        setPage("dashboard");
        setMessage("");
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  // ADD TASK
  const handleAddTask = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskTitle,
          description: taskDescription,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTasks((prevTasks) => [data, ...prevTasks]);
        setTaskTitle("");
        setTaskDescription("");
        setMessage("Task added successfully!");
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Could not add task.");
    }
  };

  // DELETE TASK
  const handleDeleteTask = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setTasks((prevTasks) =>
          prevTasks.filter((task) => task._id !== id)
        );
        setMessage("Task deleted successfully!");
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Could not delete task.");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setTasks([]);
    setName("");
    setPassword("");
    setTaskTitle("");
    setTaskDescription("");
    setPage("login");
    setMessage("Logged out successfully!");
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h1>TaskFlow</h1>
        <p className="subtitle">
          Organize your work. Simplify your life.
        </p>

        {/* SIGNUP */}
        {page === "signup" && (
          <>
            <h2>Create Account</h2>
            <p className="description">Sign up to get started</p>

            <form onSubmit={handleRegister}>
              <label>Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit">Create Account</button>
            </form>

            <p className="footer-text">
              Already have an account?{" "}
              <span onClick={() => { setPage("login"); setMessage(""); }}>
                Login
              </span>
            </p>
          </>
        )}

        {/* SIGNUP OTP */}
        {page === "otp" && (
          <>
            <h2>Verify Your Email</h2>
            <p className="description">OTP sent to {email}</p>

            <form onSubmit={handleVerifyOTP}>
              <label>6-Digit OTP</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength="6"
                required
              />

              <button type="submit">Verify Email</button>
            </form>
          </>
        )}

        {/* LOGIN */}
        {page === "login" && (
          <>
            <h2>Welcome Back</h2>
            <p className="description">Login to your account</p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit">Login</button>
            </form>

            <p className="footer-text">
              <span onClick={() => { setPage("forgot"); setMessage(""); }}>
                Forgot Password?
              </span>
            </p>

            <p className="footer-text">
              Don't have an account?{" "}
              <span onClick={() => { setPage("signup"); setMessage(""); }}>
                Sign Up
              </span>
            </p>
          </>
        )}

        {/* FORGOT PASSWORD */}
        {page === "forgot" && (
          <>
            <h2>Forgot Password?</h2>
            <p className="description">
              Enter your registered email to receive a reset OTP.
            </p>

            <form onSubmit={handleForgotPassword}>
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button type="submit">Send OTP</button>
            </form>

            <p className="footer-text">
              <span onClick={() => { setPage("login"); setMessage(""); }}>
                Back to Login
              </span>
            </p>
          </>
        )}

        {/* RESET PASSWORD */}
        {page === "reset" && (
          <>
            <h2>Reset Password</h2>
            <p className="description">
              Enter the OTP sent to {email} and choose a new password.
            </p>

            <form onSubmit={handleResetPassword}>
              <label>6-Digit OTP</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength="6"
                required
              />

              <label>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="6"
                required
              />

              <button type="submit">Reset Password</button>
            </form>

            <p className="footer-text">
              <span onClick={() => { setPage("forgot"); setMessage(""); }}>
                Send OTP Again
              </span>
            </p>
          </>
        )}

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <div className="dashboard">
            <h2>Welcome, {name}!</h2>
            <p className="description">Manage your tasks here.</p>

            <form onSubmit={handleAddTask}>
              <label>Task Title</label>
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Enter task title"
                required
              />

              <label>Description</label>
              <input
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="Enter task description"
              />

              <button type="submit">Add Task</button>
            </form>

            <h2 className="task-heading">
              My Tasks ({tasks.length})
            </h2>

            {tasks.length === 0 ? (
              <p className="description">
                No tasks yet. Add your first task!
              </p>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <div className="task-item" key={task._id}>
                    <div>
                      <h3>{task.title}</h3>
                      <p>{task.description}</p>
                    </div>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDeleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              style={{ marginTop: "25px" }}
            >
              Logout
            </button>
          </div>
        )}

        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}

export default App;
