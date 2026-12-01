"use client";

import React from "react";
import { Shield, Building2, Phone, MapPin, X, ExternalLink, HeartPulse, Eye } from "lucide-react";
import type { NearbyResource } from "../types";
import { formatDistance } from "@/lib/geo/haversine";

interface ResourceCardProps {
  resource: NearbyResource;
  onClose?: () => void;
}

export function ResourceCard({ resource, onClose }: ResourceCardProps) {
  const getCategoryMeta = (type: string) => {
    switch (type) {
      case "police_station":
      case "women_help_desk":
        return {
          icon: Shield,
          label: "Police & women desk",
          topBorder: "border-t-[#2B4C8C]",
          badge: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/25",
          btn: "bg-[#2B4C8C] hover:bg-[#1E3A6E]",
        };
      case "hospital_24x7":
      case "pharmacy_24x7":
        return {
          icon: HeartPulse,
          label: "24/7 medical care",
          topBorder: "border-t-[#15803D]",
          badge: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/25",
          btn: "bg-[#15803D] hover:bg-[#116932]",
        };
      case "transit_hub":
      case "safe_shelter":
        return {
          icon: Building2,
          label: "Verified transit hub",
          topBorder: "border-t-[#D97706]",
          badge: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/25",
          btn: "bg-[#0E4D52] hover:bg-[#09363A]",
        };
      default:
        return {
          icon: Shield,
          label: "Safety resource",
          topBorder: "border-t-[#B8332A]",
          badge: "bg-[#FDECEC] text-[#99261E] border-[#B8332A]/25",
          btn: "bg-[#B8332A] hover:bg-[#9B271F]",
        };
    }
  };

  const meta = getCategoryMeta(resource.resourceType);
  const Icon = meta.icon;
  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${resource.latitude},${resource.longitude}`;
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${resource.latitude},${resource.longitude}`;

  return (
    <div
      role="region"
      aria-label={`Details for ${resource.name}`}
      className={`bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.12)] border-t-[3px] ${meta.topBorder} shadow-[0_8px_24px_rgba(14,77,82,0.12)] p-4 w-full max-w-md text-[#1F1B16]`}
    >
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className={`px-2 py-1 rounded-[6px] border inline-flex items-center gap-1.5 text-[11.5px] font-medium ${meta.badge}`}>
            <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span>{meta.label}</span>
          </span>
          {resource.isOpen24x7 && (
            <span className="font-mono text-[11px] font-medium text-[#14532D] bg-[#E7F7EE] border border-[#15803D]/25 px-1.5 py-0.5 rounded-[5px]">
              24/7
            </span>
          )}
        </div>

        {onClose && (
          <button
            onClick={onClose}
            type="button"
            aria-label="Close resource card"
            className="p-1 rounded-[6px] text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#F5EFE6] transition-[background-color,color] duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <h3 className="font-medium text-[#1F1B16] text-[15px] leading-snug mb-1">
        {resource.name}
      </h3>

      <p className="text-[12.5px] text-[#5E554A] flex items-start gap-1.5 mb-2.5 leading-[1.45]">
        <MapPin className="w-3.5 h-3.5 text-[#0E4D52] shrink-0 mt-0.5" strokeWidth={1.6} />
        <span>{resource.address}</span>
      </p>

      {resource.distanceMeters > 0 && (
        <div className="font-mono text-[12px] font-medium text-[#B8332A] tabular-nums mb-3">
          {formatDistance(resource.distanceMeters)} away
        </div>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-[rgba(31,27,22,0.08)]">
        <a
          href={`tel:${resource.phonePrimary}`}
          className={`flex-1 h-9 px-3 rounded-[8px] ${meta.btn} text-[#FFFFFF] text-[13px] font-medium flex items-center justify-center gap-2 transition-[background-color] duration-150 font-mono tabular-nums`}
        >
          <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Call {resource.phonePrimary}</span>
        </a>

        <a
          href={streetViewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="h-9 px-2.5 rounded-[8px] bg-[#EAEFFA] hover:bg-[#DCE4F7] text-[#1E3A6E] border border-[#2B4C8C]/25 flex items-center justify-center gap-1 text-[12px] font-medium transition-[background-color] duration-150"
          title="Inspect street in 360° Google Street View"
          aria-label="Inspect street in Google Street View"
        >
          <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>360°</span>
        </a>

        <a
          href={dirUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="h-9 w-9 rounded-[8px] bg-[#E6F4F4] hover:bg-[#D5ECEC] text-[#0E4D52] border border-[#0F6D72]/25 flex items-center justify-center transition-[background-color] duration-150"
          title="Directions on Google Maps"
          aria-label="Open directions on Google Maps"
        >
          <ExternalLink className="w-4 h-4" strokeWidth={1.6} />
        </a>
      </div>
    </div>
  );
}
