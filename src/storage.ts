import type { AppData } from './types'

const STORAGE_KEY = 'personal-finance-tracker-v1'

export const defaultCategories = [
  { id: 'needs', name: 'Kebutuhan Pokok', allocationPercentage: 60, color: '#F5D547', icon: 'House' },
  { id: 'lifestyle', name: 'Jajan / Bebas', allocationPercentage: 5, color: '#A78BFA', icon: 'ShoppingBag' },
  { id: 'investment', name: 'Investasi', allocationPercentage: 10, color: '#60A5FA', icon: 'TrendingUp' },
  { id: 'emergency', name: 'Dana Darurat', allocationPercentage: 15, color: '#4ADE80', icon: 'ShieldCheck' },
  { id: 'savings', name: 'Tabungan', allocationPercentage: 10, color: '#FB7185', icon: 'PiggyBank' },
]

const now = new Date()
const date = (day: number) => new Date(now.getFullYear(), now.getMonth(), day).toISOString()

export const defaultData: AppData = {
  transactions: [
    { id: crypto.randomUUID(), date: date(1), type: 'income', description: 'Gaji Bulanan', categoryId: 'income', accountId: 'bca', amount: 12500000, notes: '', createdAt: date(1), updatedAt: date(1) },
    { id: crypto.randomUUID(), date: date(3), type: 'expense', description: 'Belanja Bulanan', categoryId: 'needs', accountId: 'bca', amount: 1850000, notes: 'Supermarket', createdAt: date(3), updatedAt: date(3) },
    { id: crypto.randomUUID(), date: date(5), type: 'expense', description: 'Sewa Apartemen', categoryId: 'needs', accountId: 'bca', amount: 3500000, notes: 'Pembayaran bulanan', createdAt: date(5), updatedAt: date(5) },
    { id: crypto.randomUUID(), date: date(8), type: 'expense', description: 'Dinner Bareng Teman', categoryId: 'lifestyle', accountId: 'jago', amount: 425000, notes: '', createdAt: date(8), updatedAt: date(8) },
    { id: crypto.randomUUID(), date: date(10), type: 'expense', description: 'Langganan Aplikasi', categoryId: 'lifestyle', accountId: 'jago', amount: 249000, notes: 'Creative tools', createdAt: date(10), updatedAt: date(10) },
    { id: crypto.randomUUID(), date: date(12), type: 'expense', description: 'Setor Dana Darurat', categoryId: 'emergency', accountId: 'seabank', amount: 1500000, notes: '', createdAt: date(12), updatedAt: date(12) },
  ],
  categories: defaultCategories,
  savings: [
    { id: crypto.randomUUID(), date: date(12), category: 'Emergency Fund', amount: 1500000, accountId: 'seabank', notes: 'Setoran bulanan' },
    { id: crypto.randomUUID(), date: date(1), category: 'Savings', amount: 1000000, accountId: 'bca', notes: 'Dana liburan' },
  ],
  accounts: [
    { id: 'bca', name: 'BCA', type: 'Bank' },
    { id: 'bni', name: 'BNI', type: 'Bank' },
    { id: 'jago', name: 'Bank Jago', type: 'Bank' },
    { id: 'seabank', name: 'SeaBank', type: 'Bank' },
    { id: 'superbank', name: 'Superbank', type: 'Bank' },
    { id: 'krom', name: 'Krom Bank', type: 'Bank' },
    { id: 'linebank', name: 'LINE Bank', type: 'Bank' },
    { id: 'cash', name: 'Cash', type: 'Cash' },
  ],
  settings: {
    appName: 'Finora',
    currency: 'IDR',
    dateFormat: 'DD/MM/YYYY',
    theme: 'dark',
    initialBalance: 18500000,
    budgetConfiguration: defaultCategories,
    overspendingThreshold: 80,
    dailyReminderEnabled: true,
    dailyReminderTime: '21:00',
  },
  profile: {
    name: 'Alex Dev',
    occupation: 'Personal Account',
    avatarId: 'pp-1-kreator',
    legendaryUnlocked: false,
  },
  receivables: [],
  reminders: [],
  savingsTargets: [],
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(defaultData)
    const parsed = JSON.parse(raw)
    if (!parsed.transactions || !parsed.accounts || !parsed.settings) throw new Error('Invalid saved data')
    const accounts = [...parsed.accounts]
    for (const account of defaultData.accounts) {
      if (!accounts.some((item: { id: string; name: string }) => item.id === account.id || item.name.toLowerCase() === account.name.toLowerCase())) {
        accounts.push(account)
      }
    }
    return {
      ...parsed,
      accounts,
      profile: {
        name: parsed.profile?.name ?? defaultData.profile.name,
        occupation: parsed.profile?.occupation ?? defaultData.profile.occupation,
        avatarId: parsed.profile?.avatarId ?? defaultData.profile.avatarId,
        legendaryUnlocked: parsed.profile?.legendaryUnlocked ?? false,
      },
      receivables: parsed.receivables ?? [],
      reminders: parsed.reminders ?? [],
      savingsTargets: parsed.savingsTargets ?? [],
      settings: {
        ...structuredClone(defaultData.settings),
        ...parsed.settings,
      },
    } as AppData
  } catch {
    return structuredClone(defaultData)
  }
}

export function saveData(data: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetData() {
  localStorage.removeItem(STORAGE_KEY)
  return structuredClone(defaultData)
}
