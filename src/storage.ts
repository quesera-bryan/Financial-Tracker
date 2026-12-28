import type { AppData } from './types'

const STORAGE_KEY = 'personal-finance-tracker-v2'
const LEGACY_STORAGE_KEY = 'personal-finance-tracker-v1'

export const defaultCategories = [
  { id: 'needs', name: 'Kebutuhan Pokok', allocationPercentage: 60, color: '#F5D547', icon: 'House' },
  { id: 'lifestyle', name: 'Jajan / Bebas', allocationPercentage: 5, color: '#A78BFA', icon: 'ShoppingBag' },
  { id: 'investment', name: 'Investasi', allocationPercentage: 10, color: '#60A5FA', icon: 'TrendingUp' },
  { id: 'emergency', name: 'Dana Darurat', allocationPercentage: 15, color: '#4ADE80', icon: 'ShieldCheck' },
  { id: 'savings', name: 'Tabungan', allocationPercentage: 10, color: '#FB7185', icon: 'PiggyBank' },
]

export const defaultData: AppData = {
  transactions: [],
  categories: defaultCategories,
  savings: [],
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
    initialBalance: 0,
    budgetConfiguration: defaultCategories,
    overspendingThreshold: 80,
    dailyReminderEnabled: true,
    dailyReminderTime: '21:00',
  },
  profile: {
    name: '',
    occupation: '',
    avatarId: 'pp-1-kreator',
    legendaryUnlocked: false,
    setupComplete: false,
  },
  receivables: [],
  reminders: [],
  savingsTargets: [],
}

export function loadData(): AppData {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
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
        setupComplete: parsed.profile?.setupComplete ?? Boolean(parsed.profile?.name?.trim() && parsed.profile.name !== 'Alex Dev'),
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
  localStorage.removeItem(LEGACY_STORAGE_KEY)
  localStorage.removeItem(STORAGE_KEY)
  return structuredClone(defaultData)
}
