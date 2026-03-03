import { db } from "./db";
import { 
  users, tickets, messages, categories, kbArticles, incidents, kbEmbeddings,
  type User, type Ticket, type Message, type Category, type KbArticle, type Incident
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: { name: string; parentId?: number | null }): Promise<Category>;
  deleteCategory(id: number): Promise<void>;
  
  // KB
  getKbArticles(): Promise<KbArticle[]>;
  getKbArticle(id: number): Promise<KbArticle | undefined>;
  createKbArticle(article: { title: string; contentMd: string; tags?: string | null; isActive?: boolean | null }): Promise<KbArticle>;
  updateKbArticle(id: number, updates: Partial<Omit<KbArticle, "id" | "createdAt">>): Promise<KbArticle>;
  deleteKbArticle(id: number): Promise<void>;
  
  // Tickets
  getTickets(filters?: { status?: string; priority?: string; categoryId?: string }): Promise<Ticket[]>;
  getTicket(id: number): Promise<Ticket | undefined>;
  getTicketByPublicCode(publicCode: string): Promise<Ticket | undefined>;
  createTicket(ticket: { 
    publicCode: string;
    requesterName: string;
    requesterEmail: string;
    requesterId?: number | null;
    issue: string;
    categoryId?: number | null;
    summaryAi?: string | null;
    classificationAiJson?: any | null;
  }): Promise<Ticket>;
  updateTicket(id: number, updates: Partial<Ticket>): Promise<Ticket>;
  
  // Messages
  getMessagesByTicketId(ticketId: number): Promise<Message[]>;
  createMessage(message: { ticketId: number; senderType: string; senderUserId?: number | null; body: string; internalNote?: boolean | null }): Promise<Message>;
  
  // Incidents
  getIncidents(): Promise<Incident[]>;
  getActiveIncidents(): Promise<Incident[]>;
  createIncident(incident: { categoryId: number; note?: string | null }): Promise<Incident>;
  updateIncident(id: number, updates: { active: boolean; note?: string | null; endedAt?: Date | null }): Promise<Incident>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(category: { name: string; parentId?: number | null }): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async deleteCategory(id: number): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  async getKbArticles(): Promise<KbArticle[]> {
    return await db.select().from(kbArticles).orderBy(desc(kbArticles.createdAt));
  }

  async getKbArticle(id: number): Promise<KbArticle | undefined> {
    const [article] = await db.select().from(kbArticles).where(eq(kbArticles.id, id));
    return article;
  }

  async createKbArticle(article: { title: string; contentMd: string; tags?: string | null; isActive?: boolean | null }): Promise<KbArticle> {
    const [newArticle] = await db.insert(kbArticles).values(article).returning();
    return newArticle;
  }

  async updateKbArticle(id: number, updates: Partial<Omit<KbArticle, "id" | "createdAt">>): Promise<KbArticle> {
    const [updated] = await db.update(kbArticles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(kbArticles.id, id))
      .returning();
    return updated;
  }

  async deleteKbArticle(id: number): Promise<void> {
    await db.delete(kbEmbeddings).where(eq(kbEmbeddings.articleId, id));
    await db.delete(kbArticles).where(eq(kbArticles.id, id));
  }

  async getTickets(filters?: { status?: string; priority?: string; categoryId?: string }): Promise<Ticket[]> {
    let query = db.select().from(tickets).$dynamic();
    // Simplified filtering
    return await query.orderBy(desc(tickets.createdAt));
  }

  async getTicket(id: number): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket;
  }

  async getTicketByPublicCode(publicCode: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.publicCode, publicCode));
    return ticket;
  }

  async createTicket(ticket: { 
    publicCode: string;
    requesterName: string;
    requesterEmail: string;
    requesterId?: number | null;
    issue: string;
    categoryId?: number | null;
    summaryAi?: string | null;
    classificationAiJson?: any | null;
  }): Promise<Ticket> {
    const [newTicket] = await db.insert(tickets).values(ticket).returning();
    return newTicket;
  }

  async updateTicket(id: number, updates: Partial<Ticket>): Promise<Ticket> {
    const [updated] = await db.update(tickets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tickets.id, id))
      .returning();
    return updated;
  }

  async getMessagesByTicketId(ticketId: number): Promise<Message[]> {
    return await db.select().from(messages)
      .where(eq(messages.ticketId, ticketId))
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(message: { ticketId: number; senderType: string; senderUserId?: number | null; body: string; internalNote?: boolean | null }): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getIncidents(): Promise<Incident[]> {
    return await db.select().from(incidents).orderBy(desc(incidents.startedAt));
  }

  async getActiveIncidents(): Promise<Incident[]> {
    return await db.select().from(incidents).where(eq(incidents.active, true));
  }

  async createIncident(incident: { categoryId: number; note?: string | null }): Promise<Incident> {
    const [newIncident] = await db.insert(incidents).values(incident).returning();
    return newIncident;
  }

  async updateIncident(id: number, updates: { active: boolean; note?: string | null; endedAt?: Date | null }): Promise<Incident> {
    const [updated] = await db.update(incidents)
      .set(updates)
      .where(eq(incidents.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
