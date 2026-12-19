import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const router = express.Router();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });


// workout yaratish
router.post("/", async (req, res) => {
  try {
    const { dayOfWeek, date, userId } = req.body;

    const workout = await prisma.workout.create({
      data: {
        dayOfWeek,
        date: date ? new Date(date) : null,
        userId: Number(userId)
      }
    });

    res.status(201).json(workout);
  } catch (error) {
    res.status(500).json({ message: "Workout yaratilmadi" });
  }
});

// Barcha workoutlarni ko'rish
router.get("/", async (req, res) => {
  try {
    const workouts = await prisma.workout.findMany({
      include: {
        exercises: {
          include: {
            category: true
          }
        }
      }
    }
    );

    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: "Workoutlar topilmadi" });
  }
});

// ID orqali workoutni olish
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const workout = await prisma.workout.findUnique({
      where: { id },
      include: {
        exercises: {
          include: {
            category: true
          }
        }
      }
    });

    if (!workout) {
      return res.status(404).json({ message: "Workout topilmadi" });
    }

    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: "Xatolik yuz berdi" });
  }
});

// Workout ma'lumotini yangilash
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { dayOfWeek, date } = req.body;

    const workout = await prisma.workout.update({
      where: { id },
      data: {
        dayOfWeek,
        date: date ? new Date(date) : null
      }
    });

    res.json(workout);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Workout topilmadi" });
    }

    res.status(500).json({ message: "Workout yangilanmadi" });
  }
});

// Workoutni o'chirish
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.workout.delete({
      where: { id }
    });

    res.json({ message: "Workout muvaffaqiyatli o'chirildi" });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Workout topilmadi" });
    }

    res.status(500).json({ message: "Workout o'chirilmadi" });
  }
});

export default router;