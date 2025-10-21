import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const videoProjects = pgTable("video_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  prompt: text("prompt").notNull(),
  language: varchar("language", { length: 10 }).notNull().default("en"),
  avatar: varchar("avatar", { length: 20 }).notNull().default("luna"),
  aspectRatio: varchar("aspect_ratio", { length: 10 }).notNull().default("16:9"),
  tone: varchar("tone", { length: 20 }).notNull().default("professional"),
  splitByParagraph: integer("split_by_paragraph").notNull().default(1),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  backgroundMusicUrl: text("background_music_url"),
  backgroundMusicVolume: integer("background_music_volume").notNull().default(20),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const scenes = pgTable("scenes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => videoProjects.id, { onDelete: "cascade" }),
  sceneNumber: integer("scene_number").notNull(),
  text: text("text").notNull(),
  imagePrompt: text("image_prompt"),
  imageUrl: text("image_url"),
  audioUrl: text("audio_url"),
  duration: integer("duration").notNull().default(5),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertVideoProjectSchema = createInsertSchema(videoProjects).omit({
  id: true,
  createdAt: true,
});

export const insertSceneSchema = createInsertSchema(scenes).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type VideoProject = typeof videoProjects.$inferSelect;
export type InsertVideoProject = z.infer<typeof insertVideoProjectSchema>;
export type Scene = typeof scenes.$inferSelect;
export type InsertScene = z.infer<typeof insertSceneSchema>;
