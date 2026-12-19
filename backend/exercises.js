import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const router = express.Router();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

// Barcha mashqlarni olish
router.get("/", async (req, res) => {
  try {
    const exercises = await prisma.exercise.findMany({
      include: {
        category: true,
        workout: true
      }
    });

    res.json(exercises);
  } catch (error) {
    res.status(500).json({
      message: "Mashqlarni olishda xatolik yuz berdi"
    });
  }
});

// Yangi mashq qo'shish
router.post("/", async (req, res) => {
  try {
    const { name, repetitions, weight, workoutId, categoryId } = req.body;

    const exercise = await prisma.exercise.create({
      data: {
        name,
        repetitions: Number(repetitions),
        weight: weight ? Number(weight) : null,
        workoutId: Number(workoutId),
        categoryId: Number(categoryId)
      }
    });

    res.status(201).json(exercise);
  } catch (error) {
    res.status(500).json({
      message: "Mashq qo'shilmadi"
    });
  }
});


// Mashqni yangilash
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { repetitions, weight, isCompleted } = req.body;

    const exercise = await prisma.exercise.update({
      where: { id },
      data: {
        repetitions: Number(repetitions),
        weight: weight ? Number(weight) : null,
        isCompleted
      }
    });

    res.json(exercise);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Mashq topilmadi" });
    }

    res.status(500).json({ message: "Mashq yangilanmadi" });
  }
});

// Mashqni o'chirish
router.delete ("/:id", async (req,res)=>{
    try{
        const id = Number(req.params.id);
        await prisma.exercise.delete({
            where:{ id }
        });
        res.json({message:"Mashq muvaffaqiyatli o'chirildi"});

    }catch(error){
       if (error.code === "P2025") {
        return res.status(404).json({ message: "Mashq topilmadi" });
    }}
})

export default router;