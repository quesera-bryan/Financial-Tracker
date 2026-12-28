import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft, ArrowUpRight, BarChart3, Bell, ChevronDown, CircleDollarSign,
  CalendarClock, Download, HandCoins, LayoutDashboard, Menu, PiggyBank, Plus, ReceiptText, Search,
  Settings as SettingsIcon, ShieldCheck, Sparkles, SlidersHorizontal, Trash2, TrendingUp,
  Upload, UserRound, WalletCards, X, Target as TargetIcon,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { format, isWithinInterval, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from 'date-fns'
import type { AppData, Profile, Receivable, Reminder, SavingsEntry, SavingsTarget, Transaction } from './types'
import pp1 from './assets/profile-default/pp-1-kreator.png'
import pp2 from './assets/profile-default/pp-2-hijab.png'
import pp3 from './assets/profile-default/pp-3-kucing.png'
import pp4 from './assets/profile-default/pp-4-robot.png'
import pp5 from './assets/profile-default/pp-5-astronot.png'
import pp6 from './assets/profile-default/pp-6-jenggot.png'
import pp7 from './assets/profile-default/pp-7-rambut-bob.png'
import pp8 from './assets/profile-default/pp-8-rubah.png'
import legendary1 from './assets/profile-default/Mr. Bryan Parker (Legendary).png'
import legendary2 from './assets/profile-default/Masked Web-Suited Gentleman Pose (Legendary2).png'
import legendary3 from './assets/profile-default/Mr. Bryan Parker (Legendary 3).png'
import { loadData, resetData, saveData } from './storage'
import './App.css'

type Page = 'Dashboard' | 'Transactions' | 'Budget' | 'Savings' | 'Receivables' | 'Reminders' | 'Reports' | 'Profile' | 'Settings'

const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)

const profilePhotos = [
  { id: 'pp-1-kreator', name: 'Kreator', src: pp1, legendary: false },
  { id: 'pp-2-hijab', name: 'Hijab', src: pp2, legendary: false },
  { id: 'pp-3-kucing', name: 'Kucing', src: pp3, legendary: false },
  { id: 'pp-4-robot', name: 'Robot', src: pp4, legendary: false },
  { id: 'pp-5-astronot', name: 'Astronot', src: pp5, legendary: false },
  { id: 'pp-6-jenggot', name: 'Jenggot', src: pp6, legendary: false },
  { id: 'pp-7-rambut-bob', name: 'Rambut Bob', src: pp7, legendary: false },
  { id: 'pp-8-rubah', name: 'Rubah', src: pp8, legendary: false },
  { id: 'legendary-1', name: 'Bryan Parker', src: legendary1, legendary: true },
  { id: 'legendary-2', name: 'Masked Gentleman', src: legendary2, legendary: true },
  { id: 'legendary-3', name: 'Bryan Parker II', src: legendary3, legendary: true },
]

