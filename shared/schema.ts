export * from "./models/chat";
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("PUBLIC"), // PUBLIC, AGENT, ADMIN
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  parentId: integer("parent_id"), // self-referential for subcategories
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  publicCode: text("public_code").notNull().unique(),
  status: text("status").notNull().default("OPEN"), // OPEN, IN_PROGRESS, RESOLVED, ESCALATED
  priority: text("priority").notNull().default("NORMAL"), // LOW, NORMAL, HIGH, URGENT
  categoryId: integer("category_id").references(() => categories.id),
  subcategoryId: integer("subcategory_id").references(() => categories.id),
  requesterName: text("requester_name").notNull(),
  requesterEmail: text("requester_email").notNull(),
  requesterId: integer("requester_id").references(() => users.id),
  summaryAi: text("summary_ai"),
  classificationAiJson: jsonb("classification_ai_json"),
  incidentFlag: boolean("incident_flag").default(false),
  assignedToUserId: integer("assigned_to_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => tickets.id),
  senderType: text("sender_type").notNull(), // PUBLIC, AGENT, SYSTEM
  senderUserId: integer("sender_user_id").references(() => users.id),
  body: text("body").notNull(),
  internalNote: boolean("internal_note").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const kbArticles = pgTable("kb_articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  contentMd: text("content_md").notNull(),
  tags: text("tags"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kbEmbeddings = pgTable("kb_embeddings", {
  id: serial("id").primaryKey(),
  articleId: integer("article_id").notNull().references(() => kbArticles.id),
  embeddingVector: jsonb("embedding_vector"),
  model: text("model"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
  active: boolean("active").default(true),
  note: text("note"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertTicketSchema = createInsertSchema(tickets).omit({ id: true, createdAt: true, updatedAt: true, publicCode: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertKbArticleSchema = createInsertSchema(kbArticles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertIncidentSchema = createInsertSchema(incidents).omit({ id: true, startedAt: true });

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Ticket = typeof tickets.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type KbArticle = typeof kbArticles.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
