"use client";

import React, { useState, useEffect } from "react";
import { getTrustedContacts, deleteTrustedContact } from "@/features/contacts/actions";
import { ContactCard } from "@/features/contacts/components/ContactCard";
import { AddContactModal } from "@/features/contacts/components/AddContactModal";
import type { TrustedContact } from "@/features/contacts/types";
import { UserPlus, Users } from "lucide-react";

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
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(14,77,82,0.18)]">
        <div>
          <p className="inline-block font-mono text-[12px] text-[#0E4D52] bg-[#D7F2EE] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            Safety circle
          </p>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            Trusted emergency contacts
          </h1>
          <p className="text-[14px] text-[#D7F2EE] mt-1.5 max-w-2xl leading-[1.55]">
            Designate up to 5 trusted family members or friends to notify with your route summary if a scheduled check-in expires.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          disabled={!canAddMore}
          className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          <UserPlus className="w-4 h-4" strokeWidth={1.6} />
          <span className="tabular-nums">Add contact ({contacts.length}/5)</span>
        </button>
      </header>

      {/* Circle Capacity Card */}
      <div className="bg-[#FFFFFF] rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13.5px] font-medium text-[#1F1B16]">Configured safety circle</span>
          <span className="font-mono text-[13px] font-semibold text-[#14532D] bg-[#E7F7EE] px-2.5 py-0.5 rounded-[5px] tabular-nums">
            {contacts.length} of 5
          </span>
        </div>

        <div className="w-full bg-[#E7F7EE] h-2 rounded-full overflow-hidden mb-4">
          <div
            className="bg-[#15803D] h-full transition-[width] duration-200 rounded-full"
            style={{ width: `${(contacts.length / 5) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[rgba(31,27,22,0.08)] text-[12.5px] text-[#5E554A]">
          <div>Alerts dispatch in priority order when a check-in passes its 30-minute grace period.</div>
          <div>Contacts receive your last confirmed destination stop and national helpline references.</div>
          <div>Indian +91 mobile numbers are normalized and stored pseudonymized under DPDP rules.</div>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#FDFBF7] rounded-[12px] border border-[rgba(31,27,22,0.08)] p-5 space-y-3">
              <div className="h-3.5 bg-[#EFE9DF] rounded-[4px] w-1/3" />
              <div className="h-5 bg-[#EFE9DF] rounded-[4px] w-2/3" />
              <div className="h-4 bg-[#EFE9DF]/70 rounded-[4px] w-1/2" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && contacts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {!isLoading && contacts.length === 0 && (
        <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-10 text-center max-w-md mx-auto">
          <div className="w-10 h-10 rounded-[10px] bg-[#EFE9DF] text-[#99261E] flex items-center justify-center mx-auto mb-3">
            <Users className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">
            No trusted contacts configured
          </h3>
          <p className="text-[13px] text-[#5E554A] mb-5 leading-[1.55]">
            Add at least one emergency contact so scheduled check-in escalations reach someone you trust.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="h-9 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" strokeWidth={1.5} />
            <span>Add first contact</span>
          </button>
        </div>
      )}

      <AddContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onContactAdded={handleContactAdded}
        currentCount={contacts.length}
      />
    </div>
  );
}
