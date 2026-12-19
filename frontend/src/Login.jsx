import { useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function Login({ onLoginSuccess }) {
  const [step, setStep] = useState("login");

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");

  const [userId, setUserId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phoneNumber, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        return setError(data.error || "Ro'yxatdan o'tishda xatolik yuz berdi.");
      }

      setUserId(data.userId);
      setMessage(data.message);
      setStep("profile_setup");
    } catch {
      setError("Server bilan bog'lanib bo'lmadi.");
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_URL}/users/${userId}/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age, weight }),
      });
      const data = await res.json();

      if (!res.ok) {
        return setError(data.error || "Ma'lumotlarni saqlashda xatolik yuz berdi.");
      }

      setMessage("Ma'lumotlar saqlandi! Endi tizimga kiring.");
      setStep("login");
    } catch {
      setError("Server bilan bog'lanib bo'lmadi.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        return setError(data.error || "Login yoki parol noto'g'ri.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch {
      setError("Server bilan bog'lanib bo'lmadi.");
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>CAR SERVER</h2>

      {error && <p style={styles.error}>{error}</p>}
      {message && <p style={styles.success}>{message}</p>}

      {step === "login" && (
        <form onSubmit={handleLogin} style={styles.form}>
          <h3 style={styles.subtitle}>Tizimga kirish</h3>
          <input
            style={styles.input}
            placeholder="Foydalanuvchi nomi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Parol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button style={styles.button} type="submit">Kirish</button>
          <p style={styles.linkText}>
            Akkauntingiz yo'qmi?{" "}
            <span
              style={styles.link}
              onClick={() => {
                setError("");
                setMessage("");
                setStep("register");
              }}
            >
              Ro'yxatdan o'tish
            </span>
          </p>
        </form>
      )}

      {step === "register" && (
        <form onSubmit={handleRegister} style={styles.form}>
          <h3 style={styles.subtitle}>Ro'yxatdan o'tish</h3>
          <input
            style={styles.input}
            placeholder="Foydalanuvchi nomi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            style={styles.input}
            placeholder="Telefon raqam (+998...)"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Parol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button style={styles.button} type="submit">Davom etish</button>
          <p style={styles.linkText}>
            Akkauntingiz bormi?{" "}
            <span
              style={styles.link}
              onClick={() => {
                setError("");
                setMessage("");
                setStep("login");
              }}
            >
              Kirish
            </span>
          </p>
        </form>
      )}

      {step === "profile_setup" && (
        <form onSubmit={handleProfileSave} style={styles.form}>
          <h3 style={styles.subtitle}>Mijoz ma'lumotlari</h3>
          <input
            style={styles.input}
            type="number"
            placeholder="Yoshingiz"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
          <input
            style={styles.input}
            type="number"
            step="0.1"
            placeholder="Vazningiz (kg)"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            required
          />
          <button style={styles.button} type="submit">Saqlash</button>
        </form>
      )}
    </div>
  );
}

const styles = {
  card: {
    width: "100%",
    maxWidth: "380px",
    backgroundColor: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  title: { textAlign: "center", marginBottom: "12px", color: "#111827" },
  subtitle: { margin: "0 0 4px 0", color: "#374151", fontSize: "18px" },
  form: { display: "flex", flexDirection: "column", gap: "12px" },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
  },
  button: {
    padding: "11px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "15px",
    cursor: "pointer",
  },
  error: {
    color: "#dc2626",
    backgroundColor: "#fef2f2",
    padding: "8px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    textAlign: "center",
  },
  success: {
    color: "#16a34a",
    backgroundColor: "#f0fdf4",
    padding: "8px 12px",
    borderRadius: "6px",
    fontSize: "14px",
    textAlign: "center",
  },
  linkText: { fontSize: "14px", textAlign: "center", marginTop: "4px" },
  link: { color: "#2563eb", cursor: "pointer", fontWeight: "bold" },
};