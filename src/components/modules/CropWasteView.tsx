
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../supabase';
import { CropWasteListing } from '../../types';

const CropWasteView: React.FC = () => {
  const { currentUser, isAuthLoading } = useApp();

  const [listings, setListings] = useState<CropWasteListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    waste_type: '',
    quantity: '',
    unit: 'kg',
    price: '0',
    location: '',
    details: '',
  });

  const isGuest = !currentUser || currentUser.isGuest;

  // Load available crop waste listings
  const loadListings = async () => {
    if (!currentUser || currentUser.isGuest) {
      setListings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('crop_waste_listings')
      .select('*')
      .eq('status', 'available')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setListings([]);
    } else {
      setListings((data || []) as CropWasteListing[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (isAuthLoading) return;
    void loadListings();
  }, [currentUser?.id, currentUser?.isGuest, isAuthLoading]);

  // Submit a new crop waste listing
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentUser || currentUser.isGuest) {
      setError('Please sign in with a registered account.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    const { error: insertError } = await supabase
      .from('crop_waste_listings')
      .insert({
        farmer_id: currentUser.id,
        waste_type: form.waste_type,
        quantity: Number(form.quantity),
        unit: form.unit,
        price: Number(form.price),
        location: form.location,
        details: form.details || null,
        status: 'available',
      });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setSuccess('Your crop waste listing has been published successfully!');

    setForm({
      waste_type: '',
      quantity: '',
      unit: 'kg',
      price: '0',
      location: '',
      details: '',
    });

    setShowForm(false);
    await loadListings();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Crop Waste Exchange
        </h1>
        <p className="mt-1 text-gray-600">
          Turn agricultural waste into a useful resource. Sell, reuse or share
          crop residues with other farmers and buyers.
        </p>
      </div>

      {isAuthLoading ? (
        <p>Checking your account...</p>
      ) : isGuest ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          Please sign in with a registered account to use this feature.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Heading and add listing button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Available Crop Waste
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              {showForm ? 'Cancel' : '+ Add Crop Waste'}
            </button>
          </div>

          {/* Success message */}
          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-green-700">
              {success}
            </p>
          )}

          {/* Error message */}
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}

          {/* New listing form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-gray-900">
                Add a Crop Waste Listing
              </h3>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Type of crop waste
                </label>
                <select
                  required
                  value={form.waste_type}
                  onChange={(e) =>
                    setForm({ ...form, waste_type: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="">Select crop waste</option>
                  <option value="Rice Straw">Rice Straw</option>
                  <option value="Wheat Straw">Wheat Straw</option>
                  <option value="Sugarcane Bagasse">Sugarcane Bagasse</option>
                  <option value="Corn Stalks">Corn Stalks</option>
                  <option value="Groundnut Shells">Groundnut Shells</option>
                  <option value="Vegetable Waste">Vegetable Waste</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    placeholder="e.g. 500"
                    className="w-full rounded-lg border border-gray-300 p-3"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={(e) =>
                      setForm({ ...form, unit: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3"
                  >
                    <option value="kg">Kilograms (kg)</option>
                    <option value="quintal">Quintal</option>
                    <option value="tonne">Tonnes</option>
                    <option value="bags">Bags</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Price (₹) — Enter 0 for free collection
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Location
                </label>
                <input
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="Village, district"
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Additional details (optional)
                </label>
                <textarea
                  rows={3}
                  value={form.details}
                  onChange={(e) =>
                    setForm({ ...form, details: e.target.value })
                  }
                  placeholder="Describe the crop waste, quality or collection details"
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Publishing...' : 'Publish Listing'}
              </button>
            </form>
          )}

          {/* Loading indicator */}
          {loading && <p>Loading available listings...</p>}

          {/* Empty state */}
          {!loading && !error && listings.length === 0 && (
            <div className="rounded-xl border border-gray-200 p-6 text-center">
              <h2 className="font-semibold text-gray-800">
                No crop waste listings available yet
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                Be the first farmer to publish a listing!
              </p>
            </div>
          )}

          {/* Listing cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-gray-900">
                  {listing.waste_type}
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Quantity: {listing.quantity} {listing.unit}
                </p>

                <p className="text-sm text-gray-600">
                  Location: {listing.location}
                </p>

                <p className="mt-2 font-semibold text-green-700">
                  {listing.price === 0
                    ? 'Free collection'
                    : `₹${listing.price}`}
                </p>

                {listing.details && (
                  <p className="mt-3 text-sm text-gray-700">
                    {listing.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CropWasteView;
