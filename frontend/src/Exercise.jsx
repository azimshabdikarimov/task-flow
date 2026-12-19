import { useState } from "react";

const exercises = [
  // Moy almashtirish
  {
    id: 1,
    name: "Eski moyni to'kish",
    category: "Moy almashtirish",
    description: "Ishlatilgan moyni to'liq to'kish.",
    repetitions: "15 daqiqa",
  },
  {
    id: 2,
    name: "Moy filtrini almashtirish",
    category: "Moy almashtirish",
    description: "Yangi filtr o'rnatish.",
    repetitions: "10 daqiqa",
  },

  // Dvigatel ta'miri
  {
    id: 3,
    name: "GRM kamarini almashtirish",
    category: "Dvigatel ta'miri",
    description: "Kamar va roliklarni almashtirish.",
    repetitions: "2 soat",
  },
  {
    id: 4,
    name: "Shamchalarini almashtirish",
    category: "Dvigatel ta'miri",
    description: "O't oldirish shamchalarini almashtirish.",
    repetitions: "30 daqiqa",
  },

  // Diagnostika
  {
    id: 5,
    name: "Kompyuter diagnostikasi",
    category: "Diagnostika",
    description: "EKU xatolarini o'qish.",
    repetitions: "20 daqiqa",
  },
  {
    id: 6,
    name: "Yurish qismini tekshirish",
    category: "Diagnostika",
    description: "Podveska va rul boshqaruvini ko'rikdan o'tkazish.",
    repetitions: "40 daqiqa",
  },

  // Shinomontaj
  {
    id: 7,
    name: "G'ildiraklarni yechish/o'rnatish",
    category: "Shinomontaj",
    description: "G'ildiraklarni demontaj va montaj qilish.",
    repetitions: "20 daqiqa",
  },
  {
    id: 8,
    name: "Balansirovka",
    category: "Shinomontaj",
    description: "G'ildiraklarni balansirovka qilish.",
    repetitions: "30 daqiqa",
  },

  // Tormoz tizimi
  {
    id: 9,
    name: "Kolodkalarni almashtirish",
    category: "Tormoz tizimi",
    description: "Old va orqa kolodkalarni almashtirish.",
    repetitions: "40 daqiqa",
  },
  {
    id: 10,
    name: "Tormoz suyuqligini almashtirish",
    category: "Tormoz tizimi",
    description: "Suyuqlikni prokachka qilish va almashtirish.",
    repetitions: "30 daqiqa",
  },

  // Elektr jihozlari
  {
    id: 11,
    name: "Akkumulyatorni tekshirish",
    category: "Elektr jihozlari",
    description: "AKB va generatorni test qilish.",
    repetitions: "15 daqiqa",
  },
  {
    id: 12,
    name: "Simlarni ta'mirlash",
    category: "Elektr jihozlari",
    description: "Uzilishlarni topish va bartaraf etish.",
    repetitions: "1 soat",
  },
];

export default function Exercise({ selectedCategory, onSelectExercise, darkMode }) {
  const [selected, setSelected] = useState(null);

  const filteredExercises = exercises.filter(
    (exercise) =>
      exercise.category.trim().toLowerCase() ===
      selectedCategory?.title.trim().toLowerCase()
  );

  const colors = darkMode
    ? {
        card: "#1c2633",
        text: "#f1f5f9",
        secondary: "#a6b2c2",
        border: "#303d4d",
        accent: "#14b8a6",
      }
    : {
        card: "#ffffff",
        text: "#202b38",
        secondary: "#687789",
        border: "#e1e8ef",
        accent: "#0d9488",
      };

  return (
    <div style={{ padding: "25px", maxWidth: "1000px", margin: "auto" }}>
      <h2 style={{ color: colors.text }}>
        {selectedCategory?.title} — ishlar
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
          marginTop: "20px",
        }}
      >
        {filteredExercises.map((exercise) => (
          <div
            key={exercise.id}
            style={{
              background: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: "12px",
              padding: "20px",
              color: colors.text,
            }}
          >
            <h3>{exercise.name}</h3>

            <p style={{ color: colors.secondary }}>
              {exercise.description}
            </p>

            <p style={{ color: colors.secondary }}>
              Vaqt: {exercise.repetitions}
            </p>

            <button
              onClick={() => {
                setSelected(exercise);
                onSelectExercise?.(exercise);
              }}
              style={{
                background: colors.accent,
                color: "white",
                border: "none",
                borderRadius: "7px",
                padding: "9px 16px",
                cursor: "pointer",
              }}
            >
              {selected?.id === exercise.id ? "Tanlandi" : "Tanlash"}
            </button>
          </div>
        ))}
      </div>

      {filteredExercises.length === 0 && (
        <p style={{ color: colors.secondary }}>
          Bu xizmat bo'yicha hozircha ishlar yo'q.
        </p>
      )}
    </div>
  );
}