import { type Instruction } from "@shared/schema";

export interface IStorage {
  // Placeholder for any future storage needs
  healthCheck(): Promise<boolean>;
}

export class MemStorage implements IStorage {
  async healthCheck(): Promise<boolean> {
    return true;
  }
}

export const storage = new MemStorage();
