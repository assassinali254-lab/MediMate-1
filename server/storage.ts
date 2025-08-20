import { type Medication, type InsertMedication, type MedicationLog, type InsertMedicationLog } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Medication CRUD
  getMedication(id: string): Promise<Medication | undefined>;
  getAllMedications(): Promise<Medication[]>;
  getActiveMedications(): Promise<Medication[]>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<boolean>;
  
  // Medication Log CRUD
  getMedicationLog(id: string): Promise<MedicationLog | undefined>;
  getMedicationLogs(medicationId: string): Promise<MedicationLog[]>;
  getMedicationLogsByDate(date: string): Promise<MedicationLog[]>;
  createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog>;
  updateMedicationLog(id: string, log: Partial<InsertMedicationLog>): Promise<MedicationLog | undefined>;
  deleteMedicationLog(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private medications: Map<string, Medication>;
  private medicationLogs: Map<string, MedicationLog>;

  constructor() {
    this.medications = new Map();
    this.medicationLogs = new Map();
  }

  // Medication methods
  async getMedication(id: string): Promise<Medication | undefined> {
    return this.medications.get(id);
  }

  async getAllMedications(): Promise<Medication[]> {
    return Array.from(this.medications.values());
  }

  async getActiveMedications(): Promise<Medication[]> {
    return Array.from(this.medications.values()).filter(med => med.isActive);
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const medication: Medication = {
      ...insertMedication,
      id,
      isActive: true,
      createdAt: new Date(),
      duration: insertMedication.duration ?? null,
      times: insertMedication.times as string[],
    };
    this.medications.set(id, medication);
    return medication;
  }

  async updateMedication(id: string, updateData: Partial<InsertMedication>): Promise<Medication | undefined> {
    const existing = this.medications.get(id);
    if (!existing) return undefined;

    const updated: Medication = { 
      ...existing, 
      ...updateData,
      duration: updateData.duration !== undefined ? updateData.duration : existing.duration,
      times: updateData.times ? updateData.times as string[] : existing.times
    };
    this.medications.set(id, updated);
    return updated;
  }

  async deleteMedication(id: string): Promise<boolean> {
    return this.medications.delete(id);
  }

  // Medication Log methods
  async getMedicationLog(id: string): Promise<MedicationLog | undefined> {
    return this.medicationLogs.get(id);
  }

  async getMedicationLogs(medicationId: string): Promise<MedicationLog[]> {
    return Array.from(this.medicationLogs.values()).filter(log => log.medicationId === medicationId);
  }

  async getMedicationLogsByDate(date: string): Promise<MedicationLog[]> {
    return Array.from(this.medicationLogs.values()).filter(log => log.date === date);
  }

  async createMedicationLog(insertLog: InsertMedicationLog): Promise<MedicationLog> {
    const id = randomUUID();
    const log: MedicationLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
      takenAt: insertLog.takenAt ?? null,
    };
    this.medicationLogs.set(id, log);
    return log;
  }

  async updateMedicationLog(id: string, updateData: Partial<InsertMedicationLog>): Promise<MedicationLog | undefined> {
    const existing = this.medicationLogs.get(id);
    if (!existing) return undefined;

    const updated: MedicationLog = { ...existing, ...updateData };
    this.medicationLogs.set(id, updated);
    return updated;
  }

  async deleteMedicationLog(id: string): Promise<boolean> {
    return this.medicationLogs.delete(id);
  }
}

export const storage = new MemStorage();
