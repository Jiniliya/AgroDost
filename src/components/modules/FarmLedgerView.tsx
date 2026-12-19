/**
 * AgroDost 2.0 — Farm Financial Ledger & Profit Analytics
 * Add/edit/delete transactions, filter by crop/type/search, Recharts visual charts,
 * crop-wise cost/acre & break-even analytics, and CSV export.
 */

import React, { useMemo, useState } from 'react';
import {
  Wallet,
  Plus,
  Trash2,
  Download,
  TrendingUp,
  TrendingDown,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ExpenseCategory, LedgerEntry, LedgerEntryType } from '../../types';
import { calculateFarmFinancialAnalytics } from '../../utils/farmIntelligence';
import {
  ChartCard,
  EmptyState,
  PageHeader,
  SearchToolbar,
  StatCard,
  StatusBadge,
} from '../ui/AgroUI';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Seeds',
  'Fertilizers & Manure',
  'Crop Protection',
  'Labor & Wages',
  'Irrigation & Electricity',
  'Equipment Rental',
  'Transportation',
  'Packaging & Storage',
  'Other',
];

const INCOME_CATEGORIES: LedgerEntry['category'][] = [
  'Crop Harvest Sale',
  'Subsidy Received',
  'Other Income',
];

const BAR_COLORS = ['#176B45', '#66B84A', '#F28C38', '#78C8E8', '#5B3CC4', '#FFD166'];

