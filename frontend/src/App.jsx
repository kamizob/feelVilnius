import { useState } from "react";
import EventsPage from "./EventsPage";

const API_BASE = "/api/auth";

function App() {
  const [activeModal, setActiveModal] = useState(null);
  const [currentPage, setCurrentPage] = useState("home");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });

  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const openLogin = () => {
    setMessage("");
    setError("");
    setActiveModal("login");
  };

  const openRegister = () => {
    setMessage("");
    setError("");
    setIsVerifying(false);
    setActiveModal("register");
  };

  const closeModal = () => {
    setActiveModal(null);
    setLoading(false);
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(loginForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prisijungti nepavyko. Patikrinkite el. pasta ir slaptazodi.");
      }
      if (data.token) {
        localStorage.setItem("authToken", data.token);
      }

      setIsVerifying(false);
      setMessage("Prisijungta sekmingai.");
      closeModal();
    } catch (err) {
      setError(err.message || "Ivyko klaida jungiantis.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (registerForm.password !== registerForm.confirmPassword) {
      setError("Slaptazodziai nesutampa.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        password: registerForm.password
      };

      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registracija nepavyko. Patikrinkite duomenis.");
      }
      
      setIsVerifying(true);
      setActiveModal(null);
      setMessage(data.message || "Registracija sekminga. Patikrinkite el. pasta.");
      setRegisterForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: ""
      });
    } catch (err) {
      setError(err.message || "Ivyko klaida registruojantis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <nav className="nav-buttons">
          <button 
            className={`nav-btn ${currentPage === "home" ? "active" : ""}`}
            onClick={() => setCurrentPage("home")}
          >
            Pagrindinis
          </button>
          <button 
            className={`nav-btn ${currentPage === "events" ? "active" : ""}`}
            onClick={() => setCurrentPage("events")}
          >
            Veiklos
          </button>
        </nav>
        <button className="login-btn" onClick={openLogin}>
          Prisijungti
        </button>
      </header>

      <main className="main">
        {currentPage === "home" && <div />}
        {currentPage === "events" && <EventsPage />}
      </main>

      {message && <p className="feedback success">{message}</p>}
      {error && <p className="feedback error">{error}</p>}

      {(activeModal || isVerifying) && <div className="overlay" onClick={closeModal} />}

      {activeModal === "login" && (
        <div className="modal" role="dialog" aria-modal="true">
          <h2>Prisijungimas</h2>
          <form onSubmit={handleLoginSubmit} className="form">
            <label>
              El. pastas
              <input
                type="email"
                name="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                required
              />
            </label>

            <label>
              Slaptazodis
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                required
              />
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Jungiamasi..." : "Prisijungti"}
            </button>
            <p className="register-hint">
              neturiu paskyros - <button type="button" onClick={openRegister}>registracija</button>
            </p>
          </form>
        </div>
      )}

      {activeModal === "register" && (
        <div className="modal" role="dialog" aria-modal="true">
          <h2>Registracija</h2>
          <form onSubmit={handleRegisterSubmit} className="form">
            <label>
              Vardas
              <input
                type="text"
                name="firstName"
                value={registerForm.firstName}
                onChange={handleRegisterChange}
                required
              />
            </label>

            <label>
              Pavarde
              <input
                type="text"
                name="lastName"
                value={registerForm.lastName}
                onChange={handleRegisterChange}
                required
              />
            </label>

            <label>
              El. pastas
              <input
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                required
              />
            </label>

            <label>
              Slaptazodis
              <input
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                minLength={6}
                required
              />
            </label>

            <label>
              Pakartokite slaptazodi
              <input
                type="password"
                name="confirmPassword"
                value={registerForm.confirmPassword}
                onChange={handleRegisterChange}
                minLength={6}
                required
              />
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Registruojama..." : "Registruotis"}
            </button>
          </form>
        </div>
      )}

      {isVerifying && (
        <div className="modal verification-modal" role="dialog" aria-modal="true">
          <h2>El. pašto patvirtinimas</h2>
          <p className="info-box verification-box">
            Issiunteme laiska i jusu Gmail. Atidarykite laiska ir patvirtinkite paskyra per verifikacijos nuoroda.
          </p>
          <div className="verification-actions">
            <button 
              className="btn-primary" 
              onClick={() => {
                setIsVerifying(false);
                setActiveModal("login");
              }}
            >
              Prisijungti
            </button>
            <button 
              className="btn-secondary" 
              onClick={() => setIsVerifying(false)}
            >
              Uzdaryti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
