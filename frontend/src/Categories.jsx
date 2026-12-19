import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/categories";

const images = {
  "Moy almashtirish":
    "https://images.unsplash.com/photo-1635784063387-ae9b5a4b2f6b?w=900&q=85",
  "Dvigatel ta'miri":
    "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=85",
  "Diagnostika":
    "https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=900&q=85",
  "Shinomontaj":
    "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=900&q=85",
  "Tormoz tizimi":
    "https://images.unsplash.com/photo-1600661653561-629509216228?w=900&q=85",
  "Elektr jihozlari":
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&q=85",
  sport:
    "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=85",
};

const descriptions = {
  "Moy almashtirish":
    "Moy va filtrni tez almashtirish.",
  "Dvigatel ta'miri":
    "Dvigatelni diagnostika qilish va ta'mirlash.",
  "Diagnostika":
    "Avtomobilning barcha tizimlarini kompyuter diagnostikasi.",
  "Shinomontaj":
    "Shinalarni mavsumiy almashtirish va balansirovka.",
  "Tormoz tizimi":
    "Tormoz kolodkalari va disklarini tekshirish va almashtirish.",
  "Elektr jihozlari":
    "Simlar, akkumulyator va generatorni ta'mirlash.",
};

export default function Categories({ onSelectCategory, darkMode }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const colors = darkMode
    ? {
        background: "#10151d",
        title: "#f1f5f9",
        subtitle: "#a6b2c2",
        count: "#1c2633",
        text: "#ffffff",
      }
    : {
        background: "#f5f6f8",
        title: "#20232a",
        subtitle: "#777777",
        count: "#ffffff",
        text: "#e65b35",
      };

  useEffect(() => {
    const getCategories = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Xizmatlar yuklanmadi");
        }

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Server bilan bog'lanib bo'lmadi");
      } finally {
        setLoading(false);
      }
    };

    getCategories();
  }, []);

  if (loading) {
    return <p style={styles.message}>Xizmatlar yuklanmoqda...</p>;
  }

  if (error) {
    return <p style={styles.message}>{error}</p>;
  }

  return (
    <div style={{ ...styles.page, background: colors.background }}>
      <div style={styles.heading}>
        <p style={styles.label}>AVTOSERVIS XIZMATLARI</p>
        <p style={styles.subtitle}>
          Xizmatni tanlang va bajariladigan ishlar ro'yxatini ko'ring.
        </p>
        <div style={styles.count}>{categories.length} ta xizmat</div>
      </div>

      <div style={styles.grid}>
        {categories.map((category, index) => (
          <div style={styles.card} key={category.id}>
            <img
              src={images[category.title] || images["sport"]}
              alt={category.title}
              style={styles.image}
            />

            <div style={styles.overlay}>
              <span style={styles.number}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <div>
                <h2 style={styles.cardTitle}>{category.title}</h2>
                <p style={styles.description}>
                  {descriptions[category.title] ||
                    "Ushbu yo'nalish bo'yicha avtoservis xizmatlari."}
                </p>

                <button
                  style={styles.button}
                  onClick={() => onSelectCategory(category)}
                >
                  Ishlarni ko'rish <span>→</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    padding: "45px 6%",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box",
  },
  heading: {
    maxWidth: "750px",
    margin: "0 auto 35px",
    textAlign: "center",
  },
  label: {
    color: "#521c0d",
    fontSize: "25px",
    fontWeight: "bold",
    letterSpacing: "3px",
  },
  title: {
    color: "#20232a",
    fontSize: "36px",
    margin: "12px 0",
  },
  subtitle: {
    color: "#777",
    fontSize: "15px",
  },
  count: {
    display: "inline-block",
    marginTop: "12px",
    padding: "8px 18px",
    borderRadius: "20px",
    background: "#fff",
    color: "#e65b35",
    fontWeight: "bold",
    fontSize: "13px",
  },
  grid: {
    maxWidth: "1150px",
    margin: "auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "24px",
  },
  card: {
    height: "310px",
    position: "relative",
    overflow: "hidden",
    borderRadius: "18px",
    background: "#222",
    boxShadow: "0 8px 25px rgba(0,0,0,0.10)",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    padding: "22px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    background: "linear-gradient(transparent 5%, rgba(0,0,0,0.85) 100%)",
    color: "#fff",
  },
  number: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#fff",
  },
  cardTitle: {
    fontSize: "25px",
    margin: "0 0 8px",
  },
  description: {
    fontSize: "13px",
    lineHeight: "1.5",
    color: "#eee",
    maxWidth: "300px",
  },
  button: {
    marginTop: "12px",
    padding: "11px 17px",
    border: "none",
    borderRadius: "7px",
    background: "#e65b35",
    color: "#fff",
    fontSize: "13px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  message: {
    padding: "50px",
    textAlign: "center",
    color: "#555",
  },
};