"use client";

import React, { useState } from "react";
import { addTrustedContact } from "../actions";
import type { TrustedContact, RelationshipType } from "../types";
import { X, UserPlus, AlertCircle } from "lucide-react";

interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContactAdded: (contact: TrustedContact) => void;
  currentCount: number;
}

export function AddContactModal({
  isOpen,
  onClose,
  onContactAdded,
  currentCount,
}: AddContactModalProps) {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState<RelationshipType>("Parent");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notifyBySms, setNotifyBySms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const result = await addTrustedContact({
      name,
      relationship,
      phone,
      email: email || undefined,
      notifyBySms,
      notifyByEmail: Boolean(email),
    });

    setIsSubmitting(false);

    if (result.success && result.data) {
      onContactAdded(result.data);
      setName("");
      setPhone("");
      setEmail("");
      onClose();
    } else if (!result.success) {
      setError(result.error.message);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 text-terracotta">
              <UserPlus className="w-5 h-5" />
            </span>
            <div>
              <h2 id="modal-title" className="text-lg font-bold text-slate-900">
                Add Trusted Contact
              </h2>
              <p className="text-xs text-slate-500">Slot {currentCount + 1} of 5 available</p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="my-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Contact Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Relationship
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as RelationshipType)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta bg-white"
              >
                <option value="Parent">Parent</option>
                <option value="Sister">Sister</option>
                <option value="Brother">Brother</option>
                <option value="Partner">Partner</option>
                <option value="Friend">Friend</option>
                <option value="Guardian">Guardian</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Indian Mobile No.
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyBySms}
                onChange={(e) => setNotifyBySms(e.target.checked)}
                className="w-4 h-4 rounded text-terracotta focus:ring-terracotta"
              />
              <span className="text-xs text-slate-700 font-medium">
                Send emergency SMS alerts if scheduled check-ins are missed
              </span>
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-terracotta hover:bg-terracotta-dark shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Saving Contact..." : "Save Contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
