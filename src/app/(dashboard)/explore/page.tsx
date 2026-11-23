"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Shield, AlertTriangle, PhoneCall, RefreshCw, WifiOff } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useBatteryAwareLocation } from "@/hooks/useBatteryAwareLocation";
import { getNearbySafetyResources, getNearbySafetyReports } from "@/features/map/actions";
import { MapControls } from "@/features/map/components/MapControls";
import { ResourceCard } from "@/features/map/components/ResourceCard";
import { SubmitReportModal } from "@/features/reports/components/SubmitReportModal";
import type { NearbyResource, NearbySafetyReport, MapLayerState } from "@/features/map/types";

// Dynamic import with SSR disabled for MapLibre WebGL canvas
const MapCanvas = dynamic(
  () => import("@/features/map/components/MapCanvas").then((mod) => mod.MapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] bg-[#0c101b] rounded-2xl flex flex-col items-center justify-center border border-gray-800 text-gray-400">
        <RefreshCw className="w-8 h-8 text-rose-500 animate-spin mb-3" />
        <p className="text-xs font-semibold text-rose-300">Connecting to Official Google Maps...</p>
      </div>
    ),
  }
);

export default function ExploreSafetyMapPage() {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [center, setCenter] = useState<[number, number]>([75.7873, 26.9124]); // Default: Jaipur
  const [resources, setResources] = useState<NearbyResource[]>([]);
  const [reports, setReports] = useState<NearbySafetyReport[]>([]);
  const [selectedResource, setSelectedResource] = useState<NearbyResource | null>(null);
  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const { isOnline } = useNetworkStatus();
  const { getOptimizedGeoOptions } = useBatteryAwareLocation();

  const [layers, setLayers] = useState<MapLayerState>({
    police: true,
    hospitals: true,
    safeHavens: true,
    hazards: true,
  });

  const loadDataForCoords = useCallback(async (lat: number, lng: number, radius: number) => {
    const [resResult, repResult] = await Promise.all([
      getNearbySafetyResources(lat, lng, radius),
      getNearbySafetyReports(lat, lng, radius),
    ]);

    if (resResult.success && resResult.data) {
      setResources(resResult.data);
    }
    if (repResult.success && repResult.data) {
      setReports(repResult.data);
    }
  }, []);

  // Initial fetch for default center
  useEffect(() => {
    loadDataForCoords(center[1], center[0], radiusMeters);
  }, [center, radiusMeters, loadDataForCoords]);

  const handleToggleLayer = (layerKey: keyof MapLayerState) => {
    setLayers((prev) => ({
      ...prev,
      [layerKey]: !prev[layerKey],
    }));
  };

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setCenter([longitude, latitude]);
        loadDataForCoords(latitude, longitude, radiusMeters);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission denied. Showing default verified destination (Jaipur).");
        } else {
          setGeoError("Unable to acquire GPS signal. Showing default verified destination (Jaipur).");
        }
      },
      getOptimizedGeoOptions()
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] min-h-[550px] space-y-2">
      {/* Top Banner: Disclaimer */}
      <div className="bg-rose-950/40 border border-rose-900/50 text-gray-300 px-4 py-2 rounded-xl text-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>
            HerRoute provides verified public safety infrastructure for situational awareness. In imminent danger, dial{" "}
            <Link href="/emergency" className="text-rose-400 font-bold hover:underline">
              112 Emergency Hub
            </Link>
            .
          </span>
        </div>
      </div>

      {!isOnline && (
        <div className="bg-amber-950/80 border border-amber-700 text-amber-200 px-4 py-2 rounded-xl text-xs flex items-center justify-between gap-2 animate-pulse">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Offline Mode:</strong> Mobile data connection lost. Direct 1-tap phone dialers and offline GPS SMS remain active.
            </span>
          </div>
          <Link
            href="/offline"
            className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-bold px-2.5 py-1 rounded-lg shrink-0"
          >
            Offline Hub ↗
          </Link>
        </div>
      )}

      {geoError && (
        <div className="bg-amber-950/60 border border-amber-800 text-amber-200 px-4 py-1.5 rounded-xl text-xs flex items-center justify-between">
          <span>{geoError}</span>
          <button
            onClick={() => setGeoError(null)}
            className="text-amber-400 font-bold ml-2 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Map Viewport with Floating Controls */}
      <div className="relative flex-1 w-full h-full min-h-[500px] overflow-hidden rounded-2xl">
        <MapCanvas
          resources={resources}
          reports={reports}
          layers={layers}
          userLocation={userLocation}
          onSelectResource={(r) => setSelectedResource(r)}
          center={center}
        />

        {/* Floating Top Controls */}
        <div className="absolute top-4 left-4 z-10 max-w-sm w-[calc(100%-2rem)] sm:w-auto">
          <MapControls
            layers={layers}
            onToggleLayer={handleToggleLayer}
            radiusMeters={radiusMeters}
            onChangeRadius={(r) => setRadiusMeters(r)}
            onLocateUser={handleLocateUser}
            isLocating={isLocating}
            resourceCount={resources.length}
            onOpenReportModal={() => setIsReportModalOpen(true)}
          />
        </div>

        {/* Floating Selected Resource Drawer */}
        {selectedResource && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-10 flex justify-center">
            <ResourceCard
              resource={selectedResource}
              onClose={() => setSelectedResource(null)}
            />
          </div>
        )}
      </div>

      {/* Crowdsourced Safety Report Modal */}
      <SubmitReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onReportCreated={() => loadDataForCoords(center[1], center[0], radiusMeters)}
      />
    </div>
  );
}
