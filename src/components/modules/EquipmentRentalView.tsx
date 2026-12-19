/**
 * AgroDost 2.0 — Farm Equipment & Tractor Community Rental Hub
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EQUIPMENT_DATA } from '../../data/agriData';
import { EquipmentItem } from '../../types';
import { Tractor, Star, X } from 'lucide-react';
import { PageHeader, SearchToolbar, StatusBadge } from '../ui/AgroUI';

export const EquipmentRentalView: React.FC = () => {
  const { equipmentBookings, addEquipmentBooking, currentUser } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItemForBooking, setSelectedItemForBooking] = useState<EquipmentItem | null>(null);

  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [durationHours, setDurationHours] = useState<number>(4);
  const [farmerPhone, setFarmerPhone] = useState('+91 98221 00000');

  const categories = Array.from(new Set(EQUIPMENT_DATA.map((e) => e.category)));

  const filteredEquipment = EQUIPMENT_DATA.filter((eq) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      eq.name.toLowerCase().includes(q) ||
      eq.ownerName.toLowerCase().includes(q) ||
      eq.villageDistrict.toLowerCase().includes(q);
    const matchesCategory = selectedCategory === 'all' || eq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForBooking) return;
    addEquipmentBooking({
      equipmentId: selectedItemForBooking.id,
      equipmentName: selectedItemForBooking.name,
      bookingDate,
      durationHours,
      totalCost: selectedItemForBooking.hourlyRate * durationHours,
      userName: currentUser?.name || 'Registered Farmer',
      phone: farmerPhone,
    });
    setSelectedItemForBooking(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Peer-to-Peer Mechanization"
        title="Farm Equipment & Tractor Rental Hub"
        subtitle="Compare hourly and daily rental rates for tractors, rotavators, harvesters, and sprayers in nearby districts."
        icon={<Tractor className="w-5 h-5" />}
        actions={
          <StatusBadge variant="success">
            <span className="tabular-nums">{equipmentBookings.length} Confirmed Bookings</span>
          </StatusBadge>
        }
      />

      <SearchToolbar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search tractor, rotavator, harvester, owner, or village..."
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEquipment.map((eq) => (
          <div key={eq.id} className="agro-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5EAE2]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45]">
                    {eq.category}
                  </p>
                  <h3 className="text-base font-bold text-[#202820] mt-0.5">{eq.name}</h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B37200] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {eq.rating}
                </span>
              </div>

              <p className="text-xs text-[#516051] leading-relaxed">{eq.specifications}</p>

              <div className="p-3.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] space-y-1.5 text-xs text-[#516051]">
                <div className="flex justify-between">
                  <span>Owner:</span>
                  <span className="font-semibold text-[#202820]">{eq.ownerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Location:</span>
                  <span className="text-[#202820]">{eq.villageDistrict}</span>
                </div>
                <div className="flex justify-between">
                  <span>Contact:</span>
                  <span className="tabular-nums font-semibold text-[#202820]">{eq.contactPhone}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5EAE2] flex items-center justify-between gap-2">
              <div>
                <p className="text-base font-extrabold text-[#123D2A] tabular-nums">
                  ₹{eq.hourlyRate}
                  <span className="text-xs font-normal text-[#778477]"> / hr</span>
                </p>
                <p className="text-[11px] text-[#778477] tabular-nums">or ₹{eq.dailyRate} / day</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemForBooking(eq)}
                className="agro-btn-primary text-xs"
              >
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {equipmentBookings.length > 0 && (
        <section className="agro-card p-5">
          <h2 className="text-sm font-bold text-[#202820] mb-3">
            Your Confirmed Machinery Bookings ({equipmentBookings.length})
          </h2>
          <div className="divide-y divide-[#E5EAE2]">
            {equipmentBookings.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#202820]">{b.equipmentName}</span>
                  <span className="text-[#778477] ml-2">({b.durationHours} Hours)</span>
                  <p className="text-[11px] text-[#778477]">Scheduled for {b.bookingDate}</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-[#123D2A] text-sm tabular-nums block">
                    ₹{b.totalCost.toLocaleString('en-IN')}
                  </span>
                  <StatusBadge variant="success">{b.status}</StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedItemForBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2419]/60 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5EAE2] p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAE2]">
              <div>
                <p className="text-[11px] uppercase font-semibold tracking-wider text-[#176B45]">
                  Confirm Rental Booking
                </p>
                <h3 className="text-base font-bold text-[#202820]">{selectedItemForBooking.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemForBooking(null)}
                className="p-1 text-[#778477] hover:text-[#202820] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Operation Date</label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="agro-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">
                Duration: <strong className="tabular-nums text-[#123D2A]">{durationHours} Hours</strong>
              </label>
              <input
                type="range"
                min="1"
                max="12"
                value={durationHours}
                onChange={(e) => setDurationHours(parseInt(e.target.value, 10))}
                className="w-full accent-[#176B45]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#516051] mb-1">Farmer Contact Phone</label>
              <input
                type="text"
                value={farmerPhone}
                onChange={(e) => setFarmerPhone(e.target.value)}
                className="agro-input"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F8EF] border border-[#E5EAE2] flex items-center justify-between text-xs">
              <span className="text-[#516051]">Estimated Total Rental:</span>
              <span className="text-lg font-extrabold text-[#123D2A] tabular-nums">
                ₹{(selectedItemForBooking.hourlyRate * durationHours).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedItemForBooking(null)}
                className="agro-btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="agro-btn-primary text-xs">
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
