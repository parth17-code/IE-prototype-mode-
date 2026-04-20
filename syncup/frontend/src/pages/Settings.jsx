import React, { useState } from 'react';
import { Save, Loader2, User, Zap } from 'lucide-react';
import { userAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ENERGY_OPTIONS = [
  { value: 'morning',   emoji: '☀️', label: 'Morning',   desc: 'Peak focus 6am–12pm',  color: 'from-amber-50  to-orange-50',  border: 'border-amber-300',  text: 'text-amber-700' },
  { value: 'afternoon', emoji: '🌤', label: 'Afternoon', desc: 'Peak focus 12pm–6pm',  color: 'from-sky-50    to-blue-50',    border: 'border-sky-300',    text: 'text-sky-700' },
  { value: 'night',     emoji: '🌙', label: 'Night Owl', desc: 'Peak focus after 6pm', color: 'from-violet-50 to-purple-50', border: 'border-violet-300', text: 'text-violet-700' },
];

export default function Settings() {
  const { user, updateUser } = useAuth();

  const [name,     setName]     = useState(user?.name || '');
  const [energy,   setEnergy]   = useState(user?.energyPreference || 'morning');
  const [loading,  setLoading]  = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await userAPI.updateProfile({ name, energyPreference: energy });
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="mb-8 animate-fade-up">
        <h1 className="font-display font-bold text-3xl text-gray-900">Settings</h1>
        <p className="text-sm text-gray-400 font-body mt-0.5">Manage your profile and study preferences</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile card */}
        <div className="card animate-fade-up stagger-1">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-ink-500" />
            <h2 className="font-display font-semibold text-gray-800">Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                className="input bg-gray-50 cursor-not-allowed"
                value={user?.email || ''}
                disabled
              />
              <p className="text-xs text-gray-400 font-body mt-1">Email cannot be changed</p>
            </div>
          </div>
        </div>

        {/* Energy preference card */}
        <div className="card animate-fade-up stagger-2">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={16} className="text-ink-500 fill-ink-400" />
            <h2 className="font-display font-semibold text-gray-800">Energy Preference</h2>
          </div>
          <p className="text-xs text-gray-400 font-body mb-4">
            This controls which time slot gets your hardest tasks. Changing it re-assigns all future scheduling.
          </p>

          <div className="grid grid-cols-3 gap-3">
            {ENERGY_OPTIONS.map(({ value, emoji, label, desc, color, border, text }) => (
              <button
                key={value}
                type="button"
                onClick={() => setEnergy(value)}
                className={`
                  flex flex-col items-center gap-2 p-4 rounded-2xl border-2 text-center
                  bg-gradient-to-b ${color} transition-all duration-150
                  ${energy === value
                    ? `${border} scale-[1.03] shadow-sm`
                    : 'border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300'}
                `}
              >
                <span className="text-3xl">{emoji}</span>
                <div>
                  <p className={`text-sm font-display font-semibold ${energy === value ? text : 'text-gray-600'}`}>{label}</p>
                  <p className="text-xs text-gray-400 font-body mt-0.5">{desc}</p>
                </div>
                {energy === value && (
                  <span className={`text-xs font-medium ${text} bg-white/70 px-2 py-0.5 rounded-full`}>Active</span>
                )}
              </button>
            ))}
          </div>

          {/* Logic explanation */}
          <div className="mt-4 p-3 bg-ink-50 rounded-xl border border-ink-100">
            <p className="text-xs font-body text-ink-700 font-medium mb-1">⚡ Scheduling logic:</p>
            <p className="text-xs font-body text-ink-600">
              <strong>High</strong> difficulty → {ENERGY_OPTIONS.find(e => e.value === energy)?.label} (your peak) ·{' '}
              <strong>Medium</strong> → next slot ·{' '}
              <strong>Low</strong> → remaining slot
            </p>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base animate-fade-up stagger-3">
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          Save Changes
        </button>
      </form>
    </div>
  );
}
