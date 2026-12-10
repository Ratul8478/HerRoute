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

const RELATIONSHIPS: RelationshipType[] = [
  "Parent",
  "Sister",
  "Brother",
  "Partner",
  "Friend",
  "Guardian",
  "Other",
];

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
    setError(null);

    if (!name.trim() || !phone.trim()) {
      setError("Full name and phone number are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addTrustedContact({
        name: name.trim(),
        relationship,
        phone: phone.trim(),
        email: email.trim() || undefined,
        notifyBySms,
        notifyByEmail: Boolean(email.trim()),
      });

      if (!result.success) {
        setError(result.error?.message || "Unable to add trusted contact.");
        return;
      }

      if (!result.data) {
        setError("Unable to add trusted contact.");
        return;
      }

      onContactAdded(result.data);
      setName("");
      setPhone("");
      setEmail("");
      setRelationship("Parent");
      onClose();
    } catch {
      setError("An unexpected error occurred while saving your contact.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)] overflow-x-hidden">
        <div className="px-6 py-4 border-b border-[#0F6D72]/15 flex items-center justify-between bg-[#E6F4F4]/75">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 flex items-center justify-center text-[#0E4D52]">
              <UserPlus className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="modal-title" className="text-base font-semibold text-[#1F1B16]">
                Add trusted contact
              </h2>
              <p className="text-xs font-mono tabular-nums text-[#0E4D52]">
                Slot {Math.min(currentCount + 1, 5)} of 5 available
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 flex items-start gap-2.5 text-xs text-[#9B271F]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="contact-name"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Contact full name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Meera Sharma"
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm placeholder:text-[#6E655A] focus:outline-none focus:border-[#0E4D52] focus:bg-[#FFFFFF] transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="contact-relationship"
                className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
              >
                Relationship
              </label>
              <select
                id="contact-relationship"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as RelationshipType)}
                className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm focus:outline-none focus:border-[#0E4D52] focus:bg-[#FFFFFF] transition-colors"
              >
                {RELATIONSHIPS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
              >
                Phone number
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm font-mono tabular-nums placeholder:text-[#6E655A] focus:outline-none focus:border-[#0E4D52] focus:bg-[#FFFFFF] transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Email address <span className="text-[#6E655A] font-normal">(optional)</span>
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@example.com"
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm placeholder:text-[#6E655A] focus:outline-none focus:border-[#0E4D52] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 cursor-pointer">
            <input
              type="checkbox"
              checked={notifyBySms}
              onChange={(e) => setNotifyBySms(e.target.checked)}
              className="mt-0.5 rounded border-[#15803D]/40 accent-[#15803D]"
            />
            <span className="text-xs text-[#14532D] leading-relaxed">
              Send urgent SMS escalations when a scheduled safety check-in expires or SOS is triggered.
            </span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
