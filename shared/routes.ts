import { z } from 'zod';
import { 
  users, tickets, messages, categories, kbArticles, incidents,
  insertUserSchema, insertTicketSchema, insertMessageSchema, insertCategorySchema, insertKbArticleSchema, insertIncidentSchema 
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.object({ user: z.custom<typeof users.$inferSelect>() }),
        401: errorSchemas.unauthorized,
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
  },
  public: {
    assist: {
      method: 'POST' as const,
      path: '/api/public/assist' as const,
      input: z.object({ issue: z.string() }),
      responses: {
        200: z.object({
          classification: z.any(),
          articles: z.array(z.custom<typeof kbArticles.$inferSelect>()),
          suggestedAnswer: z.string()
        })
      }
    },
    createTicket: {
      method: 'POST' as const,
      path: '/api/public/tickets' as const,
      input: z.object({
        issue: z.string(),
        requesterName: z.string(),
        requesterEmail: z.string().email(),
        categoryId: z.number().optional()
      }),
      responses: {
        201: z.custom<typeof tickets.$inferSelect>(),
      }
    },
    getTicket: {
      method: 'GET' as const,
      path: '/api/public/tickets/:publicCode' as const,
      responses: {
        200: z.object({
          ticket: z.custom<typeof tickets.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>())
        }),
        404: errorSchemas.notFound
      }
    },
    addMessage: {
      method: 'POST' as const,
      path: '/api/public/tickets/:publicCode/message' as const,
      input: z.object({ body: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        404: errorSchemas.notFound
      }
    }
  },
  tickets: {
    list: {
      method: 'GET' as const,
      path: '/api/tickets' as const,
      input: z.object({
        status: z.string().optional(),
        priority: z.string().optional(),
        categoryId: z.string().optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof tickets.$inferSelect>())
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/tickets/:id' as const,
      responses: {
        200: z.object({
          ticket: z.custom<typeof tickets.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
          requester: z.any().optional()
        }),
        404: errorSchemas.notFound
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/tickets/:id' as const,
      input: z.object({
        status: z.string().optional(),
        priority: z.string().optional(),
        categoryId: z.number().optional(),
        assignedToUserId: z.number().optional()
      }),
      responses: {
        200: z.custom<typeof tickets.$inferSelect>(),
        404: errorSchemas.notFound
      }
    },
    addMessage: {
      method: 'POST' as const,
      path: '/api/tickets/:id/message' as const,
      input: z.object({
        body: z.string(),
        internalNote: z.boolean().optional()
      }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        404: errorSchemas.notFound
      }
    }
  },
  kb: {
    list: {
      method: 'GET' as const,
      path: '/api/kb' as const,
      responses: { 200: z.array(z.custom<typeof kbArticles.$inferSelect>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/kb' as const,
      input: insertKbArticleSchema,
      responses: { 201: z.custom<typeof kbArticles.$inferSelect>() }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/kb/:id' as const,
      input: insertKbArticleSchema.partial(),
      responses: { 200: z.custom<typeof kbArticles.$inferSelect>(), 404: errorSchemas.notFound }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/kb/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound }
    }
  },
  categories: {
    list: {
      method: 'GET' as const,
      path: '/api/categories' as const,
      responses: { 200: z.array(z.custom<typeof categories.$inferSelect>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/categories' as const,
      input: insertCategorySchema,
      responses: { 201: z.custom<typeof categories.$inferSelect>() }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/categories/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound }
    }
  },
  incidents: {
    list: {
      method: 'GET' as const,
      path: '/api/incidents' as const,
      responses: { 200: z.array(z.custom<typeof incidents.$inferSelect>()) }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/incidents/:id' as const,
      input: z.object({ active: z.boolean(), note: z.string().optional() }),
      responses: { 200: z.custom<typeof incidents.$inferSelect>(), 404: errorSchemas.notFound }
    }
  },
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats' as const,
      responses: {
        200: z.object({
          totalTicketsWeek: z.number(),
          openVsResolved: z.object({ open: z.number(), resolved: z.number() })
        })
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
