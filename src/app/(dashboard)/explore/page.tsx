"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Shield, RefreshCw, WifiOff } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useBatteryAwareLocation } from "@/hooks/useBatteryAwareLocation";
import { getNearbySafetyResources, getNearbySafetyReports } from "@/features/map/actions";
import { MapControls } from "@/features/map/components/MapControls";
import { ResourceCard } from "@/features/map/components/ResourceCard";
import { SubmitReportModal } from "@/features/reports/components/SubmitReportModal";
import { computeAreaSafetyScore } from "@/features/map/safety-score";
import type { NearbyResource, NearbySafetyReport, MapLayerState } from "@/features/map/types";

const MapCanvas = dynamic(
  () => import("@/features/map/components/MapCanvas").then((mod) => mod.MapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] bg-[#E6F4F4] rounded-[12px] flex flex-col items-center justify-center border border-[#0F6D72]/20 text-[#0E4D52]">
        <RefreshCw className="w-6 h-6 text-[#0F6D72] animate-spin mb-2.5" strokeWidth={1.6} />
        <p className="text-[13px] font-medium">Loading safety map</p>
      </div>
    ),
  }
);

export default function ExploreSafetyMapPage() {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [center, setCenter] = useState<[number, number]>([88.3639, 22.5726]);
  const [resources, setResources] = useState<NearbyResource[]>([]);
  const [reports, setReports] = useState<NearbySafetyReport[]>([]);
  const [selectedResource, setSelectedResource] = useState<NearbyResource | null>(null);
  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [locationLabel, setLocationLabel] = useState<string>("Kolkata");
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const { isOnline } = useNetworkStatus();
  const { getOptimizedGeoOptions } = useBatteryAwareLocation();

  const [layers, setLayers] = useState<MapLayerState>({
    police: true,
    hospitals: true,
    safeHavens: true,
    hazards: true,
    streetLighting: false,
    publicTransport: false,
  });

  const loadDataForCoords = useCallback(async (lat: number, lng: number, radius: number) => {
    const [resResult, repResult] = await Promise.all([
      getNearbySafetyResources(lat, lng, radius),
      getNearbySafetyReports(lat, lng, radius),
    ]);

    if (resResult.success && resResult.data) setResources(resResult.data);
    if (repResult.success && repResult.data) setReports(repResult.data);
  }, []);

  useEffect(() => {
    loadDataForCoords(center[1], center[0], radiusMeters);
  }, [center, radiusMeters, loadDataForCoords]);

  // Auto-select user's exact current GPS location when opening the map
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setCenter([longitude, latitude]);
        setLocationLabel("Your GPS");
      },
      () => {
        // Keep Kolkata default quietly if permission is denied or unavailable on initial load
      },
      getOptimizedGeoOptions()
    );
  }, [getOptimizedGeoOptions]);

  useEffect(() => {
    if (!isFollowing) return;
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      setIsFollowing(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setCenter([longitude, latitude]);
        setLocationLabel("Live GPS");
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Live follow paused."
            : "GPS signal interrupted. Live follow paused."
        );
        setIsFollowing(false);
      },
      getOptimizedGeoOptions()
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isFollowing, getOptimizedGeoOptions]);

  const handleToggleLayer = (layerKey: keyof MapLayerState) => {
    setLayers((prev) => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  const handleLocationSelect = useCallback((lat: number, lng: number, label: string) => {
    setIsFollowing(false);
    setCenter([lng, lat]);
    setLocationLabel(label);
    setSelectedResource(null);
  }, []);

  const handleSelectResource = useCallback((r: NearbyResource) => {
    setSelectedResource(r);
  }, []);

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
        setLocationLabel("Your GPS");
        loadDataForCoords(latitude, longitude, radiusMeters);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied. Showing Kolkata corridor defaults."
            : "Unable to acquire GPS signal. Showing Kolkata corridor defaults."
        );
      },
      getOptimizedGeoOptions()
    );
  };

  const safetyScore = computeAreaSafetyScore(resources, reports);
  const scoreBadgeClass =
    safetyScore.label === "Good verified coverage"
      ? "bg-[#E7F7EE] text-[#115E31] border-[#15803D]/30"
      : safetyScore.label === "Moderate verified coverage"
        ? "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/35"
        : "bg-[#FDECEC] text-[#991B1B] border-[#B8332A]/35";

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] lg:h-[calc(100vh-72px)] min-h-[560px] gap-3">
      {/* Peacock Situational Bar */}
      <div className="bg-[#0E4D52] text-[#FDFBF7] px-4 py-2.5 rounded-[12px] text-[13px] flex items-center justify-between gap-3 shadow-[0_4px_12px_rgba(14,77,82,0.14)]">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="w-4 h-4 text-[#FCD34D] shrink-0" strokeWidth={1.6} />
          <span className="truncate text-[#E2F3F2]">
            Verified public safety infrastructure map. In immediate danger, open{" "}
            <Link href="/emergency" className="text-[#FCD34D] font-medium hover:underline">
              112 Emergency Hub
            </Link>
            .
          </span>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`font-mono text-[11.5px] font-semibold px-2.5 py-0.5 rounded-[6px] border tabular-nums ${scoreBadgeClass}`}
            title={`Police: ${safetyScore.policeCount} · Medical: ${safetyScore.medicalCount} · Transit: ${safetyScore.transitCount} · Hazards: ${safetyScore.hazardCount}`}
          >
            {safetyScore.score.toFixed(1)}/10 · {safetyScore.label}
          </span>
          <span className="font-mono text-[11.5px] text-[#8ECACA] tabular-nums hidden sm:inline">
            {locationLabel} · {center[1].toFixed(2)}° N · {center[0].toFixed(2)}° E
          </span>
        </div>
      </div>

      {!isOnline && (
        <div className="bg-[#FEF3DC] border border-[#D97706]/35 text-[#92400E] px-4 py-2 rounded-[10px] text-[13px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            <span>
              <strong className="font-medium">Offline mode:</strong> Use direct 112 calling and offline satellite GPS SMS.
            </span>
          </div>
          <Link
            href="/offline"
            className="text-[12.5px] bg-[#0E4D52] text-[#FFFFFF] font-medium px-2.5 py-1 rounded-[6px] shrink-0"
          >
            Offline hub
          </Link>
        </div>
      )}

      {geoError && (
        <div className="bg-[#FEF3DC] border border-[#D97706]/35 text-[#92400E] px-4 py-2 rounded-[10px] text-[13px] flex items-center justify-between">
          <span>{geoError}</span>
          <button
            onClick={() => setGeoError(null)}
            className="font-medium underline ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="relative flex-1 w-full h-full min-h-[500px] overflow-hidden rounded-[12px] border border-[#0E4D52]/20">
        <MapCanvas
          resources={resources}
          reports={reports}
          layers={layers}
          userLocation={userLocation}
          onSelectResource={handleSelectResource}
          onLocationSelect={handleLocationSelect}
          isFollowing={isFollowing}
          center={center}
          radiusMeters={radiusMeters}
        />

        <div className="absolute top-3 left-3 z-10">
          <MapControls
            radiusMeters={radiusMeters}
            onChangeRadius={(r) => setRadiusMeters(r)}
            onLocateUser={handleLocateUser}
            isLocating={isLocating}
            resourceCount={resources.length}
          />
        </div>

        {selectedResource && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 z-10 flex justify-center">
            <ResourceCard
              resource={selectedResource}
              onClose={() => setSelectedResource(null)}
            />
          </div>
        )}
      </div>

      <SubmitReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onReportCreated={() => loadDataForCoords(center[1], center[0], radiusMeters)}
      />
    </div>
  );
}
