import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function Workouts({
  user,
  selectedCategory,
  selectedExercise,
  darkMode,
}) {
  const [workouts, setWorkouts] = useState([]);
  const [day, setDay] = useState("Dushanba");

  const [name, setName] = useState("");
  const [repetitions, setRepetitions] = useState("");

  const [loading, setLoading] = useState(false);

  const colors = {
    background: darkMode ? "#1e293b" : "#ffffff",
    card: darkMode ? "#334155" : "#f8fafc",
    text: darkMode ? "#f8fafc" : "#1e293b",
    secondary: darkMode ? "#cbd5e1" : "#64748b",
    border: darkMode ? "#475569" : "#e2e8f0",
    accent: "#6366f1",
  };

  useEffect(() => {
    if (selectedExercise?.name) {
      setName(selectedExercise.name);
    }
  }, [selectedExercise]);

  const getWorkouts = async () => {
    try {
      const response = await fetch(`${API_URL}/workouts`);
      const data = await response.json();

      if (response.ok) {
        setWorkouts(data.filter((item) => item.userId === user.id));
      }
    } catch (error) {
      alert("Buyurtmalarni yuklashda xatolik!");
    }
  };

  useEffect(() => {
    getWorkouts();
  }, [user.id]);

  const addWorkout = async () => {
    try {
      const response = await fetch(`${API_URL}/workouts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayOfWeek: day,
          userId: user.id,
        }),
      });

      if (response.ok) {
        getWorkouts();
      } else {
        alert("Buyurtma yaratib bo'lmadi!");
      }
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }
  };

  const addExercise = async (workoutId) => {
    if (!selectedCategory?.id) {
      alert("Avval xizmatni tanlang!");
      return;
    }

    if (!name.trim() || !repetitions || Number(repetitions) <= 0) {
      alert("Ish nomi va vaqtini to'g'ri kiriting!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/exercises`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          repetitions: Number(repetitions),
          weight: null,
          workoutId,
          categoryId: selectedCategory.id,
        }),
      });

      if (response.ok) {
        setName("");
        setRepetitions("");
        getWorkouts();
      } else {
        alert("Ish qo'shishda xatolik!");
      }
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }

    setLoading(false);
  };

  const editExercise = async (exercise) => {
    const newRepetitions = prompt(
      "Yangi vaqtni kiriting:",
      exercise.repetitions
    );

    if (newRepetitions === null) return;

    if (!newRepetitions || Number(newRepetitions) <= 0) {
      alert("Vaqtni to'g'ri kiriting!");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/exercises/${exercise.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repetitions: Number(newRepetitions),
          weight: null,
          isCompleted: exercise.isCompleted,
        }),
      });

      if (response.ok) getWorkouts();
      else alert("Tahrirlashda xatolik!");
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }
  };

  const toggleExercise = async (exercise) => {
    try {
      const response = await fetch(`${API_URL}/exercises/${exercise.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repetitions: exercise.repetitions,
          weight: null,
          isCompleted: !exercise.isCompleted,
        }),
      });

      if (response.ok) getWorkouts();
    } catch (error) {
      alert("O'zgartirishda xatolik!");
    }
  };

  const deleteExercise = async (id) => {
    if (!confirm("Ushbu ishni o'chirmoqchimisiz?")) return;

    try {
      const response = await fetch(`${API_URL}/exercises/${id}`, {
        method: "DELETE",
      });

      if (response.ok) getWorkouts();
      else alert("Ishni o'chirib bo'lmadi!");
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }
  };

  const deleteWorkout = async (id) => {
    if (!confirm("Bu buyurtma va uning ishlarini o'chirmoqchimisiz?")) return;

    try {
      const response = await fetch(`${API_URL}/workouts/${id}`, {
        method: "DELETE",
      });

      if (response.ok) getWorkouts();
      else alert("Buyurtmani o'chirib bo'lmadi!");
    } catch (error) {
      alert("Server bilan bog'lanishda xatolik!");
    }
  };

  const buttonStyle = {
    backgroundColor: colors.accent,
    color: "white",
    border: "none",
    padding: "9px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  };

  const inputStyle = {
    padding: "10px",
    borderRadius: "8px",
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.background,
    color: colors.text,
    minWidth: "0",
  };

  return (
    <main style={{ padding: "30px 20px", color: colors.text }}>
      <div style={{ maxWidth: "1000px", margin: "auto" }}>
        <h1>Ta'mirlash buyurtmalari</h1>

        <p style={{ color: colors.secondary }}>
          Xizmat: {selectedCategory?.title || "Tanlanmagan"}
        </p>

        {/* Yangi buyurtma */}
        <div
          style={{
            backgroundColor: colors.card,
            padding: "20px",
            borderRadius: "12px",
            marginBottom: "25px",
          }}
        >
          <h3>Yangi buyurtma</h3>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              style={inputStyle}
            >
              {[
                "Dushanba",
                "Seshanba",
                "Chorshanba",
                "Payshanba",
                "Juma",
                "Shanba",
                "Yakshanba",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <button onClick={addWorkout} style={buttonStyle}>
              + Buyurtma yaratish
            </button>
          </div>
        </div>

        {/* Buyurtmalar */}
        {workouts.length === 0 ? (
          <p style={{ color: colors.secondary }}>
            Hozircha buyurtmalar mavjud emas.
          </p>
        ) : (
          workouts.map((workout) => (
            <div
              key={workout.id}
              style={{
                backgroundColor: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: "12px",
                padding: "20px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <h2>{workout.dayOfWeek}</h2>

                <button
                  onClick={() => deleteWorkout(workout.id)}
                  style={{ ...buttonStyle, backgroundColor: "#dc2626" }}
                >
                  O'chirish
                </button>
              </div>

              {/* Ish qo'shish */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "20px",
                }}
              >
                <input
                  placeholder="Ish nomi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                />

                <input
                  type="number"
                  placeholder="Vaqt (daqiqa)"
                  value={repetitions}
                  onChange={(e) => setRepetitions(e.target.value)}
                  style={inputStyle}
                />

                <button
                  onClick={() => addExercise(workout.id)}
                  disabled={loading}
                  style={buttonStyle}
                >
                  {loading ? "Saqlanmoqda..." : "Ish qo'shish"}
                </button>
              </div>

              {/* Ishlar ro'yxati */}
              {workout.exercises?.length === 0 ? (
                <p style={{ color: colors.secondary }}>
                  Bu buyurtmaga hali ish qo'shilmagan.
                </p>
              ) : (
                workout.exercises?.map((exercise) => (
                  <div
                    key={exercise.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      flexWrap: "wrap",
                      padding: "12px",
                      borderTop: `1px solid ${colors.border}`,
                    }}
                  >
                    <div>
                      <strong>{exercise.name}</strong>

                      <p style={{ margin: "5px 0", color: colors.secondary }}>
                        Vaqt: {exercise.repetitions} daqiqa
                      </p>

                      {exercise.isCompleted && (
                        <span
                          style={{
                            color: "#16a34a",
                            fontSize: "13px",
                            fontWeight: "bold",
                          }}
                        >
                          ✓ Bajarildi
                        </span>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                      <button
                        onClick={() => toggleExercise(exercise)}
                        style={{
                          ...buttonStyle,
                          backgroundColor: exercise.isCompleted
                            ? "#64748b"
                            : "#16a34a",
                        }}
                      >
                        {exercise.isCompleted
                          ? "Qayta belgilash"
                          : "Bajarildi"}
                      </button>

                      <button
                        onClick={() => editExercise(exercise)}
                        style={{ ...buttonStyle, backgroundColor: "#0d9488" }}
                      >
                        Tahrirlash
                      </button>

                      <button
                        onClick={() => deleteExercise(exercise.id)}
                        style={{ ...buttonStyle, backgroundColor: "#dc2626" }}
                      >
                        O'chirish
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ))
        )}
      </div>
    </main>
  );
}