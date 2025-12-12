export interface Signal {
  id: string;
  type: 'Long' | 'Short';
  asset: string;
  entry: number;
  stopLoss: number;
  takeProfit: number[];
  status: 'Pending' | 'Active' | 'Closed' | 'Cancelled';
  result: 'Win' | 'Loss' | 'BE' | null;
  confluences: string[];
  timestamp: number;
  rr: number;
}

export interface EngineParameters {
  smcEnabled: boolean;
  liquidityEnabled: boolean;
  fibLevels: number[];
  killZones: { name: string; start: string; end: string; enabled: boolean }[];
  riskPerTrade: number;
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  rules: any; // JSON logic
  active: boolean;
}

export interface JournalEntry {
  id: string;
  signalId?: string;
  date: string;
  emotion: string;
  tags: string[];
  notes: string;
  screenshot?: string;
  profit: number;
}
