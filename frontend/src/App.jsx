import { useEffect, useState } from "react";
import EventsPage from "./EventsPage";
import ProfilePage from "./ProfilePage";

const API_BASE = "/api/auth";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,64}$/;

function App() {
  const [activeModal, setActiveModal] = useState(null);
  const [currentPage, setCurrentPage] = useState("events");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});
  const [registerErrors, setRegisterErrors] = useState({});
  const [registerSubmitError, setRegisterSubmitError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("authToken"));
  const [showProfileMenu, setShowProfileMenu] = useState(false);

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

  useEffect(() => {
    const handler = (event) => {
      if (event.detail === "register") {
        openRegister();
        return;
      }
      openLogin();
    };

    window.addEventListener("events-auth-action", handler);
    return () => window.removeEventListener("events-auth-action", handler);
  }, []);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setMessage("");
    }, 5000);

    return () => clearTimeout(timeoutId);
  }, [message]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
    setCurrentPage("events");
    setMessage("Atsijungta sėkmingai");
    // Dispatch event to notify EventsPage to refresh favorites
    window.dispatchEvent(new Event("auth-state-changed"));
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    // Dispatch event to notify EventsPage to refresh favorites
    window.dispatchEvent(new Event("auth-state-changed"));
  };

  const openLogin = () => {
    setMessage("");
    setLoginErrors({});
    setActiveModal("login");
  };

  const openRegister = () => {
    setMessage("");
    setIsVerifying(false);
    setRegisterErrors({});
    setRegisterSubmitError("");
    setActiveModal("register");
  };

  const closeModal = () => {
    setActiveModal(null);
    setLoading(false);
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
    setLoginErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
    setRegisterErrors((prev) => ({ ...prev, [name]: "" }));
    setRegisterSubmitError("");
  };

  const validateLoginForm = () => {
    const nextErrors = {};

    if (!loginForm.email.trim()) {
      nextErrors.email = "Šis laukas yra privalomas";
    } else if (!EMAIL_REGEX.test(loginForm.email)) {
      nextErrors.email = "Neteisingas el. pašto formatas";
    }

    if (!loginForm.password) {
      nextErrors.password = "1";
      if (!nextErrors.email) {
        nextErrors.email = "Šis laukas yra privalomas";
      }
    }

    return nextErrors;
  };

  const validateRegisterForm = () => {
    const nextErrors = {};

    if (!registerForm.firstName.trim()) {
      nextErrors.firstName = "Šis laukas yra privalomas";
    }

    if (!registerForm.lastName.trim()) {
      nextErrors.lastName = "Šis laukas yra privalomas";
    }

    if (!registerForm.email.trim()) {
      nextErrors.email = "Šis laukas yra privalomas";
    } else if (!EMAIL_REGEX.test(registerForm.email)) {
      nextErrors.email = "Neteisingas el. pašto formatas";
    }

    if (!registerForm.password) {
      nextErrors.password = "Šis laukas yra privalomas";
    } else if (!PASSWORD_REGEX.test(registerForm.password)) {
      nextErrors.password = "Netinkamas slaptažodis";
    }

    if (!registerForm.confirmPassword) {
      nextErrors.confirmPassword = "Šis laukas yra privalomas";
    } else if (registerForm.password !== registerForm.confirmPassword) {
      nextErrors.confirmPassword = "Slaptažodžiai nesutampa";
    }

    return nextErrors;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateLoginForm();
    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      return;
    }

    setLoading(true);
    setLoginErrors({});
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
        let backendError = data.error || "Neteisingi prisijungimo duomenys";
        if (backendError === "Invalid email or password") {
          backendError = "Neteisingas el. pastas arba slaptazodis";
        }
        if (backendError === "Email not verified") {
          backendError = "El. pastas nepatvirtintas";
        }
        setLoginErrors({ email: backendError });
        return;
      }
      if (data.token) {
        localStorage.setItem("authToken", data.token);
        handleLoginSuccess();
      }

      setIsVerifying(false);
      setMessage("Prisijungta sekmingai.");
      closeModal();
    } catch (err) {
      setLoginErrors({ email: err.message || "Ivyko klaida jungiantis" });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterSubmitError("");
    setMessage("");
    const nextErrors = validateRegisterForm();

    if (Object.keys(nextErrors).length > 0) {
      setRegisterErrors(nextErrors);
      setRegisterSubmitError(Object.values(nextErrors)[0]);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        password: registerForm.password,
        confirmPassword: registerForm.confirmPassword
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
        const backendError = data.error || "Registracija nepavyko. Patikrinkite duomenis.";

        if (backendError === "El. pastas jau uzregistruotas") {
          setRegisterErrors((prev) => ({ ...prev, email: backendError }));
        }
        if (backendError === "Netinkamas slaptazodis") {
          setRegisterErrors((prev) => ({ ...prev, password: backendError }));
        }
        if (backendError === "Slaptazodziai nesutampa") {
          setRegisterErrors((prev) => ({ ...prev, confirmPassword: backendError }));
        }
        setRegisterSubmitError(backendError);
        return;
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
      setRegisterSubmitError(err.message || "Ivyko klaida registruojantis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <nav className="nav-buttons">
          <button 
            className={`nav-btn ${currentPage === "events" ? "active" : ""}`}
            onClick={() => setCurrentPage("events")}
          >
            Veiklos
          </button>
        </nav>
        <button
          type="button"
          className="brand-logo"
          aria-label="Grįžti į veiklų sąrašą"
          onClick={() => {
            setCurrentPage("events");
            setShowProfileMenu(false);
          }}
        >
          <span className="brand-feel">Feel</span>
          <span className="brand-heart">♡︎</span>
          <span className="brand-vilnius">ilnius</span>
        </button>
        <div className="auth-buttons">
          {!isAuthenticated ? (
            <button className="login-btn" onClick={openLogin}>
              Prisijungti
            </button>
          ) : (
            <div className="profile-menu-container">
              <button 
                className={`nav-btn profile-btn ${showProfileMenu ? "active" : ""}`}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                title="Mano paskyra"
              >
                👤
              </button>
              {showProfileMenu && (
                <div className="profile-menu">
                  <button 
                    className="profile-menu-item"
                    onClick={() => {
                      setCurrentPage("profile");
                      setShowProfileMenu(false);
                    }}
                  >
                    Mano paskyra
                  </button>
                  <button 
                    className="profile-menu-item logout-item"
                    onClick={handleLogout}
                  >
                    Atsijungti
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="main">
        {currentPage === "events" && <EventsPage />}
        {currentPage === "profile" && isAuthenticated && <ProfilePage />}
      </main>

      {message && <p className="feedback success">{message}</p>}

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
                className={loginErrors.email ? "input-invalid" : ""}
                required
              />
              {loginErrors.email && <span className="field-error">{loginErrors.email}</span>}
            </label>

            <label>
              Slaptazodis
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                className={loginErrors.password ? "input-invalid" : ""}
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
          {registerSubmitError && <p className="modal-error">{registerSubmitError}</p>}
          <form onSubmit={handleRegisterSubmit} className="form">
            <label>
              Vardas
              <input
                type="text"
                name="firstName"
                value={registerForm.firstName}
                onChange={handleRegisterChange}
                className={registerErrors.firstName ? "input-invalid" : ""}
                required
              />
              {registerErrors.firstName && <span className="field-error">{registerErrors.firstName}</span>}
            </label>

            <label>
              Pavarde
              <input
                type="text"
                name="lastName"
                value={registerForm.lastName}
                onChange={handleRegisterChange}
                className={registerErrors.lastName ? "input-invalid" : ""}
                required
              />
              {registerErrors.lastName && <span className="field-error">{registerErrors.lastName}</span>}
            </label>

            <label>
              El. pastas
              <input
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                className={registerErrors.email ? "input-invalid" : ""}
                required
              />
              {registerErrors.email && <span className="field-error">{registerErrors.email}</span>}
            </label>

            <label>
              Slaptazodis
              <input
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                minLength={8}
                maxLength={64}
                className={registerErrors.password ? "input-invalid" : ""}
                required
              />
              {registerErrors.password && <span className="field-error">{registerErrors.password}</span>}
              <p className="password-rules">
                Slaptažodžio reikalavimai: minimalus ilgis 8, maksimalus ilgis 64, bent 1 mažoji raidė,
                bent 1 skaičius, bent 1 specialus simbolis, be tarpų.
              </p>
            </label>

            <label>
              Pakartokite slaptazodi
              <input
                type="password"
                name="confirmPassword"
                value={registerForm.confirmPassword}
                onChange={handleRegisterChange}
                minLength={8}
                maxLength={64}
                className={registerErrors.confirmPassword ? "input-invalid" : ""}
                required
              />
              {registerErrors.confirmPassword && <span className="field-error">{registerErrors.confirmPassword}</span>}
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