function App() {
  const [data, setData] = useState<AppData>(() => loadData())
  const [page, setPage] = useState<Page>('Dashboard')
  const [period, setPeriod] = useState('This Month')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [transactionModal, setTransactionModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const createRipple = (event: PointerEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button')
      if (!button || button.disabled) return

      const rect = button.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height)
      const ripple = document.createElement('span')
      ripple.className = 'button-ripple'
      ripple.style.width = `${size}px`
      ripple.style.height = `${size}px`
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`
      button.appendChild(ripple)
      window.setTimeout(() => ripple.remove(), 520)
    }

    document.addEventListener('pointerdown', createRipple)
    return () => document.removeEventListener('pointerdown', createRipple)
  }, [])

  const updateData = (next: AppData) => {
    setData(next)
    saveData(next)
  }

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const now = new Date()
  const periodRange = useMemo(() => {
    if (period === 'Last Month') return { start: startOfMonth(subMonths(now, 1)), end: endOfMonth(subMonths(now, 1)) }
    if (period === 'This Year') return { start: startOfYear(now), end: endOfYear(now) }
    return { start: startOfMonth(now), end: endOfMonth(now) }
  }, [period]) // eslint-disable-line react-hooks/exhaustive-deps

  const periodTransactions = data.transactions.filter((item) =>
    isWithinInterval(new Date(item.date), periodRange),
  )
  const income = periodTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const expenses = periodTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const allIncome = data.transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const allExpenses = data.transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const totalBalance = data.settings.initialBalance + allIncome - allExpenses

  const openNewTransaction = (transaction?: Transaction) => {
    setEditingTransaction(transaction ?? null)
    setTransactionModal(true)
  }

  const saveTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTransaction) {
      updateData({
        ...data,
        transactions: data.transactions.map((item) =>
          item.id === editingTransaction.id
            ? { ...item, ...transaction, updatedAt: new Date().toISOString() }
            : item,
        ),
      })
      notify('Transaksi berhasil diperbarui')
    } else {
      const next: Transaction = {
        ...transaction,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      updateData({ ...data, transactions: [next, ...data.transactions] })
      notify('Transaksi berhasil disimpan')
    }
    setTransactionModal(false)
  }

  const deleteTransaction = (id: string) => {
    if (!window.confirm('Hapus transaksi ini?')) return
    updateData({ ...data, transactions: data.transactions.filter((item) => item.id !== id) })
    notify('Transaksi berhasil dihapus')
  }

  const navItems = [
    { label: 'Dashboard' as Page, icon: LayoutDashboard },
    { label: 'Transactions' as Page, icon: ReceiptText },
    { label: 'Budget' as Page, icon: SlidersHorizontal },
    { label: 'Savings' as Page, icon: PiggyBank },
    { label: 'Receivables' as Page, icon: HandCoins },
    { label: 'Reminders' as Page, icon: CalendarClock },
    { label: 'Reports' as Page, icon: BarChart3 },
    { label: 'Profile' as Page, icon: UserRound },
    { label: 'Settings' as Page, icon: SettingsIcon },
  ]

  const finishProfileSetup = (profile: Profile) => {
    updateData({ ...data, profile })
    notify('Profil berhasil dibuat')
  }

  if (!data.profile.setupComplete) {
    return <ProfileSetup onComplete={finishProfileSetup} />
  }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <span>{data.settings.appName}</span>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={page === label ? 'active' : ''}
              onClick={() => { setPage(label); setMobileOpen(false) }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="sidebar-footer" onClick={() => setPage('Profile')}>
          <ProfileAvatar profile={data.profile} size="small" />
          <div><strong>{data.profile.name}</strong><small>{data.profile.occupation || 'Personal Account'}</small></div>
          <ChevronDown size={16} />
        </button>
      </aside>

      <main>
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <div className="page-title">
            <span>{format(now, 'EEEE, dd MMMM yyyy')}</span>
            <h1>{page}</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications" onClick={() => setPage('Reminders')}><Bell size={19} /><i /></button>
            <button className="quick-add" onClick={() => openNewTransaction()}><Plus size={18} /> Quick Add</button>
          </div>
        </header>

        <div className="content">
          {page === 'Dashboard' && (
            <Dashboard
              data={data}
              period={period}
              setPeriod={setPeriod}
              income={income}
              expenses={expenses}
              totalBalance={totalBalance}
              periodTransactions={periodTransactions}
              onNavigate={setPage}
              onAdd={() => openNewTransaction()}
            />
          )}
          {page === 'Transactions' && (
            <TransactionsPage data={data} onAdd={openNewTransaction} onEdit={openNewTransaction} onDelete={deleteTransaction} />
          )}
          {page === 'Budget' && <BudgetPage data={data} income={income} updateData={updateData} notify={notify} />}
          {page === 'Savings' && (
            <SavingsPage data={data} updateData={updateData} notify={notify} />
          )}
          {page === 'Receivables' && (
            <ReceivablesPage data={data} updateData={updateData} notify={notify} />
          )}
          {page === 'Reminders' && (
            <RemindersPage data={data} updateData={updateData} notify={notify} />
          )}
          {page === 'Reports' && <ReportsPage data={data} />}
          {page === 'Profile' && (
            <ProfilePage data={data} updateData={updateData} notify={notify} />
          )}
          {page === 'Settings' && (
            <SettingsPage data={data} updateData={updateData} notify={notify} />
          )}
        </div>
      </main>

      {transactionModal && (
        <TransactionModal
          data={data}
          transaction={editingTransaction}
          onClose={() => setTransactionModal(false)}
          onSave={saveTransaction}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function Dashboard({ data, period, setPeriod, income, expenses, totalBalance, periodTransactions, onNavigate, onAdd }: {
  data: AppData
  period: string
  setPeriod: (value: string) => void
  income: number
  expenses: number
  totalBalance: number
  periodTransactions: Transaction[]
  onNavigate: (page: Page) => void
  onAdd: () => void
}) {
  const monthly = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = subMonths(new Date(), 5 - index)
      const monthTransactions = data.transactions.filter((item) => {
        const transactionDate = new Date(item.date)
        return transactionDate.getMonth() === date.getMonth() && transactionDate.getFullYear() === date.getFullYear()
      })
      return {
        month: format(date, 'MMM'),
        income: monthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
        expense: monthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0),
      }
    })
  }, [data.transactions])

  const categoryExpenses = data.categories.map((category) => ({
    name: category.name,
    value: periodTransactions.filter((item) => item.type === 'expense' && item.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0),
    color: category.color,
  })).filter((item) => item.value > 0)

  const cards = [
    { label: 'Total Balance', value: totalBalance, icon: WalletCards, tone: 'yellow', change: '+8.2%' },
    { label: 'Total Income', value: income, icon: ArrowDownLeft, tone: 'green', change: '+12.5%' },
    { label: 'Total Expenses', value: expenses, icon: ArrowUpRight, tone: 'red', change: '-3.1%' },
    { label: 'Remaining Budget', value: Math.max(income - expenses, 0), icon: CircleDollarSign, tone: 'blue', change: '67.4%' },
  ]

  return (
    <>
      <div className="period-row">
        <div className="period-tabs">
          {['This Month', 'Last Month', 'This Year'].map((item) => (
            <button key={item} className={period === item ? 'active' : ''} onClick={() => setPeriod(item)}>{item}</button>
          ))}
        </div>
        <button className="date-button"><SlidersHorizontal size={16} /> Custom Range <ChevronDown size={14} /></button>
      </div>

      <section className="metric-grid">
        {cards.map(({ label, value, icon: Icon, tone, change }) => (
          <article className="metric-card" key={label}>
            <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
            <div className="metric-label">{label}</div>
            <strong>{rupiah(value)}</strong>
            <small className={tone === 'red' ? 'negative' : ''}>{change} <span>vs last period</span></small>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel cash-flow">
          <div className="panel-head">
            <div><span className="eyebrow">OVERVIEW</span><h2>Cash Flow</h2></div>
            <div className="chart-legend"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expense</span></div>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 10, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F5D547" stopOpacity={0.28}/><stop offset="100%" stopColor="#F5D547" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid stroke="#30323A" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" stroke="#71717A" tickLine={false} axisLine={false} />
                <YAxis stroke="#71717A" tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000000}M`} />
                <Tooltip formatter={(value) => rupiah(Number(value))} contentStyle={{ background: '#272A32', border: '1px solid #353840', borderRadius: 10 }} />
                <Area type="monotone" dataKey="income" stroke="#F5D547" strokeWidth={2.5} fill="url(#incomeFill)" />
                <Area type="monotone" dataKey="expense" stroke="#F87171" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel expense-panel">
          <div className="panel-head"><div><span className="eyebrow">CATEGORIES</span><h2>Expense Breakdown</h2></div></div>
          {categoryExpenses.length ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryExpenses} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={3} stroke="none">
                      {categoryExpenses.map((item) => <Cell key={item.name} fill={item.color} />)}
                    </Pie>
                    <Tooltip formatter={(value) => rupiah(Number(value))} contentStyle={{ background: '#272A32', border: '1px solid #353840', borderRadius: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><strong>{rupiah(expenses)}</strong><span>Total</span></div>
              </div>
              <div className="expense-list">
                {categoryExpenses.slice(0, 4).map((item) => (
                  <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{rupiah(item.value)}</strong></div>
                ))}
              </div>
            </>
          ) : <EmptyState text="Belum ada pengeluaran pada periode ini" />}
        </article>
      </section>

      <section className="lower-grid">
        <article className="panel transactions-panel">
          <div className="panel-head">
            <div><span className="eyebrow">ACTIVITY</span><h2>Recent Transactions</h2></div>
            <button className="text-button" onClick={() => onNavigate('Transactions')}>View all <ArrowUpRight size={15} /></button>
          </div>
          <div className="recent-list">
            {periodTransactions.length ? periodTransactions.slice(0, 6).map((item) => {
              const category = data.categories.find((category) => category.id === item.categoryId)
              return (
                <div className="recent-item" key={item.id}>
                  <div className={`transaction-icon ${item.type}`}>{item.type === 'income' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</div>
                  <div className="recent-description"><strong>{item.description}</strong><span>{category?.name ?? 'Pemasukan'} · {format(new Date(item.date), 'dd MMM')}</span></div>
                  <strong className={item.type}>{item.type === 'income' ? '+' : '-'} {rupiah(item.amount)}</strong>
                </div>
              )
            }) : <EmptyState text="Belum ada transaksi" action={<button onClick={onAdd}>Tambah transaksi</button>} />}
          </div>
        </article>

        <article className="panel budget-summary">
          <div className="panel-head"><div><span className="eyebrow">ALLOCATION</span><h2>Budget Summary</h2></div></div>
          <div className="budget-mini-list">
            {data.categories.slice(0, 4).map((category) => {
              const target = income * category.allocationPercentage / 100
              const used = periodTransactions.filter((item) => item.type === 'expense' && item.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0)
              const percent = target ? Math.round(used / target * 100) : 0
              return (
                <div className="budget-mini" key={category.id}>
                  <div><span>{category.name}</span><strong>{percent}%</strong></div>
                  <div className="progress"><i style={{ width: `${Math.min(percent, 100)}%`, background: category.color }} /></div>
                  <small>{rupiah(used)} of {rupiah(target)}</small>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </>
  )
}

function TransactionsPage({ data, onAdd, onEdit, onDelete }: {
  data: AppData
  onAdd: (transaction?: Transaction) => void
  onEdit: (transaction: Transaction) => void
  onDelete: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const filtered = data.transactions
    .filter((item) => type === 'all' || item.type === type)
    .filter((item) => item.description.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))

  return (
    <section className="panel full-panel">
      <div className="page-panel-head">
        <div><span className="eyebrow">ACTIVITY</span><h2>All Transactions</h2></div>
        <button className="primary-button" onClick={() => onAdd()}><Plus size={17} /> Add Transaction</button>
      </div>
      <div className="table-toolbar">
        <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions..." /></label>
        <select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th>Type</th><th>Amount</th><th /></tr></thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td data-label="Date">{format(new Date(item.date), 'dd MMM yyyy')}</td>
                <td data-label="Description"><strong>{item.description}</strong></td>
                <td data-label="Category">{data.categories.find((category) => category.id === item.categoryId)?.name ?? 'Pemasukan'}</td>
                <td data-label="Account">{data.accounts.find((account) => account.id === item.accountId)?.name ?? '-'}</td>
                <td data-label="Type"><span className={`type-pill ${item.type}`}>{item.type}</span></td>
                <td data-label="Amount" className={item.type}><strong>{item.type === 'income' ? '+' : '-'} {rupiah(item.amount)}</strong></td>
                <td data-label="Action"><button className="row-action" onClick={() => onEdit(item)}>Edit</button><button className="row-delete" onClick={() => onDelete(item.id)} aria-label="Delete"><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && <EmptyState text="Tidak ada transaksi yang cocok" />}
      </div>
    </section>
  )
}

function BudgetPage({ data, income, updateData, notify }: {
  data: AppData
  income: number
  updateData: (data: AppData) => void
  notify: (message: string) => void
}) {
  const [showRecommendation, setShowRecommendation] = useState(true)
  const recommendation = income < 5000000
    ? { needs: 60, lifestyle: 5, investment: 10, emergency: 15, savings: 10, label: 'Rencana Hemat' }
    : income < 15000000
      ? { needs: 55, lifestyle: 10, investment: 10, emergency: 15, savings: 10, label: 'Rencana Seimbang' }
      : { needs: 50, lifestyle: 10, investment: 15, emergency: 15, savings: 10, label: 'Rencana Pertumbuhan' }

  const getRecommendation = (categoryId: string) => {
    if (categoryId === 'needs') return recommendation.needs
    if (categoryId === 'lifestyle') return recommendation.lifestyle
    if (categoryId === 'investment') return recommendation.investment
    if (categoryId === 'emergency') return recommendation.emergency
    if (categoryId === 'savings') return recommendation.savings
    return data.categories.find((category) => category.id === categoryId)?.allocationPercentage ?? 0
  }

  const applyRecommendation = () => {
    if (!window.confirm('Terapkan rekomendasi alokasi ini ke seluruh kategori budget?')) return
    const categories = data.categories.map((category) => ({
      ...category,
      allocationPercentage: getRecommendation(category.id),
    }))
    updateData({
      ...data,
      categories,
      settings: { ...data.settings, budgetConfiguration: categories },
    })
    notify('Rekomendasi budget berhasil diterapkan')
  }

  return (
    <section>
      <div className="section-heading"><div><span className="eyebrow">MONTHLY PLAN</span><h2>Budget Allocation</h2></div><span className="allocation-total">Total allocation <strong>100%</strong></span></div>
      {showRecommendation && (
        <article className="recommendation-panel">
          <div className="recommendation-heading">
            <div className="recommendation-icon"><Sparkles size={20} /></div>
            <div><span className="eyebrow">SMART RECOMMENDATION</span><h2>{recommendation.label}</h2><p>Berdasarkan pemasukan periode ini: <strong>{rupiah(income)}</strong></p></div>
            <button className="recommendation-close" onClick={() => setShowRecommendation(false)} aria-label="Tutup rekomendasi"><X size={16} /></button>
          </div>
          {income > 0 ? (
            <>
              <div className="recommendation-grid">
                {data.categories.map((category) => {
                  const percent = getRecommendation(category.id) || category.allocationPercentage
                  return (
                    <div className="recommendation-item" key={category.id}>
                      <span><i style={{ background: category.color }} />{category.name}</span>
                      <strong>{percent}%</strong>
                      <small>{rupiah(income * percent / 100)}</small>
                    </div>
                  )
                })}
              </div>
              <div className="recommendation-footer">
                <span>Alokasi ini menyesuaikan kebutuhan harian, masa depan, dan keamanan finansial.</span>
                <button className="primary-button" onClick={applyRecommendation}><Sparkles size={16} /> Terapkan Rekomendasi</button>
              </div>
            </>
          ) : (
            <div className="recommendation-empty">Tambahkan pemasukan untuk mendapatkan rekomendasi alokasi budget.</div>
          )}
        </article>
      )}
      {!showRecommendation && (
        <button className="recommendation-open" onClick={() => setShowRecommendation(true)}><Sparkles size={16} /> Tampilkan rekomendasi budget</button>
      )}
      <div className="budget-grid">
        {data.categories.map((category) => {
          const target = income * category.allocationPercentage / 100
          const used = data.transactions.filter((item) => item.type === 'expense' && item.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0)
          const percent = target ? used / target * 100 : 0
          const status = percent > 100 ? 'Over Budget' : percent >= 80 ? 'Hati-hati' : 'Aman'
          return (
            <article className="budget-card" key={category.id}>
              <div className="budget-card-head"><div className="budget-color" style={{ background: category.color }} /><div><strong>{category.name}</strong><span>{category.allocationPercentage}% allocation</span></div><span className={`status ${percent > 100 ? 'over' : percent >= 80 ? 'warn' : 'safe'}`}>{status}</span></div>
              <div className="budget-values"><div><span>Budget target</span><strong>{rupiah(target)}</strong></div><div><span>Used</span><strong>{rupiah(used)}</strong></div></div>
              <div className="progress large"><i style={{ width: `${Math.min(percent, 100)}%`, background: category.color }} /></div>
              <div className="budget-footer"><span>{rupiah(Math.max(target - used, 0))} remaining</span><strong>{Math.round(percent)}%</strong></div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function SavingsPage({ data, updateData, notify }: { data: AppData; updateData: (data: AppData) => void; notify: (message: string) => void }) {
  const [modal, setModal] = useState(false)
  const [targetModal, setTargetModal] = useState(false)
  const categories = [
    { name: 'Investment', label: 'Investasi', color: '#60A5FA', icon: TrendingUp },
    { name: 'Emergency Fund', label: 'Dana Darurat', color: '#4ADE80', icon: ShieldCheck },
    { name: 'Savings', label: 'Tabungan', color: '#F5D547', icon: PiggyBank },
  ] as const

  const saveEntry = (entry: Omit<SavingsEntry, 'id'>) => {
    updateData({ ...data, savings: [{ ...entry, id: crypto.randomUUID() }, ...data.savings] })
    setModal(false)
    notify('Setoran berhasil disimpan')
  }

  const saveTarget = (entry: Omit<SavingsTarget, 'id' | 'createdAt'>) => {
    const target: SavingsTarget = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      targetDate: new Date(`${entry.targetDate}T12:00:00`).toISOString(),
    }
    updateData({ ...data, savingsTargets: [target, ...(data.savingsTargets ?? [])] })
    setTargetModal(false)
    notify('Target tabungan berhasil dibuat')
  }

  const removeTarget = (id: string) => {
    if (!window.confirm('Hapus target tabungan ini?')) return
    updateData({ ...data, savingsTargets: (data.savingsTargets ?? []).filter((item) => item.id !== id) })
    notify('Target tabungan berhasil dihapus')
  }

  return (
    <section>
      <div className="section-heading">
        <div><span className="eyebrow">ASSETS</span><h2>Savings & Investment</h2></div>
        <div className="export-actions">
          <button className="secondary-button" onClick={() => setTargetModal(true)}><TargetIcon size={17} /> Buat Target</button>
          <button className="primary-button" onClick={() => setModal(true)}><Plus size={17} /> Add Deposit</button>
        </div>
      </div>
      <div className="savings-grid">
        {categories.map(({ name, label, color, icon: Icon }) => {
          const total = data.savings.filter((item) => item.category === name).reduce((sum, item) => sum + item.amount, 0)
          const target = (data.savingsTargets ?? []).filter((item) => item.category === name).reduce((sum, item) => sum + item.targetAmount, 0)
          const percent = target ? Math.min(Math.round(total / target * 100), 100) : 0
          return (
            <article className="savings-card" key={name}>
              <div className="savings-icon" style={{ background: `${color}18`, color }}><Icon size={21} /></div>
              <span>{label}</span><strong>{rupiah(total)}</strong>
              <div className="progress"><i style={{ width: `${percent}%`, background: color }} /></div>
              <small>{target ? `${percent}% dari target ${rupiah(target)}` : 'Belum ada target'}</small>
            </article>
          )
        })}
      </div>
      <section className="target-section">
        <div className="panel-head"><div><span className="eyebrow">GOALS</span><h2>Target Tabungan</h2></div></div>
        {(data.savingsTargets ?? []).length ? (
          <div className="target-grid">
            {(data.savingsTargets ?? []).map((target) => {
              const saved = data.savings.filter((item) => item.category === target.category).reduce((sum, item) => sum + item.amount, 0)
              const percent = target.targetAmount ? Math.min(Math.round(saved / target.targetAmount * 100), 100) : 0
              const remaining = Math.max(target.targetAmount - saved, 0)
              return (
                <article className="target-card" key={target.id}>
                  <div className="target-card-head">
                    <div className="target-icon"><TargetIcon size={18} /></div>
                    <div><strong>{target.name}</strong><span>{target.category === 'Savings' ? 'Tabungan' : target.category === 'Investment' ? 'Investasi' : 'Dana Darurat'}</span></div>
                    <button className="row-delete" onClick={() => removeTarget(target.id)} aria-label="Hapus target"><Trash2 size={15} /></button>
                  </div>
                  <div className="target-values"><strong>{rupiah(saved)}</strong><span>dari {rupiah(target.targetAmount)}</span></div>
                  <div className="progress target-progress"><i style={{ width: `${percent}%` }} /></div>
                  <div className="target-footer"><span>{rupiah(remaining)} tersisa</span><strong>{percent}%</strong></div>
                  <small>Target {format(new Date(target.targetDate), 'dd MMM yyyy')}</small>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="panel target-empty"><TargetIcon size={24} /><span>Belum ada target tabungan</span><button className="text-button" onClick={() => setTargetModal(true)}>Buat target pertama</button></div>
        )}
      </section>
      <article className="panel full-panel savings-history">
        <div className="panel-head"><div><span className="eyebrow">HISTORY</span><h2>Recent Deposits</h2></div></div>
        <div className="recent-list">
          {data.savings.map((item) => (
            <div className="recent-item" key={item.id}>
              <div className="transaction-icon savings"><PiggyBank size={18} /></div>
              <div className="recent-description"><strong>{item.category}</strong><span>{format(new Date(item.date), 'dd MMM yyyy')} · {item.notes || 'Setoran'}</span></div>
              <strong className="income">+ {rupiah(item.amount)}</strong>
            </div>
          ))}
        </div>
      </article>
      {modal && <SavingsModal accounts={data.accounts} onClose={() => setModal(false)} onSave={saveEntry} />}
      {targetModal && <SavingsTargetModal accounts={data.accounts} onClose={() => setTargetModal(false)} onSave={saveTarget} />}
    </section>
  )
}

function ReceivablesPage({ data, updateData, notify }: { data: AppData; updateData: (data: AppData) => void; notify: (message: string) => void }) {
  const [modal, setModal] = useState(false)
  const pending = data.receivables.filter((item) => item.status === 'pending')
  const pendingTotal = pending.reduce((sum, item) => sum + item.amount, 0)
  const paidTotal = data.receivables.filter((item) => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0)

  const saveReceivable = (entry: Omit<Receivable, 'id' | 'createdAt'>) => {
    updateData({
      ...data,
      receivables: [{ ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString(), dueDate: new Date(`${entry.dueDate}T12:00:00`).toISOString() }, ...data.receivables],
    })
    setModal(false)
    notify('Piutang berhasil dicatat')
  }

  const markPaid = (id: string) => {
    updateData({ ...data, receivables: data.receivables.map((item) => item.id === id ? { ...item, status: 'paid' } : item) })
    notify('Piutang ditandai lunas')
  }

  const removeReceivable = (id: string) => {
    if (!window.confirm('Hapus catatan piutang ini?')) return
    updateData({ ...data, receivables: data.receivables.filter((item) => item.id !== id) })
    notify('Catatan piutang berhasil dihapus')
  }

  return (
    <section>
      <div className="section-heading">
        <div><span className="eyebrow">RECEIVABLES</span><h2>Catatan Piutang</h2></div>
        <button className="primary-button" onClick={() => setModal(true)}><Plus size={17} /> Tambah Piutang</button>
      </div>
      <div className="report-grid">
        <article><span>Belum Diterima</span><strong className="expense">{rupiah(pendingTotal)}</strong></article>
        <article><span>Sudah Diterima</span><strong className="income">{rupiah(paidTotal)}</strong></article>
        <article><span>Jumlah Catatan</span><strong>{data.receivables.length}</strong></article>
        <article><span>Belum Lunas</span><strong>{pending.length}</strong></article>
      </div>
      <article className="panel full-panel">
        <div className="recent-list">
          {data.receivables.length ? data.receivables.map((item) => (
            <div className="receivable-row" key={item.id}>
              <div className="transaction-icon expense"><HandCoins size={18} /></div>
              <div className="recent-description"><strong>{item.debtor}</strong><span>{item.description} · Jatuh tempo {format(new Date(item.dueDate), 'dd MMM yyyy')}</span></div>
              <strong className={item.status === 'paid' ? 'income' : 'expense'}>{rupiah(item.amount)}</strong>
              <span className={`type-pill ${item.status === 'paid' ? 'income' : 'expense'}`}>{item.status === 'paid' ? 'Lunas' : 'Belum lunas'}</span>
              <div className="receivable-actions">
                {item.status === 'pending' && <button className="text-button" onClick={() => markPaid(item.id)}>Tandai lunas</button>}
                <button className="row-delete" onClick={() => removeReceivable(item.id)} aria-label="Hapus piutang"><Trash2 size={15} /></button>
              </div>
            </div>
          )) : <EmptyState text="Belum ada catatan piutang" />}
        </div>
      </article>
      {modal && <ReceivableModal onClose={() => setModal(false)} onSave={saveReceivable} />}
    </section>
  )
}

function RemindersPage({ data, updateData, notify }: { data: AppData; updateData: (data: AppData) => void; notify: (message: string) => void }) {
  const [modal, setModal] = useState(false)
  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)
  const monthIncome = data.transactions
    .filter((item) => item.type === 'income' && isWithinInterval(new Date(item.date), { start: monthStart, end: monthEnd }))
    .reduce((sum, item) => sum + item.amount, 0)
  const overspentCategories = data.categories.map((category) => {
    const target = monthIncome * category.allocationPercentage / 100
    const used = data.transactions
      .filter((item) => item.type === 'expense' && item.categoryId === category.id && isWithinInterval(new Date(item.date), { start: monthStart, end: monthEnd }))
      .reduce((sum, item) => sum + item.amount, 0)
    return { category, target, used, percent: target ? used / target * 100 : 0 }
  }).filter((item) => item.target > 0 && item.percent >= data.settings.overspendingThreshold)

  const todayPrefix = now.toISOString().slice(0, 10)
  const recordedToday = data.transactions.some((item) => item.date.slice(0, 10) === todayPrefix)
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const dailyReminderDue = data.settings.dailyReminderEnabled && currentTime >= data.settings.dailyReminderTime && !recordedToday

  const saveReminder = (entry: Omit<Reminder, 'id'>) => {
    updateData({
      ...data,
      reminders: [{ ...entry, id: crypto.randomUUID(), dueDate: new Date(`${entry.dueDate}T09:00:00`).toISOString() }, ...data.reminders],
    })
    setModal(false)
    notify('Reminder berhasil ditambahkan')
  }

  const toggleReminder = (id: string) => {
    updateData({ ...data, reminders: data.reminders.map((item) => item.id === id ? { ...item, completed: !item.completed } : item) })
  }

  const removeReminder = (id: string) => {
    if (!window.confirm('Hapus reminder ini?')) return
    updateData({ ...data, reminders: data.reminders.filter((item) => item.id !== id) })
    notify('Reminder berhasil dihapus')
  }

  const today = new Date().toISOString().slice(0, 10)
  const overdueCount = data.reminders.filter((item) => !item.completed && item.dueDate.slice(0, 10) < today).length

  return (
    <section>
      <div className="section-heading">
        <div><span className="eyebrow">NOTIFICATIONS</span><h2>Pengingat Keuangan</h2></div>
        <button className="primary-button" onClick={() => setModal(true)}><Plus size={17} /> Tambah Reminder</button>
      </div>
      <div className="report-grid">
        <article><span>Total Reminder</span><strong>{data.reminders.length}</strong></article>
        <article><span>Belum Selesai</span><strong>{data.reminders.filter((item) => !item.completed).length}</strong></article>
        <article><span>Terlambat</span><strong className="expense">{overdueCount}</strong></article>
        <article><span>Selesai</span><strong className="income">{data.reminders.filter((item) => item.completed).length}</strong></article>
      </div>
      <div className="smart-reminders">
        {overspentCategories.map(({ category, used, target, percent }) => (
          <article className="smart-reminder warning" key={category.id}>
            <div className="smart-reminder-icon"><ArrowUpRight size={18} /></div>
            <div><strong>Pengeluaran {category.name} hampir atau sudah kebablasan</strong><span>{rupiah(used)} dari target {rupiah(target)} · {Math.round(percent)}% terpakai</span></div>
            <button className="text-button" onClick={() => notify(`Anggaran ${category.name} perlu dikontrol`)}>Lihat</button>
          </article>
        ))}
        {dailyReminderDue ? (
          <article className="smart-reminder">
            <div className="smart-reminder-icon"><ReceiptText size={18} /></div>
            <div><strong>Belum mencatat keuangan hari ini</strong><span>Tambahkan pemasukan atau pengeluaran agar laporan tetap akurat.</span></div>
            <button className="text-button" onClick={() => document.querySelector<HTMLButtonElement>('.quick-add')?.click()}>Catat sekarang</button>
          </article>
        ) : (
          <article className="smart-reminder">
            <div className="smart-reminder-icon"><ReceiptText size={18} /></div>
            <div><strong>Pengingat pencatatan harian aktif</strong><span>{recordedToday ? 'Keuangan hari ini sudah tercatat.' : `Aktif pada pukul ${data.settings.dailyReminderTime}.`}</span></div>
          </article>
        )}
        {overspentCategories.length === 0 && (
          <article className="smart-reminder safe">
            <div className="smart-reminder-icon"><ShieldCheck size={18} /></div>
            <div><strong>Pengeluaran masih dalam batas aman</strong><span>Belum ada kategori yang melewati ambang pengingat.</span></div>
          </article>
        )}
      </div>
      <article className="panel reminder-settings">
        <div className="panel-head"><div><span className="eyebrow">AUTOMATIC</span><h2>Pengaturan Pengingat Otomatis</h2></div></div>
        <div className="reminder-settings-grid">
          <label>
            <span>Ambang pengeluaran</span>
            <div className="inline-number"><input type="number" min="50" max="100" value={data.settings.overspendingThreshold} onChange={(event) => updateData({ ...data, settings: { ...data.settings, overspendingThreshold: Math.min(100, Math.max(50, Number(event.target.value))) } })} /><b>%</b></div>
          </label>
          <label>
            <span>Pengingat harian</span>
            <button type="button" className={`toggle ${data.settings.dailyReminderEnabled ? 'on' : ''}`} onClick={() => updateData({ ...data, settings: { ...data.settings, dailyReminderEnabled: !data.settings.dailyReminderEnabled } })}><i /></button>
          </label>
          <label>
            <span>Waktu pengingat</span>
            <input type="time" value={data.settings.dailyReminderTime} onChange={(event) => updateData({ ...data, settings: { ...data.settings, dailyReminderTime: event.target.value } })} />
          </label>
        </div>
      </article>
      <article className="panel full-panel">
        <div className="recent-list">
          {data.reminders.length ? data.reminders.map((item) => {
            const overdue = !item.completed && item.dueDate.slice(0, 10) < today
            return (
              <div className={`reminder-row ${item.completed ? 'completed' : ''}`} key={item.id}>
                <button className={`reminder-check ${item.completed ? 'checked' : ''}`} onClick={() => toggleReminder(item.id)} aria-label="Selesaikan reminder">{item.completed ? '✓' : ''}</button>
                <div className="recent-description"><strong>{item.title}</strong><span>{format(new Date(item.dueDate), 'dd MMM yyyy')} · {item.repeat === 'none' ? 'Sekali' : item.repeat === 'monthly' ? 'Bulanan' : 'Tahunan'}{item.notes ? ` · ${item.notes}` : ''}</span></div>
                {item.amount > 0 && <strong>{rupiah(item.amount)}</strong>}
                {overdue && <span className="status over">Terlambat</span>}
                <button className="row-delete" onClick={() => removeReminder(item.id)} aria-label="Hapus reminder"><Trash2 size={15} /></button>
              </div>
            )
          }) : <EmptyState text="Belum ada reminder" />}
        </div>
      </article>
      {modal && <ReminderModal onClose={() => setModal(false)} onSave={saveReminder} />}
    </section>
  )
}

function ProfilePage({ data, updateData, notify }: { data: AppData; updateData: (data: AppData) => void; notify: (message: string) => void }) {
  const [profile, setProfile] = useState(data.profile)
  const [avatarClicks, setAvatarClicks] = useState(0)
  const [showLegendaryClue, setShowLegendaryClue] = useState(false)

  const save = () => {
    updateData({ ...data, profile: { ...profile, setupComplete: true } })
    notify('Profil berhasil diperbarui')
  }

  const handleAvatarClick = () => {
    const next = avatarClicks + 1
    setAvatarClicks(next)
    if (next >= 7 && !profile.legendaryUnlocked) {
      setProfile({ ...profile, legendaryUnlocked: true })
      updateData({ ...data, profile: { ...profile, legendaryUnlocked: true } })
      notify('Easter egg terbuka: avatar Legendary telah tersedia!')
      setAvatarClicks(0)
    } else if (next === 3) {
      setShowLegendaryClue(true)
    }
  }

  const selectAvatar = (avatarId: string) => {
    setProfile({ ...profile, avatarId })
  }

  return (
    <section className="profile-layout">
      <article className="panel profile-card">
        <div className="profile-card-content">
          <button className="profile-large profile-large-button" onClick={handleAvatarClick} aria-label="Foto profil. Ada misteri di balik ketukan berulang.">
            <ProfileAvatar profile={profile} size="large" />
          </button>
          <h2>{profile.name || 'Nama Pengguna'}</h2>
          <span>{profile.occupation || 'Personal Account'}</span>
        </div>
        {showLegendaryClue && !profile.legendaryUnlocked && (
          <div className="easter-clue">Clue: Aura langka menunggu setelah <strong>7 ketukan</strong> pada avatar ini.</div>
        )}
      </article>
      <article className="panel settings-card">
        <div className="panel-head"><div><span className="eyebrow">ACCOUNT</span><h2>Informasi Profil</h2></div></div>
        <label>Nama Lengkap<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
        <label>Profesi / Status<input value={profile.occupation} onChange={(event) => setProfile({ ...profile, occupation: event.target.value })} /></label>
        <div className="avatar-picker">
          <div className="avatar-picker-head"><span>Foto Profil Default</span><small>{profile.legendaryUnlocked ? '8 default + 3 Legendary terbuka' : 'Pilih foto normal atau temukan fotonya yang legendary'}</small></div>
          <div className="avatar-grid">
            {profilePhotos.map((photo) => {
              const locked = photo.legendary && !profile.legendaryUnlocked
              return (
                <button
                  key={photo.id}
                  className={`avatar-option ${profile.avatarId === photo.id ? 'selected' : ''} ${locked ? 'locked' : ''}`}
                  onClick={() => !locked && selectAvatar(photo.id)}
                  aria-label={locked ? `${photo.name} terkunci` : `Pilih ${photo.name}`}
                  title={locked ? 'Belum terbuka' : photo.name}
                >
                  {locked ? (
                    <><span className="locked-avatar">?</span><small>Legendary</small></>
                  ) : (
                    <><img src={photo.src} alt={photo.name} />{profile.avatarId === photo.id && <span className="avatar-selected-mark">✓</span>}<small>{photo.name}</small></>
                  )}
                </button>
              )
            })}
          </div>
          {!profile.legendaryUnlocked && (
            <div className="legendary-clue"><span>✦</span><p><strong>Petunjuk Easter Egg</strong><br />Tekan avatar profilmu berulang kali. Sesuatu yang langka baru akan muncul.</p></div>
          )}
        </div>
        <div className="profile-save-actions"><button className="primary-button" onClick={save}>Simpan Profil</button></div>
      </article>
    </section>
  )
}

function ProfileSetup({ onComplete }: { onComplete: (profile: Profile) => void }) {
  const [name, setName] = useState('')
  const [occupation, setOccupation] = useState('')
  const [avatarId, setAvatarId] = useState('pp-1-kreator')
  const [error, setError] = useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Masukkan nama untuk melanjutkan.')
      return
    }
    onComplete({
      name: trimmedName,
      occupation: occupation.trim(),
      avatarId,
      legendaryUnlocked: false,
      setupComplete: true,
    })
  }

  return (
    <main className="profile-setup-page">
      <section className="profile-setup-card">
        <div className="brand-mark"><span /></div>
        <span className="eyebrow">SELAMAT DATANG DI FINORA</span>
        <h1>Buat profilmu</h1>
        <p className="profile-setup-intro">Siapkan profil singkat sebelum mulai mencatat keuangan.</p>
        <form onSubmit={submit}>
          <label>Nama<input autoFocus required maxLength={60} value={name} onChange={(event) => { setName(event.target.value); setError('') }} placeholder="Nama kamu" /></label>
          <label>Profesi atau status <span className="optional-label">Opsional</span><input maxLength={60} value={occupation} onChange={(event) => setOccupation(event.target.value)} placeholder="Contoh: Freelancer" /></label>
          <div className="setup-avatar-field">
            <span className="setup-field-title">Pilih foto profil</span>
            <div className="setup-avatar-grid">
              {profilePhotos.filter((photo) => !photo.legendary).map((photo) => (
                <button
                  type="button"
                  className={`setup-avatar-option ${avatarId === photo.id ? 'selected' : ''}`}
                  key={photo.id}
                  onClick={() => setAvatarId(photo.id)}
                  aria-label={`Pilih foto ${photo.name}`}
                  title={photo.name}
                >
                  <img src={photo.src} alt="" />
                  {avatarId === photo.id && <span>✓</span>}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="setup-error" role="alert">{error}</p>}
          <button className="primary-button setup-submit" type="submit"><UserRound size={17} /> Buat Profil</button>
        </form>
        <p className="profile-privacy-note"><ShieldCheck size={14} /> Profil dan data keuangan tersimpan hanya di browser ini.</p>
      </section>
    </main>
  )
}

function ReportsPage({ data }: { data: AppData }) {
  const income = data.transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const expense = data.transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const savings = data.savings.reduce((sum, item) => sum + item.amount, 0)

  const exportCsv = () => {
    const header = 'Date,Description,Category,Account,Type,Amount,Notes'
    const rows = data.transactions.map((item) => [
      item.date,
      `"${item.description.replaceAll('"', '""')}"`,
      data.categories.find((category) => category.id === item.categoryId)?.name ?? 'Pemasukan',
      data.accounts.find((account) => account.id === item.accountId)?.name ?? '',
      item.type,
      item.amount,
      `"${item.notes.replaceAll('"', '""')}"`,
    ].join(','))
    downloadFile([header, ...rows].join('\n'), 'transactions.csv', 'text/csv')
  }

  const exportJson = () => downloadFile(JSON.stringify(data, null, 2), 'finora-backup.json', 'application/json')

  return (
    <section>
      <div className="section-heading"><div><span className="eyebrow">ANALYSIS</span><h2>Financial Reports</h2></div><div className="export-actions"><button className="secondary-button" onClick={exportCsv}><Download size={16} /> Export CSV</button><button className="primary-button" onClick={exportJson}><Download size={16} /> Export JSON</button></div></div>
      <div className="report-grid">
        <article><span>Total Income</span><strong className="income">{rupiah(income)}</strong></article>
        <article><span>Total Expenses</span><strong className="expense">{rupiah(expense)}</strong></article>
        <article><span>Total Savings</span><strong className="savings">{rupiah(savings)}</strong></article>
        <article><span>Net Balance</span><strong>{rupiah(income - expense)}</strong></article>
      </div>
      <article className="panel full-panel report-table">
        <div className="panel-head"><div><span className="eyebrow">MONTHLY SUMMARY</span><h2>All Time Performance</h2></div></div>
        <table>
          <thead><tr><th>Category</th><th>Transactions</th><th>Amount</th><th>Share</th></tr></thead>
          <tbody>
            {data.categories.map((category) => {
              const items = data.transactions.filter((item) => item.categoryId === category.id && item.type === 'expense')
              const amount = items.reduce((sum, item) => sum + item.amount, 0)
              return <tr key={category.id}><td><span className="category-dot" style={{ background: category.color }} />{category.name}</td><td>{items.length}</td><td>{rupiah(amount)}</td><td>{expense ? `${Math.round(amount / expense * 100)}%` : '0%'}</td></tr>
            })}
          </tbody>
        </table>
      </article>
    </section>
  )
}

function SettingsPage({ data, updateData, notify }: { data: AppData; updateData: (data: AppData) => void; notify: (message: string) => void }) {
  const [settings, setSettings] = useState(data.settings)
  const [accounts, setAccounts] = useState(data.accounts)
  const [categories, setCategories] = useState(data.categories)

  const save = () => {
    updateData({ ...data, settings: { ...settings, budgetConfiguration: categories }, accounts, categories })
    notify('Pengaturan berhasil disimpan')
  }

  const importBackup = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result)) as AppData
          if (!imported.transactions || !imported.accounts || !imported.settings) throw new Error('Invalid backup')
          if (!window.confirm('Pulihkan data backup? Data saat ini akan diganti.')) return
          updateData(imported)
          setSettings(imported.settings)
          setAccounts(imported.accounts)
          setCategories(imported.categories)
          notify('Backup berhasil dipulihkan')
        } catch {
          notify('File backup tidak valid')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const reset = () => {
    if (!window.confirm('Reset seluruh aplikasi ke data awal?')) return
    const next = resetData()
    updateData(next)
    setSettings(next.settings)
    setAccounts(next.accounts)
    setCategories(next.categories)
    notify('Data aplikasi telah di-reset')
  }

  const clearTransactions = () => {
    if (!window.confirm('Hapus semua transaksi? Tindakan ini tidak dapat dibatalkan.')) return
    updateData({ ...data, transactions: [], savings: [] })
    notify('Semua transaksi dan setoran telah dihapus')
  }

  const addAccount = () => {
    const name = window.prompt('Nama rekening atau bank')
    if (!name?.trim()) return
    setAccounts([...accounts, { id: crypto.randomUUID(), name: name.trim(), type: 'Bank' }])
  }

  const totalAllocation = categories.reduce((sum, category) => sum + Number(category.allocationPercentage), 0)

  return (
    <section className="settings-layout">
      <article className="panel settings-card">
        <div className="panel-head"><div><span className="eyebrow">GENERAL</span><h2>Preferences</h2></div></div>
        <label>Application Name<input value={settings.appName} onChange={(event) => setSettings({ ...settings, appName: event.target.value })} /></label>
        <label>Date Format<select value={settings.dateFormat} onChange={(event) => setSettings({ ...settings, dateFormat: event.target.value as typeof settings.dateFormat })}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select></label>
        <label>Initial Balance<input type="number" value={settings.initialBalance} onChange={(event) => setSettings({ ...settings, initialBalance: Number(event.target.value) })} /></label>
      </article>

      <article className="panel settings-card">
        <div className="panel-head"><div><span className="eyebrow">BUDGET</span><h2>Allocation</h2></div><span className={totalAllocation === 100 ? 'allocation-ok' : 'allocation-bad'}>{totalAllocation}%</span></div>
        {categories.map((category, index) => (
          <div className="setting-category" key={category.id}>
            <span className="category-dot" style={{ background: category.color }} />
            <strong>{category.name}</strong>
            <input type="number" min="0" max="100" value={category.allocationPercentage} onChange={(event) => setCategories(categories.map((item, itemIndex) => itemIndex === index ? { ...item, allocationPercentage: Number(event.target.value) } : item))} />
            <span>%</span>
          </div>
        ))}
      </article>

      <article className="panel settings-card">
        <div className="panel-head"><div><span className="eyebrow">ACCOUNTS</span><h2>Bank & Cash</h2></div><button className="text-button" onClick={addAccount}><Plus size={15} /> Add</button></div>
        <div className="account-list">
          {accounts.map((account) => <div key={account.id}><span className="account-icon"><WalletCards size={16} /></span><strong>{account.name}</strong><span>{account.type}</span></div>)}
        </div>
      </article>

      <article className="panel settings-card">
        <div className="panel-head"><div><span className="eyebrow">DATA</span><h2>Backup & Reset</h2></div></div>
        <div className="data-actions">
          <button onClick={importBackup}><Upload size={16} /> Import Backup</button>
          <button onClick={() => downloadFile(JSON.stringify(data, null, 2), 'finora-backup.json', 'application/json')}><Download size={16} /> Export Backup</button>
          <button className="danger" onClick={clearTransactions}><Trash2 size={16} /> Delete Transactions</button>
          <button className="danger" onClick={reset}><Trash2 size={16} /> Reset App</button>
        </div>
      </article>
      <div className="settings-save"><button className="primary-button" onClick={save} disabled={totalAllocation !== 100}>Save Changes</button></div>
    </section>
  )
}

function TransactionModal({ data, transaction, onClose, onSave }: {
  data: AppData
  transaction: Transaction | null
  onClose: () => void
  onSave: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void
}) {
  const [form, setForm] = useState({
    date: transaction?.date.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    type: transaction?.type ?? 'expense',
    description: transaction?.description ?? '',
    categoryId: transaction?.categoryId ?? (transaction?.type === 'income' ? 'income' : 'needs'),
    accountId: transaction?.accountId ?? data.accounts[0]?.id ?? '',
    amount: transaction?.amount ?? 0,
    notes: transaction?.notes ?? '',
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.description || form.amount <= 0) return
    onSave({ ...form, date: new Date(`${form.date}T12:00:00`).toISOString(), amount: Number(form.amount) })
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div><span className="eyebrow">NEW ENTRY</span><h2>{transaction ? 'Edit Transaction' : 'Add Transaction'}</h2></div><button onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={submit}>
          <div className="type-toggle">
            <button type="button" className={form.type === 'expense' ? 'active expense' : ''} onClick={() => setForm({ ...form, type: 'expense', categoryId: 'needs' })}>Expense</button>
            <button type="button" className={form.type === 'income' ? 'active income' : ''} onClick={() => setForm({ ...form, type: 'income', categoryId: 'income' })}>Income</button>
          </div>
          <label>Description<input autoFocus required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="e.g. Monthly salary" /></label>
          <div className="form-row">
            <label>Amount<input required type="number" min="1" value={form.amount || ''} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} placeholder="0" /></label>
            <label>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>Category<select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>{form.type === 'income' ? <option value="income">Pemasukan</option> : data.categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
            <label>Account<select value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })}>{data.accounts.map((account) => <option value={account.id} key={account.id}>{account.name}</option>)}</select></label>
          </div>
          <label>Notes<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Optional note" /></label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save Transaction</button></div>
        </form>
      </div>
    </div>
  )
}

function SavingsModal({ accounts, onClose, onSave }: {
  accounts: AppData['accounts']
  onClose: () => void
  onSave: (entry: Omit<SavingsEntry, 'id'>) => void
}) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), category: 'Savings' as SavingsEntry['category'], amount: 0, accountId: accounts[0]?.id ?? '', notes: '' })
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (form.amount <= 0) return
    onSave({ ...form, date: new Date(`${form.date}T12:00:00`).toISOString(), amount: Number(form.amount) })
  }
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div><span className="eyebrow">ASSET</span><h2>Add Deposit</h2></div><button onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={submit}>
          <div className="form-row"><label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as SavingsEntry['category'] })}><option value="Savings">Tabungan</option><option value="Investment">Investasi</option><option value="Emergency Fund">Dana Darurat</option></select></label><label>Date<input type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label></div>
          <div className="form-row"><label>Amount<input type="number" min="1" required value={form.amount || ''} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} /></label><label>Account<select value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })}>{accounts.map((account) => <option value={account.id} key={account.id}>{account.name}</option>)}</select></label></div>
          <label>Notes<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save Deposit</button></div>
        </form>
      </div>
    </div>
  )
}

