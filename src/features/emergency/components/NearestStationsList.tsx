"use client";

import { useState, useEffect } from "react";
import { Shield, Building2, Phone, MapPin, ExternalLink, Filter, Navigation } from "lucide-react";
import { getNearbyEmergencyStationsAction } from "../actions";
import type { NearbyResource } from "@/features/map/types";

export function NearestStationsList() {
  const [filterType, setFilterType] = useState<"all" | "police_station" | "hospital_24x7" | "women_help_desk">("all");
  const [resources, setResources] = useState<NearbyResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // Attempt geolocation, otherwise use default active hub (Jaipur coordinates for comprehensive dataset)
    const loadNearby = async (lat: number, lng: number) => {
      setLoading(true);
      const res = await getNearbyEmergencyStationsAction({
        latitude: lat,
        longitude: lng,
        radiusMeters: 25000,
        resourceType: "all",
      });

      if (res.success) {
        setResources(res.data.all);
      }
      setLoading(false);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserCoords({ lat, lng });
          loadNearby(lat, lng);
        },
        () => {
          // Default to Jaipur reference coordinates
          const defaultLat = 26.9124;
          const defaultLng = 75.7873;
          setUserCoords({ lat: defaultLat, lng: defaultLng });
          loadNearby(defaultLat, defaultLng);
        },
        { timeout: 6000 }
      );
    } else {
      const defaultLat = 26.9124;
      const defaultLng = 75.7873;
      setUserCoords({ lat: defaultLat, lng: defaultLng });
      loadNearby(defaultLat, defaultLng);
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
    if (meters < 1000) return `${meters}m away`;
    return `${(meters / 1000).toFixed(1)} km away`;
  };

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-400" />
            <span>Nearest Verified Emergency Assistance</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Verified police stations, women desks, and 24/7 hospitals sorted by proximity
          </p>
        </div>

        {/* Filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterType("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 ${
              filterType === "all"
                ? "bg-rose-900/80 text-rose-200 border border-rose-700"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            All ({resources.length})
          </button>
          <button
            onClick={() => setFilterType("police_station")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 ${
              filterType === "police_station"
                ? "bg-rose-900/80 text-rose-200 border border-rose-700"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            Police & Women Desks
          </button>
          <button
            onClick={() => setFilterType("hospital_24x7")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 ${
              filterType === "hospital_24x7"
                ? "bg-rose-900/80 text-rose-200 border border-rose-700"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            24/7 Hospitals
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-gray-500 animate-pulse">
          Locating nearest verified emergency stations...
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">
          No stations found matching this filter in immediate range. For immediate assistance, dial 112.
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
                className="p-4 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isPolice
                            ? "bg-rose-950 text-rose-300 border border-rose-800/50"
                            : "bg-emerald-950 text-emerald-300 border border-emerald-800/50"
                        }`}
                      >
                        {isPolice ? (
                          <Shield className="w-3.5 h-3.5" />
                        ) : (
                          <Building2 className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <h4 className="font-semibold text-white text-xs leading-snug">
                        {item.name}
                      </h4>
                    </div>

                    <span className="text-[10px] font-semibold text-rose-400 bg-rose-950/50 border border-rose-900/50 px-2 py-0.5 rounded-full shrink-0">
                      {formatDistance(item.distanceMeters)}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-400 mb-2 pl-9">
                    {item.address}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-900 pl-9">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${item.phonePrimary}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
                    >
                      <Phone className="w-3 h-3 fill-current" />
                      <span>{item.phonePrimary}</span>
                    </a>
                    {item.isOpen24x7 && (
                      <span className="text-[9px] font-medium text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">
                        24/7 Open
                      </span>
                    )}
                  </div>

                  <a
                    href={dirUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-200 transition"
                  >
                    <span>Directions</span>
                    <ExternalLink className="w-3 h-3" />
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
