/**
 * AgroDost 2.0 — APMC Mandi Commodity Prices & Net Realization Calculator
 * Transparently checks /api/mandi-prices for official data.gov.in live Agmarknet records
 * and falls back honestly to AgroDost's Regional Reference Dataset without pretending it is live.
 */

import React, { useMemo, useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ArrowUpDown,
  Calculator,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { MANDI_PRICES_DATA } from '../../data/agriData';
import { MandiPriceRecord } from '../../types';
import { calculateNetMandiSellingValue } from '../../utils/farmIntelligence';
import { ChartCard, PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const MandiPricesView: React.FC = () => {
  const { addToast } = useApp();

  const [records, setRecords] = useState<MandiPriceRecord[]>(MANDI_PRICES_DATA);
  const [isLiveSource, setIsLiveSource] = useState(false);
  const [sourceLabel, setSourceLabel] = useState('Regional Reference Dataset');
  const [sourceNotice, setSourceNotice] = useState<string>(
    'Showing verified regional reference mandi prices. Configure DATA_GOV_IN_API_KEY on the server to enable live Agmarknet feed.'
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [sortField, setSortField] = useState<'modalPrice' | 'changePct' | 'commodity'>('modalPrice');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Net Selling Value Calculator state
  const [calcRate, setCalcRate] = useState('2450');
  const [calcQtyQtl, setCalcQtyQtl] = useState('25');
  const [calcTransport, setCalcTransport] = useState('3200');
  const [calcOther, setCalcOther] = useState('800');

  const fetchMandiFeed = async (notify = false) => {
    setIsRefreshing(true);
    try {
      const resp = await fetch('/api/mandi-prices');
      const data = await resp.json();
      if (data.live && Array.isArray(data.records) && data.records.length > 0) {
        setRecords(data.records);
        setIsLiveSource(true);
        setSourceLabel(data.source || 'Live Agmarknet (data.gov.in)');
        setSourceNotice(`Live Agmarknet market rates fetched at ${new Date(data.fetchedAt).toLocaleTimeString()}.`);
        if (notify) addToast('Live Mandi Prices Updated', 'Loaded fresh Agmarknet rates.', 'success');
      } else {
        setRecords(MANDI_PRICES_DATA);
        setIsLiveSource(false);
        setSourceLabel('Regional Reference Dataset');
        setSourceNotice(
          data.message ||
            'Showing AgroDost regional reference dataset (configure DATA_GOV_IN_API_KEY for live Agmarknet updates).'
        );
        if (notify) addToast('Reference Dataset Active', 'Live Agmarknet API key is not configured; using reference rates.', 'info');
      }
    } catch {
      setRecords(MANDI_PRICES_DATA);
      setIsLiveSource(false);
      setSourceLabel('Offline Reference Dataset');
      setSourceNotice('Offline or server unreachable — showing cached regional reference mandi prices.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMandiFeed(false);
  }, []);

  const states = useMemo(() => Array.from(new Set(records.map((m) => m.state).filter(Boolean))), [records]);

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((m) => {
        const matchesSearch =
          !q ||
          m.commodity.toLowerCase().includes(q) ||
          m.localName.toLowerCase().includes(q) ||
          m.marketName.toLowerCase().includes(q) ||
          m.district.toLowerCase().includes(q);
        const matchesState = selectedState === 'all' || m.state === selectedState;
        return matchesSearch && matchesState;
      })
      .sort((a, b) => {
        const factor = sortOrder === 'asc' ? 1 : -1;
        if (sortField === 'modalPrice') return (a.modalPrice - b.modalPrice) * factor;
        if (sortField === 'changePct') return (a.changePct - b.changePct) * factor;
        return a.commodity.localeCompare(b.commodity) * factor;
      });
  }, [records, searchQuery, selectedState, sortField, sortOrder]);

  const chartData = useMemo(
    () =>
      filteredData.slice(0, 7).map((item) => ({
        name: item.commodity.slice(0, 12),
        modalPrice: item.modalPrice,
        minPrice: item.minPrice,
      })),
    [filteredData]
  );

  const netCalc = useMemo(
    () =>
      calculateNetMandiSellingValue(
        Number(calcRate) || 0,
        Number(calcQtyQtl) || 0,
        Number(calcTransport) || 0,
        Number(calcOther) || 0
      ),
    [calcRate, calcQtyQtl, calcTransport, calcOther]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        category="Markets & Finance"
        title="APMC Mandi Commodity Prices"
        subtitle="Compare regional commodity modal rates and calculate your net selling value after transport and mandi costs."
        icon={<TrendingUp className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge variant={isLiveSource ? 'success' : 'warning'}>{sourceLabel}</StatusBadge>
            <button
              type="button"
              onClick={() => fetchMandiFeed(true)}
              disabled={isRefreshing}
              className="agro-btn-secondary text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Check Feed</span>
            </button>
          </div>
        }
      />

      {/* Transparent Data Source Notice */}
      <div className="rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] px-4 py-3 flex items-start gap-2.5 text-xs text-[#516051]">
        <Info className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
        <span>{sourceNotice}</span>
      </div>

      {/* Analytics Chart + Net Selling Value Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <ChartCard
            title="Modal Price Comparison (₹ / Quintal)"
            subtitle="Top commodities from current filtered mandi list."
          >
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#516051' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#778477' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')} / Qtl`, 'Modal Rate']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E5EAE2', fontSize: '12px' }}
                  />
                  <Bar dataKey="modalPrice" fill="#176B45" radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <section className="lg:col-span-5 agro-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#FFF1E2] text-[#B55400] flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#202820]">Net Mandi Selling Calculator</h2>
              <p className="text-[11px] text-[#778477]">Click any rate below or enter your own</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#516051] mb-1">Rate (₹/Qtl)</label>
              <input
                type="number"
                value={calcRate}
                onChange={(e) => setCalcRate(e.target.value)}
                className="agro-input py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#516051] mb-1">Quantity (Qtl)</label>
              <input
                type="number"
                value={calcQtyQtl}
                onChange={(e) => setCalcQtyQtl(e.target.value)}
                className="agro-input py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#516051] mb-1">Transport (₹)</label>
              <input
                type="number"
                value={calcTransport}
                onChange={(e) => setCalcTransport(e.target.value)}
                className="agro-input py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#516051] mb-1">Loading / Mandi Fee (₹)</label>
              <input
                type="number"
                value={calcOther}
                onChange={(e) => setCalcOther(e.target.value)}
                className="agro-input py-2 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#123D2A] text-white p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#DCECE2]">Estimated Net Realization</p>
              <p className="text-xl font-extrabold text-[#B5D957] tabular-nums">
                ₹{netCalc.netRealization.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="text-[#DCECE2] tabular-nums">
                Gross: ₹{netCalc.grossRevenue.toLocaleString('en-IN')}
              </p>
              <p className="font-bold text-white tabular-nums mt-0.5">
                Net ₹{netCalc.effectiveRatePerQtl.toLocaleString('en-IN')} / Qtl
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Filters Toolbar */}
      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search commodity, variety, mandi, or district..."
      >
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All States ({states.length})</option>
          {states.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={sortField}
          onChange={(e) => setSortField(e.target.value as any)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="modalPrice">Sort: Modal Rate</option>
          <option value="changePct">Sort: Change %</option>
          <option value="commodity">Sort: Commodity</option>
        </select>

        <button
          type="button"
          onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
          aria-label="Toggle sort order"
          className="p-2 rounded-xl border border-[#E5EAE2] bg-white hover:bg-[#F7F8EF] text-[#202820] cursor-pointer"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>

        <div className="inline-flex p-0.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2]">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'table' ? 'bg-[#123D2A] text-[#B5D957]' : 'text-[#516051]'
            }`}
          >
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              viewMode === 'grid' ? 'bg-[#123D2A] text-[#B5D957]' : 'text-[#516051]'
            }`}
          >
            Cards
          </button>
        </div>
      </SearchToolbar>

      {/* Rates Table / Grid */}
      {viewMode === 'table' ? (
        <div className="agro-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F7F8EF] border-b border-[#E5EAE2] text-[11px] uppercase tracking-wider text-[#778477]">
                  <th className="py-3 px-4 font-semibold">Commodity</th>
                  <th className="py-3 px-4 font-semibold">Market / District</th>
                  <th className="py-3 px-4 font-semibold">State</th>
                  <th className="py-3 px-4 font-semibold text-right">Min – Max</th>
                  <th className="py-3 px-4 font-semibold text-right">Modal Rate</th>
                  <th className="py-3 px-4 font-semibold text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE2]">
                {filteredData.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setCalcRate(String(m.modalPrice))}
                    title="Click to load this rate into the Net Selling Calculator"
                    className="hover:bg-[#E6F0DF]/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#202820]">{m.commodity}</div>
                      <div className="text-xs text-[#778477]">{m.localName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#202820]">{m.marketName}</div>
                      <div className="text-xs text-[#778477]">{m.district}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#516051]">{m.state}</td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#516051]">
                      ₹{m.minPrice.toLocaleString('en-IN')} – ₹{m.maxPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-extrabold text-[#123D2A]">
                      ₹{m.modalPrice.toLocaleString('en-IN')}
                      <span className="text-[10px] font-normal text-[#778477]"> /Qtl</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <StatusBadge variant={m.changePct > 0 ? 'success' : m.changePct < 0 ? 'danger' : 'neutral'}>
                        {m.changePct > 0 ? <TrendingUp className="w-3 h-3" /> : m.changePct < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                        <span className="tabular-nums">
                          {m.changePct > 0 ? '+' : ''}
                          {m.changePct}%
                        </span>
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredData.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCalcRate(String(m.modalPrice))}
              className="agro-card-interactive p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#202820]">{m.commodity}</h3>
                  <p className="text-xs text-[#778477]">{m.localName}</p>
                </div>
                <StatusBadge variant={m.changePct >= 0 ? 'success' : 'danger'}>
                  {m.changePct >= 0 ? '+' : ''}
                  {m.changePct}%
                </StatusBadge>
              </div>
              <p className="text-xs text-[#516051]">
                {m.marketName} · {m.district}, {m.state}
              </p>
              <div className="pt-3 border-t border-[#E5EAE2] flex items-end justify-between">
                <span className="text-[11px] text-[#778477] tabular-nums">
                  ₹{m.minPrice.toLocaleString('en-IN')} – ₹{m.maxPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-lg font-extrabold text-[#123D2A] tabular-nums">
                  ₹{m.modalPrice.toLocaleString('en-IN')}
                  <span className="text-xs font-normal text-[#778477]"> /Qtl</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