function SavingsTargetModal({ accounts, onClose, onSave }: {
  accounts: AppData['accounts']
  onClose: () => void
  onSave: (entry: Omit<SavingsTarget, 'id' | 'createdAt'>) => void
}) {
  const [form, setForm] = useState({
    name: '',
    category: 'Savings' as SavingsTarget['category'],
    targetAmount: 0,
    targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10),
    accountId: accounts[0]?.id ?? '',
    notes: '',
  })
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.name.trim() || form.targetAmount <= 0) return
    onSave({ ...form, name: form.name.trim(), targetAmount: Number(form.targetAmount) })
  }
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div><span className="eyebrow">SAVINGS GOAL</span><h2>Buat Target Tabungan</h2></div>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <label>Nama Target<input autoFocus required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Contoh: Dana Liburan" /></label>
          <div className="form-row">
            <label>Kategori<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as SavingsTarget['category'] })}><option value="Savings">Tabungan</option><option value="Emergency Fund">Dana Darurat</option><option value="Investment">Investasi</option></select></label>
            <label>Tanggal Target<input required type="date" value={form.targetDate} onChange={(event) => setForm({ ...form, targetDate: event.target.value })} /></label>
          </div>
          <div className="form-row">
            <label>Nominal Target<input required type="number" min="1" value={form.targetAmount || ''} onChange={(event) => setForm({ ...form, targetAmount: Number(event.target.value) })} /></label>
            <label>Rekening<select value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })}>{accounts.map((account) => <option value={account.id} key={account.id}>{account.name}</option>)}</select></label>
          </div>
          <label>Catatan<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Batal</button><button type="submit" className="primary-button">Buat Target</button></div>
        </form>
      </div>
    </div>
  )
}

