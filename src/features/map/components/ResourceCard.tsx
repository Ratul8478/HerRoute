"use client";

import React from "react";
import { Shield, Building2, Phone, MapPin, X, ExternalLink, HeartPulse } from "lucide-react";
import type { NearbyResource } from "../types";
import { formatDistance } from "@/lib/geo/haversine";

interface ResourceCardProps {
  resource: NearbyResource;
  onClose?: () => void;
}

export function ResourceCard({ resource, onClose }: ResourceCardProps) {
  const getCategoryTheme = (type: string) => {
    switch (type) {
      case "police_station":
      case "women_help_desk":
        return {
          icon: Shield,
          label: "Police & Women Desk",
          color: "text-blue-400 bg-blue-950/60 border-blue-800",
          buttonColor: "bg-blue-700 hover:bg-blue-600 text-white",
        };
      case "hospital_24x7":
      case "pharmacy_24x7":
        return {
          icon: HeartPulse,
          label: "Emergency Medical (24/7)",
          color: "text-emerald-400 bg-emerald-950/60 border-emerald-800",
          buttonColor: "bg-emerald-700 hover:bg-emerald-600 text-white",
        };
      case "transit_hub":
      case "safe_shelter":
        return {
          icon: Building2,
          label: "Verified Transit Hub",
          color: "text-purple-400 bg-purple-950/60 border-purple-800",
          buttonColor: "bg-purple-700 hover:bg-purple-600 text-white",
        };
      default:
        return {
          icon: Shield,
          label: "Safety Resource",
          color: "text-rose-400 bg-rose-950/60 border-rose-800",
          buttonColor: "bg-rose-700 hover:bg-rose-600 text-white",
        };
    }
  };

  const theme = getCategoryTheme(resource.resourceType);
  const Icon = theme.icon;
  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${resource.latitude},${resource.longitude}`;

  return (
    <div
      role="region"
      aria-label={`Details for ${resource.name}`}
      className="bg-[#111827] rounded-2xl shadow-2xl border border-gray-800 p-5 w-full max-w-md transition-all text-gray-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center border ${theme.color}`}>
            <Icon className="w-4 h-4" />
          </span>
          <div>
            <span className="text-xs font-semibold text-gray-300">
              {theme.label}
            </span>
            {resource.isOpen24x7 && (
              <span className="ml-2 inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                24/7 Open
              </span>
            )}
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            type="button"
            aria-label="Close resource card"
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <h3 className="font-bold text-white text-base leading-tight mb-1">
        {resource.name}
      </h3>

      <p className="text-xs text-gray-400 flex items-start gap-1.5 mb-3">
        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
        <span>{resource.address}</span>
      </p>

      {resource.distanceMeters > 0 && (
        <div className="text-xs text-rose-300 font-semibold mb-3">
          Approx. {formatDistance(resource.distanceMeters)} from query location
        </div>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-gray-800">
        <a
          href={`tel:${resource.phonePrimary}`}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition shadow-md ${theme.buttonColor}`}
        >
          <Phone className="w-3.5 h-3.5 fill-current" />
          <span>Call {resource.phonePrimary}</span>
        </a>

        <a
          href={dirUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition"
          title="Directions on Google Maps"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
