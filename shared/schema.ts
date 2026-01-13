import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Follower schema for the Sales Navigator tool
export const followerSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  connectionDegree: z.enum(["1st", "2nd", "3rd"]),
  industry: z.string(),
  followingCompany: z.string(),
  profileUrl: z.string(),
  email: z.string(),
});

export type Follower = z.infer<typeof followerSchema>;

export const followerFiltersSchema = z.object({
  title: z.string().optional(),
  location: z.string().optional(),
  connectionDegree: z.enum(["all", "1st", "2nd", "3rd"]).optional(),
  industry: z.string().optional(),
});

export type FollowerFilters = z.infer<typeof followerFiltersSchema>;

export const searchRequestSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  filters: followerFiltersSchema.optional(),
});

export type SearchRequest = z.infer<typeof searchRequestSchema>;

export const connectionCredentialsSchema = z.object({
  apiKey: z.string().min(1, "API key is required"),
  clientId: z.string().optional(),
  clientSecret: z.string().optional(),
});

export type ConnectionCredentials = z.infer<typeof connectionCredentialsSchema>;

// Imported Follower schema for CSV/paste imports
export const importedFollowerSchema = z.object({
  id: z.string(),
  person_name: z.string().optional(),
  title: z.string().optional(),
  company_name: z.string(),
  company_url: z.string().optional(),
  profile_url: z.string().optional(),
  company_size: z.string().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  headline: z.string().optional(),
  source: z.enum(["salesnav_export_csv", "pasted_text"]),
  import_timestamp: z.string(),
  competitor: z.string().optional(),
  competitors: z.array(z.string()).optional(),
  icpScore: z.number().optional(),
  icpTier: z.enum(["hot", "warm", "cold"]).optional(),
  email: z.string().optional(),
  emailScore: z.number().optional(),
  enrichmentStatus: z.enum(["pending", "found", "not_found", "catch_all"]).optional(),
  isHighIntent: z.boolean().optional(),
});

export type ImportedFollower = z.infer<typeof importedFollowerSchema>;

// ICP (Ideal Customer Profile) schema
export const icpCriteriaSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  targetTitles: z.array(z.string()),
  titleWeight: z.number(),
  companySizes: z.array(z.string()),
  companySizeWeight: z.number(),
  industries: z.array(z.string()),
  industryWeight: z.number(),
  locations: z.array(z.string()).optional(),
  locationWeight: z.number().optional(),
  keywords: z.array(z.string()).optional(),
  keywordWeight: z.number().optional(),
});

export type ICPCriteria = z.infer<typeof icpCriteriaSchema>;

export const parseRequestSchema = z.object({
  content: z.string().min(1, "Content is required"),
  source: z.enum(["salesnav_export_csv", "pasted_text"]),
});

export type ParseRequest = z.infer<typeof parseRequestSchema>;

export const parseResponseSchema = z.object({
  success: z.boolean(),
  followers: z.array(importedFollowerSchema),
  total: z.number(),
  duplicatesRemoved: z.number(),
  errors: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional(),
  stats: z.object({
    uniqueCompanies: z.number(),
    withProfileUrl: z.number(),
    withTitle: z.number(),
    incompleteProfiles: z.number(),
  }).optional(),
});

export type ParseResponse = z.infer<typeof parseResponseSchema>;