function ReceivableModal({ onClose, onSave }: {
  onClose: () => void
  onSave: (entry: Omit<Receivable, 'id' | 'createdAt'>) => void
}) {
  const [form, setForm] = useState({ debtor: '', description: '', amount: 0, dueDate: new Date().toISOString().slice(0, 10), status: 'pending' as Receivable['status'], notes: '' })
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.debtor.trim() || form.amount <= 0) return
    onSave({ ...form, debtor: form.debtor.trim(), amount: Number(form.amount) })
  }
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div><span className="eyebrow">RECEIVABLE</span><h2>Tambah Piutang</h2></div><button onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={submit}>
          <label>Nama Peminjam / Pihak<input autoFocus required value={form.debtor} onChange={(event) => setForm({ ...form, debtor: event.target.value })} /></label>
          <label>Deskripsi Piutang<input required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Contoh: Pinjaman acara" /></label>
          <div className="form-row">
            <label>Nominal<input required type="number" min="1" value={form.amount || ''} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} /></label>
            <label>Jatuh Tempo<input required type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
          </div>
          <label>Catatan<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Batal</button><button type="submit" className="primary-button">Simpan Piutang</button></div>
        </form>
      </div>
    </div>
  )
}

function ReminderModal({ onClose, onSave }: {
  onClose: () => void
  onSave: (entry: Omit<Reminder, 'id'>) => void
}) {
  const [form, setForm] = useState({ title: '', dueDate: new Date().toISOString().slice(0, 10), amount: 0, repeat: 'none' as Reminder['repeat'], completed: false, notes: '' })
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.title.trim()) return
    onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) })
  }
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head"><div><span className="eyebrow">REMINDER</span><h2>Tambah Pengingat</h2></div><button onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={submit}>
          <label>Judul Pengingat<input autoFocus required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Contoh: Bayar listrik" /></label>
          <div className="form-row">
            <label>Tanggal<input required type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
            <label>Pengulangan<select value={form.repeat} onChange={(event) => setForm({ ...form, repeat: event.target.value as Reminder['repeat'] })}><option value="none">Sekali</option><option value="monthly">Bulanan</option><option value="yearly">Tahunan</option></select></label>
          </div>
          <label>Nominal (Opsional)<input type="number" min="0" value={form.amount || ''} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} /></label>
          <label>Catatan<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Batal</button><button type="submit" className="primary-button">Simpan Reminder</button></div>
        </form>
      </div>
    </div>
  )
}

function ProfileAvatar({ profile, size }: { profile: AppData['profile']; size: 'small' | 'large' }) {
  const photo = profilePhotos.find((item) => item.id === profile.avatarId)
  const content = photo && (!photo.legendary || profile.legendaryUnlocked)
    ? <img className={`profile-photo profile-photo-${size}`} src={photo.src} alt={photo.name} />
    : <span className={`profile-initial profile-initial-${size}`}>{getInitials(profile.name)}</span>

  if (size === 'small') {
    return <span className="profile-avatar">{content}</span>
  }
  return content
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'AD'
}

function EmptyState({ text, action }: { text: string; action?: React.ReactNode }) {
  return <div className="empty-state"><ReceiptText size={24} /><span>{text}</span>{action}</div>
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export default App
