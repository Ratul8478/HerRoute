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
    if (confirm(`Remove ${contact.name} from your trusted emergency contacts?`)) {
      setIsDeleting(true);
      await onDelete(contact.id);
      setIsDeleting(false);
    }
  };

  const relationshipColors: Record<string, string> = {
    Parent: "bg-purple-100 text-purple-800 border-purple-200",
    Sister: "bg-rose-100 text-rose-800 border-rose-200",
    Brother: "bg-blue-100 text-blue-800 border-blue-200",
    Partner: "bg-pink-100 text-pink-800 border-pink-200",
    Friend: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Guardian: "bg-amber-100 text-amber-800 border-amber-200",
    Other: "bg-slate-100 text-slate-800 border-slate-200",
  };

  const badgeClass = relationshipColors[contact.relationship] || relationshipColors.Other;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        {/* Top: Priority Index + Relationship Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
            Priority #{index + 1}
          </span>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badgeClass}`}>
            {contact.relationship}
          </span>
        </div>

        {/* Name */}
        <h3 className="text-lg font-bold text-slate-900 leading-snug">
          {contact.name}
        </h3>

        {/* Phone */}
        <div className="flex items-center gap-2 mt-2 text-sm font-semibold text-slate-700">
          <Phone className="w-4 h-4 text-terracotta" />
          <span className="font-mono">{contact.phone}</span>
        </div>

        {/* Notification channels */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          {contact.notifyBySms && (
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
              <MessageSquare className="w-3 h-3" /> SMS Alerts
            </span>
          )}
          {contact.notifyByEmail && contact.email && (
            <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
              <Mail className="w-3 h-3" /> Email
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 mt-3 border-t border-slate-100">
        <a
          href={`tel:${contact.phone}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta hover:text-terracotta-dark"
        >
          <Phone className="w-3.5 h-3.5" /> Direct Call
        </a>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          type="button"
          aria-label={`Delete contact ${contact.name}`}
          className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-lg disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
