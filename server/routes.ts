import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { openai } from "./replit_integrations/audio";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Public - Assist (RAG simplified)
  app.post(api.public.assist.path, async (req, res) => {
    try {
      const input = api.public.assist.input.parse(req.body);
      const { issue } = input;
      
      // Simulating classification using OpenAI AI Integrations
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // fallback to a generic model
        messages: [
          { role: "system", content: "You are a university help desk assistant. Classify the user issue into a JSON object: { suggestedCategory: string, summary: string, priority: string, suggestedAnswer: string }. Possible priorities: LOW, NORMAL, HIGH, URGENT. Be concise." },
          { role: "user", content: issue }
        ],
        response_format: { type: "json_object" }
      });
      
      const aiContent = response.choices[0]?.message?.content || "{}";
      const classification = JSON.parse(aiContent);
      
      const articles = await storage.getKbArticles();
      const topArticles = articles.slice(0, 3); // Naive search for now
      
      res.json({
        classification,
        articles: topArticles,
        suggestedAnswer: classification.suggestedAnswer || "Por favor crea un ticket si esto no resuelve tu duda."
      });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ message: err.message });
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
