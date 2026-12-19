import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const router = express.Router();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

// Xizmat (category) yaratish
router.post("/", async (req, res) => {
  try {
    const { title, userId } = req.body;

    const category = await prisma.category.create({
      data: {
        title,
        userId: Number(userId),
      },
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Xizmat yaratilmadi" });
  }
});

// Barcha xizmatlar
router.get("/", async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    console.log("XIZMAT ERROR:", error);
    res.status(500).json({
      message: "Xizmatlar topilmadi",
      error: error.message,
    });
  }
});

// ID orqali xizmat
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const category = await prisma.category.findUnique({ where: { id } });

    if (!category) {
      return res.status(404).json({ message: "Xizmat topilmadi" });
    }

    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "Xatolik yuz berdi" });
  }
});

// Boshlang'ich xizmatlarni qo'shish
router.post("/default", async (req, res) => {
  try {
    const titles = [
      "Moy almashtirish",
      "Dvigatel ta'miri",
      "Diagnostika",
      "Shinomontaj",
      "Tormoz tizimi",
      "Elektr jihozlari",
    ];

    const categories = await Promise.all(
      titles.map((title) =>
        prisma.category.create({
          data: {
            title,
            userId: 1,
          },
        })
      )
    );

    res.status(201).json(categories);
  } catch (error) {
    console.log("XIZMAT CREATE ERROR:", error);
    res.status(500).json({
      message: "Xatolik yuz berdi",
      error: error.message,
    });
  }
});

// Xizmatni yangilash
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title } = req.body;

    const category = await prisma.category.update({
      where: { id },
      data: { title },
    });

    res.json(category);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Xizmat topilmadi" });
    }
    res.status(500).json({ message: "Xizmat yangilanmadi" });
  }
});

// Xizmatni o'chirish
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.category.delete({ where: { id } });

    res.json({ message: "Xizmat muvaffaqiyatli o'chirildi" });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Xizmat topilmadi" });
    }
    res.status(500).json({ message: "Xizmat o'chirilmadi" });
  }
});

export default router;