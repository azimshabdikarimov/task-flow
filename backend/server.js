import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pkg from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import categoryRoutes from "./categories.js";
import workoutRoutes from "./workout.js";
import exerciseRoutes from "./exercises.js";
const { PrismaClient } = pkg;

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const app = express();
app.use(cors());
app.use(express.json());


// Kategoriyalar marshruti
app.use("/api/categories", categoryRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/exercises", exerciseRoutes);

// Kalitlar
const JWT_SECRET = process.env.JWT_SECRET;
const SECRET_KEY = Buffer.from(process.env.DATA_ENCRYPTION_KEY, "hex");
const IV = "b".repeat(16);

function encryptData(text) {
  if (!text) return null;
  const cipher = crypto.createCipheriv("aes-256-cbc", SECRET_KEY, IV);
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

function decryptData(encryptedText) {
  if (!encryptedText) return null;
  const decipher = crypto.createDecipheriv("aes-256-cbc", SECRET_KEY, IV);
  return decipher.update(encryptedText, "hex", "utf8") + decipher.final("utf8");
}

//tokenni tekshirish va foydalanuvchini olish uchun middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Tizimga kiring!" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: "Token yaroqsiz yoki muddati tugagan!" });
  }
}

// Registratsiya
app.post("/api/register", async (req, res) => {
  try {
    const { name, phoneNumber, email, password } = req.body;
    if (!name || !phoneNumber || !email || !password) {
      return res.status(400).json({ error: "Barcha maydonlarni to'ldiring!" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        password: hashedPassword,
        phoneNumber: encryptData(phoneNumber),
        email: encryptData(email),
      },
    });

    res.status(201).json({
      message: "Ro'yxatdan o'tdingiz!",
      userId: user.id,
      name: user.name,
    });
  } catch (error) {
    res.status(400).json({ error: "Bu foydalanuvchi nomi allaqachon mavjud!" });
  }
});

// Yosh va vazn kiritish
app.patch("/api/users/:id/profile", async (req, res) => {
  try {
    const { id } = req.params;
    const { age, weight } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        ...(age !== undefined && { age: Number(age) }),
        ...(weight !== undefined && { weight: parseFloat(weight) }),
      },
    });

    res.json({
      message: "Ma'lumotlar saqlandi!",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        age: updatedUser.age,
        weight: updatedUser.weight,
      },
    });
  } catch (error) {
    console.error("REGISTER XATOSI:", error);
    res.status(400).json({ error: error.message });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { name, password } = req.body;

    const user = await prisma.user.findUnique({ where: { name } });
    if (!name || !password) {
      return res.status(400).json({ error: "Ism va parolni kiriting!" });
    }
    const isPasswordValid = user && (await bcrypt.compare(password, user.password));
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Foydalanuvchi nomi yoki parol noto'g'ri!" });
    }

    const token = jwt.sign(
      { userId: user.id, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Xush kelibsiz!",
      token,
      user: {
        id: user.id,
        name: user.name,
        age: user.age,
        weight: user.weight,
        phoneNumber: decryptData(user.phoneNumber),
        email: decryptData(user.email),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server xatosi!" });
  }
});

app.listen(5000, "0.0.0.0", () => {
  console.log("Backend server http://localhost:5000 da ishga tushdi");
});