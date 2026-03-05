import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { openai } from "./replit_integrations/audio";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Public - Assist (KB search + AI when available + fallback)
app.post(api.public.assist.path, async (req, res) => {
  // Helpers
  const normalize = (s: string) =>
    (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // remove accents

  const scoreArticle = (query: string, title: string, content: string) => {
    const q = normalize(query).trim();
    if (!q) return 0;

    const t = normalize(title);
    const c = normalize(content);

    let score = 0;

    // Strong signal: full query in title/content
    if (q.length > 2 && t.includes(q)) score += 12;
    if (q.length > 2 && c.includes(q)) score += 6;

    // Token signals
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const w of tokens) {
      if (w.length < 3) continue; // ignore very short words
      if (t.includes(w)) score += 4;
      if (c.includes(w)) score += 1;
    }

    return score;
  };

  try {
    // 1) Validate input
    const input = api.public.assist.input.parse(req.body);
    const { issue } = input;

    // 2) Load KB and rank by text
    const articles = await storage.getKbArticles(); // expected to return active articles
    const ranked = (articles || [])
      .map((a: any) => {
        const title = a.title ?? "";
        const content = a.contentMd ?? "";
        return { ...a, _score: scoreArticle(issue, title, content) };
      })
      .sort((x: any, y: any) => (y._score ?? 0) - (x._score ?? 0));

    const topMatches = ranked.filter((a: any) => (a._score ?? 0) > 0).slice(0, 3);
    const finalArticles = topMatches.length ? topMatches : ranked.slice(0, 3);

    // 3) Try OpenAI (optional; may fail due to quota/billing)
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a university help desk assistant. Return a JSON object with keys: { suggestedCategory: string, summary: string, priority: string, suggestedAnswer: string }. " +
              "Possible priorities: LOW, NORMAL, HIGH, URGENT. " +
              "Use the provided KB context to suggest steps. If KB is insufficient, say so and suggest creating a ticket. Be concise.",
          },
          {
            role: "user",
            content:
              `User issue:\n${issue}\n\n` +
              `KB context (may be partial):\n` +
              finalArticles
                .map((a: any, idx: number) => {
                  const title = a.title ?? "";
                  const content = a.contentMd ?? "";
                  return `#${idx + 1} ${title}\n${content}`;
                })
                .join("\n\n---\n\n"),
          },
        ],
        response_format: { type: "json_object" },
      });

      const aiContent = response.choices[0]?.message?.content || "{}";
      const classification = JSON.parse(aiContent);

      return res.json({
        classification,
        articles: finalArticles.map(({ _score, ...rest }: any) => rest),
        suggestedAnswer:
          classification?.suggestedAnswer ||
          "Revisa los artículos sugeridos. Si no se resuelve, crea un ticket.",
      });
    } catch (aiErr: any) {
      // 4) Fallback: KB-only response (no AI)
      console.error("Assist fallback (OpenAI failed):", aiErr?.message || aiErr);

      return res.json({
        classification: {
          suggestedCategory: "GENERAL",
          summary:
            "No fue posible generar respuesta con IA. Mostrando artículos sugeridos desde la Base de Conocimientos.",
          priority: "NORMAL",
        },
        articles: finalArticles.map(({ _score, ...rest }: any) => rest),
        suggestedAnswer:
          "Te sugerimos revisar los artículos recomendados. Si el inconveniente persiste, crea un ticket para que soporte lo atienda.",
        aiError: aiErr?.message || "OpenAI error",
      });
    }
  } catch (err: any) {
    console.error("Assist error:", err?.message || err);
    return res.status(400).json({ message: err?.message || "Solicitud inválida" });
  }
});


  // Public - Create Ticket
  app.post(api.public.createTicket.path, async (req, res) => {
    try {
      const input = api.public.createTicket.input.parse(req.body);
      const publicCode = "TKT-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const ticket = await storage.createTicket({
        publicCode,
        issue: input.issue,
        requesterName: input.requesterName,
        requesterEmail: input.requesterEmail,
        categoryId: input.categoryId,
        summaryAi: "Resumen IA pendiente...",
      });
      
      res.status(201).json(ticket);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // Public - Get Ticket
  app.get(api.public.getTicket.path, async (req, res) => {
    const ticket = await storage.getTicketByPublicCode(req.params.publicCode);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket no encontrado" });
    }
    const messages = await storage.getMessagesByTicketId(ticket.id);
    res.json({ ticket, messages });
  });

  // Public - Add Message
  app.post(api.public.addMessage.path, async (req, res) => {
    try {
      const input = api.public.addMessage.input.parse(req.body);
      const ticket = await storage.getTicketByPublicCode(req.params.publicCode);
      if (!ticket) return res.status(404).json({ message: "Ticket no encontrado" });
      
      const message = await storage.createMessage({
        ticketId: ticket.id,
        senderType: "PUBLIC",
        body: input.body
      });
      
      res.status(201).json(message);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // KB Routes
  app.get(api.kb.list.path, async (req, res) => {
    const kb = await storage.getKbArticles();
    res.json(kb);
  });
  
  app.post(api.kb.create.path, async (req, res) => {
    try {
      const input = api.kb.create.input.parse(req.body);
      const article = await storage.createKbArticle(input);
      res.status(201).json(article);
    } catch(err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // Admin Categories
  app.get(api.categories.list.path, async (req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });
  
  app.post(api.categories.create.path, async (req, res) => {
    try {
      const input = api.categories.create.input.parse(req.body);
      const category = await storage.createCategory(input);
      res.status(201).json(category);
    } catch(err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // Tickets (Agent/Admin)
  app.get(api.tickets.list.path, async (req, res) => {
    const tickets = await storage.getTickets(req.query);
    res.json(tickets);
  });
  
  app.get(api.tickets.get.path, async (req, res) => {
    const ticket = await storage.getTicket(Number(req.params.id));
    if(!ticket) return res.status(404).json({ message: "No encontrado"});
    const messages = await storage.getMessagesByTicketId(ticket.id);
    res.json({ ticket, messages });
  });

  app.patch(api.tickets.update.path, async (req, res) => {
    try {
      const updates = api.tickets.update.input.parse(req.body);
      const ticket = await storage.updateTicket(Number(req.params.id), updates);
      res.json(ticket);
    } catch(err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  app.post(api.tickets.addMessage.path, async (req, res) => {
    try {
      const input = api.tickets.addMessage.input.parse(req.body);
      const message = await storage.createMessage({
        ticketId: Number(req.params.id),
        senderType: "AGENT",
        body: input.body,
        internalNote: input.internalNote
      });
      res.status(201).json(message);
    } catch(err: any) {
      res.status(400).json({ message: err.message });
    }
  });

  // Incidents
  app.get(api.incidents.list.path, async (req, res) => {
    const incidents = await storage.getIncidents();
    res.json(incidents);
  });

  // Dashboard Stats
  app.get(api.dashboard.stats.path, async (req, res) => {
    const allTickets = await storage.getTickets();
    const open = allTickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS").length;
    const resolved = allTickets.filter(t => t.status === "RESOLVED").length;
    
    res.json({
      totalTicketsWeek: allTickets.length,
      openVsResolved: { open, resolved }
    });
  });

  // Simple Seed (Auto-run if empty)
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const categories = await storage.getCategories();
  if (categories.length === 0) {
    console.log("Seeding categories...");
    await storage.createCategory({ name: "Acceso y Cuentas" });
    const catInfra = await storage.createCategory({ name: "Infraestructura" });
    await storage.createCategory({ name: "Cursos y Académico" });
    
    console.log("Seeding KB...");
    await storage.createKbArticle({
      title: "Cómo recuperar mi contraseña",
      contentMd: "Ve al portal y haz clic en recuperar. Te enviaremos un correo."
    });
    await storage.createKbArticle({
      title: "Configurar Wi-Fi Eduroam",
      contentMd: "Las credenciales son tu correo institucional y tu contraseña."
    });

    console.log("Seeding demo ticket...");
    await storage.createTicket({
      publicCode: "TKT-DEMO01",
      requesterName: "Alumno Demo",
      requesterEmail: "demo@universidad.edu",
      issue: "No me puedo conectar al wifi de la biblioteca",
      categoryId: catInfra.id,
      summaryAi: "Problema de conexión WiFi en biblioteca.",
      classificationAiJson: { priority: "NORMAL", suggestedCategory: "Infraestructura" }
    });
  }
}