export const FarmLedgerView: React.FC = () => {
  const {
    ledgerEntries,
    addLedgerEntry,
    updateLedgerEntry,
    deleteLedgerEntry,
    farmCrops,
    farmProfile,
  } = useApp();

  const [typeFilter, setTypeFilter] = useState<'all' | LedgerEntryType>('all');
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [entryType, setEntryType] = useState<LedgerEntryType>('expense');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [crop, setCrop] = useState(farmCrops[0]?.cropName || 'Wheat');
  const [category, setCategory] = useState<LedgerEntry['category']>('Seeds');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [quantityQuintals, setQuantityQuintals] = useState('');
  const [description, setDescription] = useState('');

  const analytics = useMemo(
    () => calculateFarmFinancialAnalytics(ledgerEntries, farmCrops, farmProfile.totalLandArea),
    [ledgerEntries, farmCrops, farmProfile.totalLandArea]
  );

  const uniqueCrops = useMemo(
    () => ['All', ...Array.from(new Set(ledgerEntries.map((e) => e.crop).filter(Boolean)))],
    [ledgerEntries]
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ledgerEntries.filter((e) => {
      if (typeFilter !== 'all' && e.type !== typeFilter) return false;
      if (cropFilter !== 'All' && e.crop !== cropFilter) return false;
      if (
        q &&
        !e.description.toLowerCase().includes(q) &&
        !e.crop.toLowerCase().includes(q) &&
        !e.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ledgerEntries, typeFilter, cropFilter, search]);

  const resetForm = () => {
    setEditingId(null);
    setEntryType('expense');
    setDate(new Date().toISOString().slice(0, 10));
    setCrop(farmCrops[0]?.cropName || 'Wheat');
    setCategory('Seeds');
    setAmount('');
    setQuantity('');
    setQuantityQuintals('');
    setDescription('');
    setShowForm(false);
  };

  const startEdit = (item: LedgerEntry) => {
    setEditingId(item.id);
    setEntryType(item.type);
    setDate(item.date);
    setCrop(item.crop);
    setCategory(item.category);
    setAmount(String(item.amount));
    setQuantity(item.quantity || '');
    setQuantityQuintals(item.quantityQuintals ? String(item.quantityQuintals) : '');
    setDescription(item.description);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !description.trim()) return;

    const payload: Omit<LedgerEntry, 'id'> = {
      date,
      type: entryType,
      crop: crop.trim() || 'General Farm',
      category,
      description: description.trim(),
      amount: Math.round(numericAmount),
      quantity: quantity.trim() || undefined,
      quantityQuintals: quantityQuintals ? Number(quantityQuintals) : undefined,
    };

    if (editingId) {
      updateLedgerEntry(editingId, payload);
    } else {
      addLedgerEntry(payload);
    }
    resetForm();
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Crop', 'Category', 'Description', 'Quantity', 'Amount (INR)'];
    const rows = ledgerEntries.map((e) => [
      e.date,
      e.type,
      `"${e.crop.replace(/"/g, '""')}"`,
      `"${e.category.replace(/"/g, '""')}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${(e.quantity || '').replace(/"/g, '""')}"`,
      e.amount,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrodost-farm-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Markets & Finance"
        title="Farm Financial Ledger"
        subtitle="Track crop-wise income, input expenses, cost per acre, and break-even realization."
        icon={<Wallet className="w-5 h-5" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="agro-btn-secondary text-xs"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (showForm && !editingId) resetForm();
                else setShowForm(true);
              }}
              className="agro-btn-primary text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{showForm ? 'Close Form' : 'Add Transaction'}</span>
            </button>
          </div>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          label="Total Income"
          value={`₹${analytics.totalIncome.toLocaleString('en-IN')}`}
          sublabel={
            analytics.revenuePerAcreOverall
              ? `₹${analytics.revenuePerAcreOverall.toLocaleString('en-IN')} / acre`
              : 'Harvest & subsidy inflows'
          }
          icon={<TrendingUp className="w-4 h-4" />}
          tone="green"
        />
        <StatCard
          label="Total Expenses"
          value={`₹${analytics.totalExpense.toLocaleString('en-IN')}`}
          sublabel={
            analytics.costPerAcreOverall
              ? `₹${analytics.costPerAcreOverall.toLocaleString('en-IN')} / acre`
              : 'Inputs, labor & logistics'
          }
          icon={<TrendingDown className="w-4 h-4" />}
          tone="amber"
        />
        <StatCard
          label="Net Farm Profit"
          value={`${analytics.netProfit >= 0 ? '' : '-'}₹${Math.abs(analytics.netProfit).toLocaleString('en-IN')}`}
          sublabel={
            analytics.profitMarginPct !== null
              ? `${analytics.profitMarginPct}% profit margin`
              : 'Log income to calculate margin'
          }
          icon={<Wallet className="w-4 h-4" />}
          tone={analytics.netProfit >= 0 ? 'forest' : 'rose'}
        />
        <StatCard
          label="Recorded Entries"
          value={ledgerEntries.length}
          sublabel={`${analytics.cropBreakdown.length} crop accounts tracked`}
          tone="sky"
        />
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="agro-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#202820]">
              {editingId ? 'Edit Ledger Entry' : 'Record New Farm Transaction'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="p-1.5 text-[#778477] hover:text-[#202820] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Type</label>
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2]">
                {(['expense', 'income'] as LedgerEntryType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setEntryType(t);
                      setCategory(t === 'income' ? 'Crop Harvest Sale' : 'Seeds');
                    }}
                    className={`py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                      entryType === t
                        ? t === 'income'
                          ? 'bg-[#176B45] text-white'
                          : 'bg-[#F28C38] text-white'
                        : 'text-[#516051]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="agro-input" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Crop</label>
              <input
                type="text"
                required
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="Wheat, Soybean, Onion"
                className="agro-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LedgerEntry['category'])}
                className="agro-input"
              >
                {(entryType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Amount (₹) *</label>
              <input
                type="number"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g., 4500"
                className="agro-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Quantity Note</label>
              <input
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 4 bags / 20 Qtl"
                className="agro-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">
                Harvest Quintals (Optional)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={quantityQuintals}
                onChange={(e) => setQuantityQuintals(e.target.value)}
                placeholder="For break-even ₹/Qtl"
                className="agro-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Description *</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short note about transaction"
                className="agro-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={resetForm} className="agro-btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" className="agro-btn-primary text-xs">
              <Check className="w-4 h-4" />
              <span>{editingId ? 'Save Changes' : 'Save Transaction'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <ChartCard
            title="Monthly Income vs. Expenses"
            subtitle="Cashflow comparison across recorded dates."
          >
            {analytics.monthlyCashflow.length === 0 ? (
              <p className="text-xs text-[#778477] py-12 text-center">No cashflow data recorded yet.</p>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyCashflow} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#516051' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#778477' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #E5EAE2', fontSize: '12px' }}
                    />
                    <Bar dataKey="income" name="Income" fill="#176B45" radius={[6, 6, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="expense" name="Expense" fill="#F28C38" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-5">
          <ChartCard
            title="Expense Distribution"
            subtitle="Share of farm spending by input category."
          >
            {analytics.expenseCategories.length === 0 ? (
              <p className="text-xs text-[#778477] py-12 text-center">No expenses logged yet.</p>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.expenseCategories.slice(0, 6)}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11, fill: '#778477' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={118}
                      tick={{ fontSize: 11, fill: '#202820' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Spent']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #E5EAE2', fontSize: '12px' }}
                    />
                    <Bar dataKey="amount" radius={[0, 6, 6, 0]} maxBarSize={22}>
                      {analytics.expenseCategories.slice(0, 6).map((_, idx) => (
                        <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Crop-wise Profit Summary */}
      {analytics.cropBreakdown.length > 0 && (
        <section className="agro-card p-5">
          <h2 className="text-sm sm:text-base font-bold text-[#202820] mb-3">
            Crop-Wise Profitability & Cost per Acre
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE2] text-[#778477]">
                  <th className="py-2.5 pr-4 font-semibold">Crop</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Income</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Expense</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Net Profit</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Cost / Acre</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Break-Even / Qtl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE2]">
                {analytics.cropBreakdown.map((row) => (
                  <tr key={row.crop} className="hover:bg-[#F7F8EF]/60">
                    <td className="py-3 pr-4 font-bold text-[#202820]">
                      {row.crop}
                      {row.areaAcres ? (
                        <span className="font-normal text-[#778477]"> ({row.areaAcres} ac)</span>
                      ) : null}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#176B45] font-semibold">
                      ₹{row.income.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#B55400] font-semibold">
                      ₹{row.expense.toLocaleString('en-IN')}
                    </td>
                    <td
                      className={`py-3 px-3 text-right tabular-nums font-bold ${
                        row.netProfit >= 0 ? 'text-[#123D2A]' : 'text-[#B42318]'
                      }`}
                    >
                      {row.netProfit >= 0 ? '+' : '-'}₹{Math.abs(row.netProfit).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#516051]">
                      {row.costPerAcre !== null ? `₹${row.costPerAcre.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 pl-3 text-right tabular-nums text-[#516051]">
                      {row.breakEvenPricePerQtl !== null
                        ? `₹${row.breakEvenPricePerQtl.toLocaleString('en-IN')}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <SearchToolbar value={search} onChange={setSearch} placeholder="Search transactions by crop, category, or note...">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | LedgerEntryType)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Types</option>
          <option value="income">Income Only</option>
          <option value="expense">Expenses Only</option>
        </select>
        <select
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          {uniqueCrops.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Crops' : c}
            </option>
          ))}
        </select>
      </SearchToolbar>

      {/* Transactions List */}
      {filteredEntries.length === 0 ? (
        <EmptyState
          icon={<Wallet className="w-6 h-6" />}
          title="No matching transactions"
          description="Try adjusting your filters or record a new seed, fertilizer, labor, or harvest sale entry."
        />
      ) : (
        <div className="agro-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F7F8EF] border-b border-[#E5EAE2] text-[11px] uppercase tracking-wider text-[#778477]">
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Crop & Category</th>
                  <th className="py-3 px-4 font-semibold">Description</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE2]">
                {filteredEntries.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F8EF]/60">
                    <td className="py-3.5 px-4 tabular-nums text-[#516051] whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#202820]">{item.crop}</div>
                      <div className="text-xs text-[#778477]">{item.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#202820]">
                      <div>{item.description}</div>
                      {item.quantity && (
                        <span className="text-xs text-[#778477]">Qty: {item.quantity}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <StatusBadge variant={item.type === 'income' ? 'success' : 'warning'}>
                        <span className="tabular-nums">
                          {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                        </span>
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label="Edit transaction"
                          className="p-1.5 rounded-lg text-[#516051] hover:bg-[#E6F0DF] hover:text-[#123D2A] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLedgerEntry(item.id)}
                          aria-label="Delete transaction"
                          className="p-1.5 rounded-lg text-[#778477] hover:bg-[#FDECEC] hover:text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
