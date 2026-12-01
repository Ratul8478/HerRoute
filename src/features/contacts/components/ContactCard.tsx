"use client";

import React, { useState } from "react";
import type { TrustedContact } from "../types";
import { Phone, Trash2, Mail, MessageSquare } from "lucide-react";

interface ContactCardProps {
  contact: TrustedContact;
  index: number;
  onDelete: (id: string) => Promise<void>;
}

export function ContactCard({ contact, index, onDelete }: ContactCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirm(`Remove ${contact.name} from trusted emergency contacts?`)) {
      setIsDeleting(true);
      await onDelete(contact.id);
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11.5px] font-semibold text-[#0E4D52] bg-[#E6F4F4] px-2.5 py-0.5 rounded-full tabular-nums">
            Priority {index + 1}
          </span>
          <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EAEFFA] text-[#1E3A6E]">
            {contact.relationship}
          </span>
        </div>

        <h3 className="text-[17px] font-semibold text-[#1F1B16] leading-snug">
          {contact.name}
        </h3>

        <div className="flex items-center gap-2 mt-2 text-[14px] text-[#1F1B16]">
          <span className="w-6 h-6 rounded-[6px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center shrink-0">
            <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
          </span>
          <span className="font-mono font-medium tabular-nums">{contact.phone}</span>
        </div>

        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[rgba(31,27,22,0.08)] text-[12px] text-[#5E554A]">
          {contact.notifyBySms && (
            <span className="inline-flex items-center gap-1 bg-[#E7F7EE] text-[#115E31] font-medium px-2 py-0.5 rounded-[5px]">
              <MessageSquare className="w-3 h-3" strokeWidth={1.6} />
              SMS alerts
            </span>
          )}
          {contact.notifyByEmail && contact.email && (
            <span className="inline-flex items-center gap-1 bg-[#F8EAF1] text-[#7C2D56] font-medium px-2 py-0.5 rounded-[5px]">
              <Mail className="w-3 h-3" strokeWidth={1.6} />
              Email
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[rgba(31,27,22,0.08)]">
        <a
          href={`tel:${contact.phone}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0E4D52] hover:text-[#15803D]"
        >
          <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Direct call</span>
        </a>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          type="button"
          aria-label={`Delete contact ${contact.name}`}
          className="text-[#6E655A] hover:text-[#B8332A] p-1 rounded-[6px] disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
