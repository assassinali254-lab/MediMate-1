import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(), // 'once', 'twice', 'three', 'four', 'custom'
  times: jsonb("times").$type<string[]>().notNull(), // Array of time strings like ['08:00', '20:00']
  startDate: text("start_date").notNull(),
  duration: integer("duration"), // Number of days/weeks/months
  durationUnit: text("duration_unit").notNull(), // 'days', 'weeks', 'months', 'ongoing'
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const medicationLogs = pgTable("medication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").notNull().references(() => medications.id, { onDelete: "cascade" }),
  scheduledTime: text("scheduled_time").notNull(), // Time when medication should be taken
  takenAt: timestamp("taken_at"), // When it was actually taken (null if missed)
  status: text("status").notNull(), // 'taken', 'missed', 'pending'
  date: text("date").notNull(), // Date in YYYY-MM-DD format
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  isActive: true,
  createdAt: true,
});

export const insertMedicationLogSchema = createInsertSchema(medicationLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Medication = typeof medications.$inferSelect;
export type InsertMedicationLog = z.infer<typeof insertMedicationLogSchema>;
export type MedicationLog = typeof medicationLogs.$inferSelect;

// Utility types for the frontend
export type MedicationWithLogs = Medication & {
  logs: MedicationLog[];
};

export type DailyMedicationStatus = {
  medication: Medication;
  scheduledTimes: string[];
  logs: MedicationLog[];
  nextDose?: string;
};
