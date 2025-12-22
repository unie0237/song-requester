import { pgTable, serial, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We don't need a DB for the songs as per requirements (using json file)
// But we keep the structure for potential future extensions
export const instructions = pgTable("instructions", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
});

export const insertInstructionSchema = createInsertSchema(instructions);
export type Instruction = typeof instructions.$inferSelect;
export type InsertInstruction = z.infer<typeof insertInstructionSchema>;

export type RangeResponse = {
  min: number;
  max: number;
};
