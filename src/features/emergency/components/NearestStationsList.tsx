"use client";

import { useState, useEffect } from "react";
import { Shield, Building2, Phone, MapPin, ExternalLink } from "lucide-react";
import { getNearbyEmergencyStationsAction } from "../actions";
import { findNearestOfflineResources } from "@/lib/offline/sos";
import { getVaultSnapshot } from "@/lib/offline/vault";
import type { NearbyResource } from "@/features/map/types";

export function NearestStationsList() {
  const [filterType, setFilterType] = useState<"all" | "police_station" | "hospital_24x7" | "women_help_desk">("all");
  const [resources, setResources] = useState<NearbyResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNearby = async (lat: number, lng: number) => {
      setLoading(true);
      if (typeof navigator !== "undefined" && navigator.onLine) {
        try {
          const res = await getNearbyEmergencyStationsAction({
            latitude: lat,
            longitude: lng,
            radiusMeters: 25000,
            resourceType: "all",
          });
          if (res.success) {
            setResources(res.data.all);
            setLoading(false);
            return;
          }
        } catch {
          // Fall back to offline Haversine lookup
        }
      }
      setResources(findNearestOfflineResources(lat, lng, 50000));
      setLoading(false);
    };

    const loadFallbackCoords = async () => {
      const vault = await getVaultSnapshot();
      if (vault.lastKnownGps) {
        void loadNearby(vault.lastKnownGps.latitude, vault.lastKnownGps.longitude);
      } else {
        void loadNearby(26.9124, 75.7873);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadNearby(pos.coords.latitude, pos.coords.longitude),
        () => void loadFallbackCoords(),
        { timeout: 6000 }
      );
    } else {
      void loadFallbackCoords();
    }
  }, []);

  const filteredResources = resources.filter((r) => {
    if (filterType === "all") return true;
    if (filterType === "police_station") {
      return r.resourceType === "police_station" || r.resourceType === "women_help_desk";
    }
    return r.resourceType === filterType;
  });

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${meters}m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  return (
    <div className="rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] bg-[#FFFFFF] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/25 text-[#2B4C8C] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="font-medium text-[#1F1B16] text-[16px]">
              Nearest verified assistance
            </h3>
            <p className="text-[13px] text-[#5E554A]">
              Police desks and 24/7 hospitals sorted by proximity
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {([
            { id: "all", label: `All (${resources.length})` },
            { id: "police_station", label: "Police desks" },
            { id: "hospital_24x7", label: "24/7 hospitals" },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`h-9 px-3.5 rounded-[8px] text-[12.5px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
                filterType === tab.id
                  ? "bg-[#0E4D52] text-[#FFFFFF]"
                  : "bg-[#F5EFE6] text-[#5E554A] hover:text-[#0E4D52]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-[13px] text-[#6E655A]">
          Locating verified nearby stations
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="py-8 text-center text-[13px] text-[#6E655A]">
          No stations found in range for this filter. Dial 112 for immediate assistance.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredResources.slice(0, 6).map((item) => {
            const isPolice =
              item.resourceType === "police_station" || item.resourceType === "women_help_desk";
            const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-[10px] border flex flex-col justify-between ${
                  isPolice
                    ? "bg-[#EAEFFA]/45 border-[#2B4C8C]/20"
                    : "bg-[#E7F7EE]/45 border-[#15803D]/20"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-[6px] border flex items-center justify-center shrink-0 ${
                          isPolice
                            ? "bg-[#FFFFFF] border-[#2B4C8C]/25 text-[#2B4C8C]"
                            : "bg-[#FFFFFF] border-[#15803D]/25 text-[#15803D]"
                        }`}
                      >
                        {isPolice ? (
                          <Shield className="w-3.5 h-3.5" strokeWidth={1.6} />
                        ) : (
                          <Building2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        )}
                      </span>
                      <h4 className="font-medium text-[#1F1B16] text-[13.5px] leading-snug truncate">
                        {item.name}
                      </h4>
                    </div>

                    <span className="font-mono text-[11.5px] font-medium text-[#B8332A] bg-[#FDECEC] px-2 py-0.5 rounded-[5px] tabular-nums shrink-0">
                      {formatDistance(item.distanceMeters)}
                    </span>
                  </div>

                  <p className="text-[12.5px] text-[#5E554A] mb-3 pl-9 leading-[1.45]">
                    {item.address}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-[rgba(31,27,22,0.08)] pl-9">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${item.phonePrimary}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-2 -mx-2 font-mono text-[12.5px] font-medium text-[#0E4D52] hover:text-[#B8332A] tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>{item.phonePrimary}</span>
                    </a>
                    {item.isOpen24x7 && (
                      <span className="font-mono text-[11px] font-medium text-[#14532D] bg-[#E7F7EE] px-1.5 py-0.5 rounded">
                        24/7
                      </span>
                    )}
                  </div>

                  <a
                    href={dirUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[40px] px-2 -mr-2 text-[12px] font-medium text-[#2B4C8C] hover:text-[#1F1B16]"
                  >
                    <span>Directions</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
