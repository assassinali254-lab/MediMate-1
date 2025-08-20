import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMedicationSchema, insertMedicationLogSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Medication routes
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getActiveMedications();
      res.json(medications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.get("/api/medications/:id", async (req, res) => {
    try {
      const medication = await storage.getMedication(req.params.id);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medication" });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      res.status(201).json(medication);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid medication data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create medication" });
    }
  });

  app.put("/api/medications/:id", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.partial().parse(req.body);
      const medication = await storage.updateMedication(req.params.id, validatedData);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid medication data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update medication" });
    }
  });

  app.delete("/api/medications/:id", async (req, res) => {
    try {
      const success = await storage.deleteMedication(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete medication" });
    }
  });

  // Medication log routes
  app.get("/api/medication-logs", async (req, res) => {
    try {
      const { date, medicationId } = req.query;
      
      let logs;
      if (date) {
        logs = await storage.getMedicationLogsByDate(date as string);
      } else if (medicationId) {
        logs = await storage.getMedicationLogs(medicationId as string);
      } else {
        return res.status(400).json({ message: "Date or medicationId query parameter required" });
      }
      
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medication logs" });
    }
  });

  app.post("/api/medication-logs", async (req, res) => {
    try {
      const validatedData = insertMedicationLogSchema.parse(req.body);
      const log = await storage.createMedicationLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid log data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create medication log" });
    }
  });

  app.put("/api/medication-logs/:id", async (req, res) => {
    try {
      const validatedData = insertMedicationLogSchema.partial().parse(req.body);
      const log = await storage.updateMedicationLog(req.params.id, validatedData);
      if (!log) {
        return res.status(404).json({ message: "Medication log not found" });
      }
      res.json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid log data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update medication log" });
    }
  });

  // Daily medication status endpoint
  app.get("/api/daily-status/:date", async (req, res) => {
    try {
      const date = req.params.date;
      const [medications, logs] = await Promise.all([
        storage.getActiveMedications(),
        storage.getMedicationLogsByDate(date)
      ]);

      const dailyStatus = medications.map(medication => {
        const medicationLogs = logs.filter(log => log.medicationId === medication.id);
        return {
          medication,
          scheduledTimes: medication.times,
          logs: medicationLogs,
          nextDose: getNextDose(medication, medicationLogs)
        };
      });

      res.json(dailyStatus);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function getNextDose(medication: any, logs: any[]): string | undefined {
  const now = new Date();
  const currentTime = format(now, 'HH:mm');
  
  const takenTimes = logs.filter(log => log.status === 'taken').map(log => log.scheduledTime);
  const upcomingTimes = medication.times.filter((time: string) => 
    time > currentTime && !takenTimes.includes(time)
  );
  
  return upcomingTimes.length > 0 ? upcomingTimes[0] : undefined;
}
