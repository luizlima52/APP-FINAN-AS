
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export type Category = 
  | 'Alimentação' 
  | 'Transporte' 
  | 'Moradia' 
  | 'Saúde' 
  | 'Educação' 
  | 'Lazer' 
  | 'Salário' 
  | 'Investimentos' 
  | 'Manutenção'
  | 'Eventos'
  | 'Locação'
  | 'Outros';

export interface Account {
  id: string;
  name: string;
  color: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  category: Category;
  amount: number;
  description: string;
  date: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  transactionId?: string;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categoryBreakdown: { name: string; value: number }[];
  monthlyData: { month: string; income: number; expense: number }[];
}
