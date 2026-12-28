export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  date: string
  type: TransactionType
  description: string
  categoryId: string
  accountId: string
  amount: number
  notes: string
  createdAt: string
  updatedAt: string
}

export interface BudgetCategory {
  id: string
  name: string
  allocationPercentage: number
  color: string
  icon: string
}

export interface SavingsEntry {
  id: string
  date: string
  category: 'Investment' | 'Emergency Fund' | 'Savings'
  amount: number
  accountId: string
  notes: string
}

export interface Account {
  id: string
  name: string
  type: string
}

export interface Settings {
  appName: string
  currency: 'IDR'
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY'
  theme: 'dark'
  initialBalance: number
  budgetConfiguration: BudgetCategory[]
  overspendingThreshold: number
  dailyReminderEnabled: boolean
  dailyReminderTime: string
}

export interface Profile {
  name: string
  occupation: string
  avatarId: string
  legendaryUnlocked: boolean
  setupComplete: boolean
}

export interface Receivable {
  id: string
  debtor: string
  description: string
  amount: number
  dueDate: string
  status: 'pending' | 'paid'
  notes: string
  createdAt: string
}

export interface Reminder {
  id: string
  title: string
  dueDate: string
  amount: number
  repeat: 'none' | 'monthly' | 'yearly'
  completed: boolean
  notes: string
}

export interface SavingsTarget {
  id: string
  name: string
  category: 'Investment' | 'Emergency Fund' | 'Savings'
  targetAmount: number
  targetDate: string
  accountId: string
  notes: string
  createdAt: string
}

export interface AppData {
  transactions: Transaction[]
  categories: BudgetCategory[]
  savings: SavingsEntry[]
  accounts: Account[]
  settings: Settings
  profile: Profile
  receivables: Receivable[]
  reminders: Reminder[]
  savingsTargets: SavingsTarget[]
}
