import Dexie, { type Table } from 'dexie';

export interface HistoryItem {
  id?: number;
  type: 'generate' | 'scan' | 'batch';
  content: string;
  metadata?: any;
  timestamp: number;
}

export class AppDatabase extends Dexie {
  history!: Table<HistoryItem, number>;

  constructor() {
    super('QRFaDB');
    this.version(1).stores({
      history: '++id, type, timestamp'
    });
  }
}

export const db = new AppDatabase();
