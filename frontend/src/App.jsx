import { useState } from "react";
import Login from "./login.jsx";
import Categories from "./Categories.jsx";
import Workouts from "./Workouts.jsx";
import Exercise from "./Exercise.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState("categories");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    age: "",
    weight: "",
  });

  const colors = darkMode
    ? {
        page: "#10151d",
        navbar: "#151c26",
        card: "#1c2633",
        smallCard: "#151c26",
        text: "#f1f5f9",
        secondary: "#a6b2c2",
        border: "#303d4d",
        accent: "#14b8a6",
      }
    : {
        page: "#f4f7fa",
        navbar: "#ffffff",
        card: "#ffffff",
        smallCard: "#f0f4f7",
        text: "#202b38",
        secondary: "#687789",
        border: "#e1e8ef",
        accent: "#0d9488",
      };

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  const saveProfile = async () => {
    if (
      profileData.age === "" ||
      profileData.weight === "" ||
      Number(profileData.age) <= 0 ||
      Number(profileData.weight) <= 0
    ) {
      alert("Yosh va vaznni to'g'ri kiriting!");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/users/${user.id}/profile`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(profileData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Saqlashda xatolik yuz berdi!");
        return;
      }

      const updatedUser = { ...user, ...data.user };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setIsEditingProfile(false);
      alert("Ma'lumotlar muvaffaqiyatli saqlandi!");
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }
  };

  const openProfileEdit = () => {
    setProfileData({
      age: user.age ?? "",
      weight: user.weight ?? "",
    });
    setIsEditingProfile(true);
  };

  const cancelProfileEdit = () => {
    setIsEditingProfile(false);
    setProfileData({
      age: user.age ?? "",
      weight: user.weight ?? "",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setActiveTab("categories");
    setSelectedCategory(null);
    setSelectedExercise(null);
  };

  if (!user) {
    return (
      <div style={styles.authScreen}>
        <Login
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setActiveTab("categories");
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...styles.page,
        backgroundColor: colors.page,
        color: colors.text,
      }}
    >
      <header
        style={{
          ...styles.navbar,
          backgroundColor: colors.navbar,
          borderColor: colors.border,
        }}
      >
        <div style={styles.navInner}>
          <div
            style={{ ...styles.logo, color: colors.text }}
            onClick={() => setActiveTab("categories")}
          >
            <span style={{ color: colors.accent }}>●</span>
            CAR SERVER
          </div>

          <nav style={styles.navLinks}>
            <button
              onClick={() => setActiveTab("categories")}
              style={{
                ...styles.navItem,
                color:
                  activeTab === "categories" ? "#fff" : colors.secondary,
                backgroundColor:
                  activeTab === "categories" ? colors.accent : "transparent",
              }}
            >
              Xizmatlar
            </button>

            <button
              onClick={() => setActiveTab("workouts")}
              style={{
                ...styles.navItem,
                color: activeTab === "workouts" ? "#fff" : colors.secondary,
                backgroundColor:
                  activeTab === "workouts" ? colors.accent : "transparent",
              }}
            >
              Buyurtmalar
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              style={{
                ...styles.navItem,
                color: activeTab === "profile" ? "#fff" : colors.secondary,
                backgroundColor:
                  activeTab === "profile" ? colors.accent : "transparent",
              }}
            >
              Profil
            </button>

            <button
              onClick={toggleTheme}
              style={{
                ...styles.themeButton,
                backgroundColor: darkMode ? "#293747" : "#e8f1f2",
                color: darkMode ? "#facc15" : "#0d9488",
                borderColor: colors.border,
              }}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          </nav>

          <div style={styles.navRight}>
            <span style={{ color: colors.secondary }}>{user.name}</span>
            <button style={styles.logoutBtn} onClick={handleLogout}>
              Chiqish
            </button>
          </div>
        </div>
      </header>

      {activeTab === "categories" && (
        <Categories
          darkMode={darkMode}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setSelectedExercise(null);
            setActiveTab("exercises");
          }}
        />
      )}

      {activeTab === "exercises" && (
        <div>
          <button
            onClick={() => setActiveTab("categories")}
            style={{
              ...styles.backBtn,
              color: colors.accent,
            }}
          >
            ← Xizmatlarga qaytish
          </button>

          <Exercise
            selectedCategory={selectedCategory}
            darkMode={darkMode}
            onSelectExercise={(exercise) => {
              setSelectedExercise(exercise);
              setActiveTab("workouts");
            }}
          />
        </div>
      )}

      {activeTab === "workouts" && (
        <Workouts
          user={user}
          selectedCategory={selectedCategory}
          selectedExercise={selectedExercise}
          darkMode={darkMode}
        />
      )}

      {activeTab === "profile" && (
        <main style={styles.section}>
          <div style={styles.container}>
            <h1 style={{ color: colors.text }}>Shaxsiy profil</h1>
            <p style={{ color: colors.secondary }}>
              Mijoz hisobi ma'lumotlari
            </p>

            <div
              style={{
                ...styles.profileCard,
                backgroundColor: colors.card,
                borderColor: colors.border,
              }}
            >
              <div style={styles.profileTop}>
                <div>
                  <h2 style={{ color: colors.text }}>{user.name}</h2>
                  <p style={{ color: colors.secondary }}>Mijoz profili</p>
                </div>

                {!isEditingProfile && (
                  <button
                    onClick={openProfileEdit}
                    style={{
                      ...styles.editBtn,
                      backgroundColor: colors.accent,
                    }}
                  >
                    ✎ Tahrirlash
                  </button>
                )}
              </div>

              <div style={styles.statsGrid}>
                {["age", "weight"].map((field) => (
                  <div
                    key={field}
                    style={{
                      ...styles.statBox,
                      backgroundColor: colors.smallCard,
                      borderColor: colors.border,
                    }}
                  >
                    <span style={styles.statLabel}>
                      {field === "age" ? "YOSH" : "VAZN"}
                    </span>

                    {isEditingProfile ? (
                      <input
                        type="number"
                        min="1"
                        step={field === "weight" ? "0.1" : "1"}
                        value={profileData[field]}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            [field]: e.target.value,
                          })
                        }
                        style={{
                          ...styles.profileInput,
                          backgroundColor: colors.card,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                      />
                    ) : (
                      <span style={{ color: colors.text }}>
                        {user[field] ?? "-"} {field === "age" ? "yosh" : "kg"}
                      </span>
                    )}
                  </div>
                ))}

                <div style={styles.statBox}>
                  <span style={styles.statLabel}>TELEFON</span>
                  <span style={{ color: colors.text }}>
                    {user.phoneNumber || "-"}
                  </span>
                </div>

                <div style={styles.statBox}>
                  <span style={styles.statLabel}>EMAIL</span>
                  <span style={{ color: colors.text }}>
                    {user.email || "-"}
                  </span>
                </div>
              </div>

              {isEditingProfile && (
                <div style={styles.profileActions}>
                  <button
                    onClick={saveProfile}
                    style={{
                      ...styles.saveBtn,
                      backgroundColor: colors.accent,
                    }}
                  >
                    Saqlash
                  </button>

                  <button
                    onClick={cancelProfileEdit}
                    style={styles.cancelBtn}
                  >
                    Bekor qilish
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

const styles = {
  authScreen: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111827",
    padding: "16px",
  },
  page: {
    minHeight: "100vh",
    width: "100%",
  },
  navbar: {
    width: "100%",
    borderBottom: "1px solid",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  navInner: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "14px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "20px",
    fontWeight: "900",
    cursor: "pointer",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  navItem: {
    border: "none",
    fontSize: "14px",
    fontWeight: "600",
    padding: "9px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  themeButton: {
    width: "40px",
    height: "40px",
    border: "1px solid",
    borderRadius: "50%",
    fontSize: "19px",
    cursor: "pointer",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  logoutBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #64748b",
    backgroundColor: "transparent",
    color: "#64748b",
    cursor: "pointer",
  },
  backBtn: {
    margin: "20px 24px 0",
    border: "none",
    background: "transparent",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px",
  },
  section: {
    padding: "30px 0",
  },
  profileCard: {
    maxWidth: "760px",
    border: "1px solid",
    borderRadius: "18px",
    padding: "30px",
    marginTop: "25px",
  },
  profileTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "22px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  statBox: {
    border: "1px solid",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  statLabel: {
    fontSize: "11px",
    color: "#8493a5",
    fontWeight: "bold",
  },
  profileInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px",
    border: "1px solid",
    borderRadius: "8px",
    fontSize: "16px",
  },
  editBtn: {
    padding: "11px 18px",
    border: "none",
    borderRadius: "9px",
    color: "#fff",
    cursor: "pointer",
  },
  profileActions: {
    display: "flex",
    gap: "12px",
    marginTop: "24px",
  },
  saveBtn: {
    padding: "12px 24px",
    border: "none",
    borderRadius: "9px",
    color: "#fff",
    cursor: "pointer",
  },
  cancelBtn: {
    padding: "12px 24px",
    border: "1px solid #64748b",
    borderRadius: "9px",
    backgroundColor: "transparent",
    cursor: "pointer",
  },
};