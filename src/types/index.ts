export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  description: string;
  createdAt: string;
  completed: boolean;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  limit: number;
  spent: number;
  month: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  bio?: string;
  monthlyIncome: number;
  currency?: string;
  createdAt: string;
  settings: {
    currency: string;
    notifications: boolean;
    theme: 'light' | 'dark' | 'auto';
  };
}

export interface AIAdvice {
  id: string;
  userId: string;
  advice: string;
  category: 'spending' | 'saving' | 'investment' | 'budget';
  createdAt: string;
}
