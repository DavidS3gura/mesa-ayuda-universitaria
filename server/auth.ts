import { Express, Request, Response, NextFunction } from "express";
  import { db } from "./db";
  import { users } from "@shared/schema";
  import { eq } from "drizzle-orm";
  import jwt from "jsonwebtoken";
  import bcrypt from "bcryptjs";

  const JWT_SECRET = process.env.SESSION_SECRET || "fallback_secret";

  export function setupAuth(app: Express) {
    // Login
    app.post("/api/auth/login", async (req: Request, res: Response) => {
      try {
        const { email, password } = req.body;
        const [user] = await db.select().from(users).where(eq(users.email, email));
        
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
          return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
        
        // Set as cookie for simplicity or return in body. Since we need an easy integration, setting a cookie is usually best, but let's just return it in body if that's what frontend expects, or set cookie.
        res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production" });
        res.json({ user, token });
      } catch (err) {
        res.status(500).json({ message: "Server error" });
      }
    });

    app.get("/api/auth/me", async (req: Request, res: Response) => {
      try {
        const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Not authenticated" });

        const decoded = jwt.verify(token, JWT_SECRET) as { id: number };
        const [user] = await db.select().from(users).where(eq(users.id, decoded.id));
        
        if (!user) return res.status(401).json({ message: "Not authenticated" });
        
        res.json(user);
      } catch (err) {
        res.status(401).json({ message: "Invalid token" });
      }
    });

    app.post("/api/auth/logout", (req: Request, res: Response) => {
      res.clearCookie("token");
      res.json({ message: "Logged out" });
    });
  }
  
  async function seedAdmin() {
    try {
      const [existing] = await db.select().from(users).where(eq(users.email, "admin@demo.edu"));
      if (!existing) {
        console.log("Seeding ADMIN user...");
        const passwordHash = await bcrypt.hash("admin", 10);
        await db.insert(users).values({
          name: "Admin Demo",
          email: "admin@demo.edu",
          passwordHash,
          role: "ADMIN"
        });
      }

      const [existingAgent] = await db.select().from(users).where(eq(users.email, "agent@demo.edu"));
      if (!existingAgent) {
        console.log("Seeding AGENT user...");
        const passwordHashAgent = await bcrypt.hash("admin", 10);
        await db.insert(users).values({
          name: "Agent Demo",
          email: "agent@demo.edu",
          passwordHash: passwordHashAgent,
          role: "AGENT"
        });
      }
    } catch (err) {
      console.error("Failed to seed admin/agent", err);
    }
  }
  seedAdmin().catch(console.error);
  