/**
 * AgroDost 2.0 — Government Agricultural Schemes & Subsidies Portal
 * Clean directory of central & state farmer welfare schemes with eligibility checker
 * and direct official government portal links.
 */

import React, { useState } from 'react';
import { GOVT_SCHEMES_DATA } from '../../data/agriData';
import { Landmark, CheckCircle2, ExternalLink, Sparkles, X, Info } from 'lucide-react';
import { PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const GovtSchemesView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showEligibilityModal, setShowEligibilityModal] = useState(false);
  const [hasLand, setHasLand] = useState(true);
  const [hasAadhaar, setHasAadhaar] = useState(true);
  const [isTaxPayee, setIsTaxPayee] = useState(false);

  const categories = Array.from(new Set(GOVT_SCHEMES_DATA.map((s) => s.category)));

  const filteredSchemes = GOVT_SCHEMES_DATA.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.shortName.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q);
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        category="Central & State Farmer Welfare"
        title="Government Agricultural Schemes & Subsidies"
        subtitle="Explore verified farmer welfare benefits, eligibility checklists, required documents, and official government portals."
        icon={<Landmark className="w-5 h-5" />}
        actions={
          <button
            type="button"
            onClick={() => setShowEligibilityModal(true)}
            className="agro-btn-primary text-xs"
          >
            <Sparkles className="w-4 h-4 text-[#B5D957]" />
            <span>Check Eligibility</span>
          </button>
        }
      />

      <div className="rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] px-4 py-3 text-xs text-[#516051] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
        <span>
          Scheme guidelines and seasonal enrollment cut-offs are updated periodically by central and state agriculture departments. Always verify active dates on the official portal linked on each card.
        </span>
      </div>

      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search schemes (PM-Kisan, PMFBY, KCC, Solar Pump, Drip)..."
      >
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Categories ({categories.length})</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </SearchToolbar>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredSchemes.map((scheme) => (
          <div key={scheme.id} className="agro-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5EAE2]">
                <div>
                  <p className="text-[11px] font-semibold text-[#176B45] uppercase tracking-wider">
                    {scheme.category}
                  </p>
                  <h3 className="text-base font-bold text-[#202820] mt-0.5">{scheme.name}</h3>
                </div>
                <StatusBadge variant="neutral">{scheme.sponsoringBody}</StatusBadge>
              </div>

              <div className="p-3.5 rounded-xl bg-[#E6F0DF]/65 border border-[#C7D8C2] text-xs text-[#123D2A] leading-relaxed">
                <strong>Benefit:</strong> {scheme.subsidyBenefit}
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#778477] mb-1.5">
                  Key Eligibility
                </p>
                <ul className="space-y-1.5 text-xs text-[#202820]">
                  {scheme.eligibility.map((el, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                      <span>{el}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-[#516051]">
                <span className="font-semibold text-[#202820]">Required Documents: </span>
                <span>{scheme.documentsRequired.join(' · ')}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5EAE2] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#778477] truncate">{scheme.applicationPortal}</span>
              <a
                href={`https://${scheme.applicationPortal}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#176B45] hover:underline shrink-0"
              >
                <span>Official Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Eligibility Modal */}
      {showEligibilityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2419]/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5EAE2] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAE2]">
              <h3 className="text-base font-bold text-[#202820]">Quick Eligibility Screening</h3>
              <button
                type="button"
                onClick={() => setShowEligibilityModal(false)}
                className="p-1 text-[#778477] hover:text-[#202820] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#202820]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasLand}
                  onChange={(e) => setHasLand(e.target.checked)}
                  className="mt-0.5 accent-[#176B45]"
                />
                <span>Do you or your family hold cultivable agricultural land?</span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasAadhaar}
                  onChange={(e) => setHasAadhaar(e.target.checked)}
                  className="mt-0.5 accent-[#176B45]"
                />
                <span>Is your bank account seeded with Aadhaar for Direct Benefit Transfer (DBT)?</span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTaxPayee}
                  onChange={(e) => setIsTaxPayee(e.target.checked)}
                  className="mt-0.5 accent-[#176B45]"
                />
                <span>Are you or your spouse an Income Tax Payee?</span>
              </label>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] text-xs leading-relaxed">
              <p className="font-bold text-[#202820] mb-1">Preliminary Guidance:</p>
              {hasLand && hasAadhaar && !isTaxPayee ? (
                <p className="text-[#176B45] font-medium">
                  Likely eligible for PM-KISAN (₹6,000/yr), PMFBY Crop Insurance, PMKSY Micro-Irrigation Subsidy, and Soil Health Card benefits.
                </p>
              ) : hasLand && hasAadhaar && isTaxPayee ? (
                <p className="text-[#8F5900] font-medium">
                  Eligible for PMFBY Crop Insurance, KCC, and PMKSY subsidies. Income tax payees are excluded from PM-KISAN direct income transfers.
                </p>
              ) : (
                <p className="text-[#B42318] font-medium">
                  Update land revenue records (7/12 / RoR) and complete Aadhaar-NPCI bank seeding to unlock central DBT schemes.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowEligibilityModal(false)}
              className="agro-btn-primary w-full text-xs"
            >
              Close & Browse Schemes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
