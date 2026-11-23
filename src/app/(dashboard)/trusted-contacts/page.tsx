"use client";

import React, { useState, useEffect } from "react";
import { getTrustedContacts, deleteTrustedContact } from "@/features/contacts/actions";
import { ContactCard } from "@/features/contacts/components/ContactCard";
import { AddContactModal } from "@/features/contacts/components/AddContactModal";
import type { TrustedContact } from "@/features/contacts/types";
import { Shield, UserPlus, HeartHandshake, AlertTriangle, PhoneCall } from "lucide-react";

export default function TrustedContactsPage() {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getTrustedContacts().then((res) => {
      if (isMounted && res.success && res.data) {
        setContacts(res.data);
      }
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleContactAdded = (newContact: TrustedContact) => {
    setContacts((prev) => [...prev, newContact]);
  };

  const handleDeleteContact = async (id: string) => {
    const res = await deleteTrustedContact(id);
    if (res.success) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const canAddMore = contacts.length < 5;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">
            Safety Circle & Escalation Deck
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
            Trusted Emergency Contacts
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
            Register up to 5 loved ones (Parents, Sisters, Partners, Friends) who will receive instant SMS alerts and your location snapshot if a scheduled check-in is missed.
          </p>
        </div>

        <div>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!canAddMore}
            type="button"
            className="w-full md:w-auto px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Trusted Contact ({contacts.length}/5)</span>
          </button>
        </div>
      </div>

      {/* Progress & Escalation Flow Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-700">Safety Circle Slots</span>
          <span className="text-xs font-extrabold text-terracotta font-mono">
            {contacts.length} of 5 Configured
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mb-4">
          <div
            className="bg-terracotta h-full transition-all duration-300 rounded-full"
            style={{ width: `${(contacts.length / 5) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <span className="font-bold text-terracotta">1.</span>
            <span>Alerts are dispatched in order of priority when a check-in is overdue by 30 mins.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-terracotta">2.</span>
            <span>Contacts receive an SMS with your last confirmed stop and direct emergency police numbers.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-bold text-terracotta">3.</span>
            <span>Indian mobile numbers (+91) are normalized and protected under DPDP principles.</span>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-3">
              <div className="h-4 bg-slate-200 rounded w-1/4"></div>
              <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              <div className="h-4 bg-slate-100 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      )}

      {/* Contacts Grid */}
      {!isLoading && contacts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contacts.map((contact, idx) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              index={idx}
              onDelete={handleDeleteContact}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && contacts.length === 0 && (
        <div className="bg-sand-light/50 border border-sand rounded-3xl p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-terracotta flex items-center justify-center mx-auto mb-4">
            <HeartHandshake className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            No Emergency Contacts Configured
          </h3>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            Your safety circle is currently empty. Add at least 1 emergency contact (such as a parent or close friend) so HerRoute can escalate alerts if you miss your scheduled check-in.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            type="button"
            className="px-6 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add First Contact</span>
          </button>
        </div>
      )}

      {/* Add Contact Modal */}
      <AddContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onContactAdded={handleContactAdded}
        currentCount={contacts.length}
      />
    </div>
  );
}
