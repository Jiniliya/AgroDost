/**
 * AgroDost 2.0 — Cold Storage & Agri-Warehouse Network
 * Preserves active & pending space inquiries, capacity tracking, and booking inquiry modal.
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { COLD_STORAGE_DATA } from '../../data/agriData';
import { ColdStorageFacility } from '../../types';
import {
  Warehouse,
  Thermometer,
  ShieldCheck,
  Clock,
  Trash2,
  X,
} from 'lucide-react';
import { EmptyState, PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const ColdStorageView: React.FC = () => {
  const { coldStorageBookings, addColdStorageBooking, cancelColdStorageBooking, currentUser, t } =
    useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedFacilityForInquiry, setSelectedFacilityForInquiry] =
    useState<ColdStorageFacility | null>(null);

  const [commodity, setCommodity] = useState('Potato');
  const [quantityMT, setQuantityMT] = useState<number>(10);
  const [durationMonths, setDurationMonths] = useState<number>(3);
  const [phone, setPhone] = useState('+91 98221 44551');

  const types = Array.from(new Set(COLD_STORAGE_DATA.map((c) => c.storageType)));

  const filteredFacilities = COLD_STORAGE_DATA.filter((cs) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      cs.facilityName.toLowerCase().includes(q) ||
      cs.district.toLowerCase().includes(q) ||
      cs.state.toLowerCase().includes(q);
    const matchesType = selectedType === 'all' || cs.storageType === selectedType;
    return matchesSearch && matchesType;
  });

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacilityForInquiry) return;
    const estimatedCost =
      selectedFacilityForInquiry.ratePerMonthPerBagOrQuintal * quantityMT * 10 * durationMonths;

    addColdStorageBooking({
      facilityId: selectedFacilityForInquiry.id,
      facilityName: selectedFacilityForInquiry.facilityName,
      district: `${selectedFacilityForInquiry.district}, ${selectedFacilityForInquiry.state}`,
      commodity,
      quantityMT,
      durationMonths,
      estimatedCost,
      userName: currentUser?.name || 'Farmer',
      phone,
    });
    setSelectedFacilityForInquiry(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Post-Harvest Cold Chain"
        title={t.coldStorage || 'Cold Storage & Warehouse Network'}
        subtitle="Compare regional temperature-controlled warehouses, check available metric tonnage, and manage storage space inquiries."
        icon={<Warehouse className="w-5 h-5" />}
        actions={
          <StatusBadge variant="info">
            <Clock className="w-3.5 h-3.5" />
            <span className="tabular-nums">{coldStorageBookings.length} Pending Inquiries</span>
          </StatusBadge>
        }
      />

      {/* Pending Inquiries Table */}
      <section className="agro-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5EAE2] bg-[#F7F8EF]/75 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#176B45]" />
            <h2 className="text-sm font-bold text-[#202820]">
              {t.pendingInquiries || 'Pending Storage Inquiries'} ({coldStorageBookings.length})
            </h2>
          </div>
          <span className="text-xs text-[#778477]">Saved locally for follow-up with facility managers</span>
        </div>

        {coldStorageBookings.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#778477]">
            No active inquiries. Select a cold storage facility below to submit a space inquiry.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F8EF]/50 border-b border-[#E5EAE2] text-[#778477]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Facility</th>
                  <th className="py-3 px-4 font-semibold">Commodity & Qty</th>
                  <th className="py-3 px-4 font-semibold">Duration</th>
                  <th className="py-3 px-4 font-semibold text-right">Est. Fee</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-center font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE2]">
                {coldStorageBookings.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#F7F8EF]/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#202820]">{inq.facilityName}</div>
                      <div className="text-[11px] text-[#778477]">{inq.district}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#202820]">{inq.commodity}</div>
                      <div className="text-[11px] font-bold text-[#176B45] tabular-nums">
                        {inq.quantityMT} MT
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#516051] tabular-nums">{inq.durationMonths} Months</td>
                    <td className="py-3 px-4 text-right font-bold text-[#202820] tabular-nums">
                      ₹{inq.estimatedCost.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge variant="warning">{inq.status}</StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => cancelColdStorageBooking(inq.id)}
                        aria-label="Cancel inquiry"
                        className="p-1.5 text-[#778477] hover:text-[#B42318] hover:bg-[#FDECEC] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Search & Filter */}
      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search facility name, district, or state..."
      >
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="agro-input py-2 text-xs w-auto"
        >
          <option value="all">All Storage Types ({types.length})</option>
          {types.map((tp) => (
            <option key={tp} value={tp}>
              {tp}
            </option>
          ))}
        </select>
      </SearchToolbar>

      {/* Facilities Grid */}
      {filteredFacilities.length === 0 ? (
        <EmptyState
          icon={<Warehouse className="w-6 h-6" />}
          title="No matching cold storage facilities"
          description="Try clearing your search or selecting another storage type."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredFacilities.map((facility) => {
            const occupancyPct = Math.round(
              ((facility.totalCapacityMT - facility.availableCapacityMT) / facility.totalCapacityMT) * 100
            );
            return (
              <div key={facility.id} className="agro-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5EAE2]">
                    <div>
                      <p className="text-[11px] font-semibold text-[#176B45] uppercase tracking-wider">
                        {facility.storageType}
                      </p>
                      <h3 className="text-base font-bold text-[#202820] mt-0.5">{facility.facilityName}</h3>
                      <p className="text-xs text-[#778477]">
                        {facility.district}, {facility.state}
                      </p>
                    </div>
                    {facility.fssaiApmcLicensed && (
                      <StatusBadge variant="success">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Licensed</span>
                      </StatusBadge>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#516051]">Available Capacity</span>
                      <span className="font-bold text-[#202820] tabular-nums">
                        {facility.availableCapacityMT.toLocaleString('en-IN')} MT ({occupancyPct}% used)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#E5EAE2] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          occupancyPct > 80 ? 'bg-[#F28C38]' : 'bg-[#176B45]'
                        }`}
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] space-y-1.5 text-xs text-[#516051]">
                    <div className="flex items-center gap-1.5">
                      <Thermometer className="w-3.5 h-3.5 text-[#0E5E7C]" />
                      <span>
                        Temp Range: <strong className="text-[#202820]">{facility.tempRangeCelsius}</strong>
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Manager:</span>
                      <span className="font-semibold text-[#202820]">{facility.contactPerson}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Phone:</span>
                      <span className="font-semibold text-[#202820] tabular-nums">{facility.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5EAE2] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-base font-extrabold text-[#123D2A] tabular-nums">
                      ₹{facility.ratePerMonthPerBagOrQuintal}
                      <span className="text-xs font-normal text-[#778477]"> / bag / month</span>
                    </p>
                    <p className="text-[11px] text-[#778477] tabular-nums">
                      Total: {facility.totalCapacityMT.toLocaleString('en-IN')} MT
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFacilityForInquiry(facility)}
                    className="agro-btn-primary text-xs"
                  >
                    Book Space Inquiry
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inquiry Modal */}
      {selectedFacilityForInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2419]/60 backdrop-blur-xs">
          <form
            onSubmit={handleInquirySubmit}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5EAE2] p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAE2]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45]">
                  Storage Space Inquiry
                </p>
                <h3 className="text-base font-bold text-[#202820]">
                  {selectedFacilityForInquiry.facilityName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFacilityForInquiry(null)}
                className="p-1 text-[#778477] hover:text-[#202820] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Commodity</label>
                <input
                  type="text"
                  value={commodity}
                  onChange={(e) => setCommodity(e.target.value)}
                  className="agro-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Quantity (MT)</label>
                <input
                  type="number"
                  min="1"
                  max={selectedFacilityForInquiry.availableCapacityMT}
                  value={quantityMT}
                  onChange={(e) => setQuantityMT(parseFloat(e.target.value) || 1)}
                  className="agro-input tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Duration (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(parseInt(e.target.value) || 1)}
                  className="agro-input tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#516051] mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="agro-input"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] flex items-center justify-between text-xs">
              <span className="text-[#516051]">Estimated Space Fee:</span>
              <span className="text-lg font-extrabold text-[#123D2A] tabular-nums">
                ₹
                {(
                  selectedFacilityForInquiry.ratePerMonthPerBagOrQuintal *
                  quantityMT *
                  10 *
                  durationMonths
                ).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedFacilityForInquiry(null)}
                className="agro-btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="agro-btn-primary text-xs">
                Submit Inquiry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
