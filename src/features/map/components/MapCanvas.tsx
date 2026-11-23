"use client";

import React, { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import type { NearbyResource, NearbySafetyReport, MapLayerState } from "../types";
import {
  GOOGLE_MAPS_DARK_STYLE,
  getMarkerSvgIcon,
  buildInfoWindowHtml,
  buildReportInfoWindowHtml,
} from "../google-map-utils";
import {
  Map as MapIcon,
  Satellite,
  Compass,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface MapCanvasProps {
  resources: NearbyResource[];
  reports: NearbySafetyReport[];
  layers: MapLayerState;
  userLocation: { latitude: number; longitude: number } | null;
  onSelectResource: (resource: NearbyResource) => void;
  center?: [number, number]; // [lng, lat]
  zoom?: number;
}

type MapThemeMode = "dark" | "standard" | "satellite";

export function MapCanvas({
  resources,
  reports,
  layers,
  userLocation,
  onSelectResource,
  center = [75.7873, 26.9124], // Default: Jaipur [lng, lat]
  zoom = 13,
}: MapCanvasProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const userCircleRef = useRef<google.maps.Circle | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTheme, setActiveTheme] = useState<MapThemeMode>("dark");

  const apiKey =
    process.env.NEXT_PUBLIC_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    "";

  // Initialize Google Maps instance using official importLibrary API
  useEffect(() => {
    let isCancelled = false;

    if (!mapContainerRef.current) return;

    if (!apiKey) {
      setLoadError("Google Maps API key is missing. Please check NEXT_PUBLIC_MAPS_API_KEY in .env.local.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    async function initGoogleMap() {
      try {
        setOptions({
          key: apiKey,
          v: "weekly",
        });

        const mapsLib = (await importLibrary("maps")) as google.maps.MapsLibrary;
        await importLibrary("marker");

        if (isCancelled || !mapContainerRef.current) return;

        const initialCenter = { lat: center[1], lng: center[0] };

        const map = new mapsLib.Map(mapContainerRef.current, {
          center: initialCenter,
          zoom: zoom,
          mapTypeId: mapsLib.MapTypeId.ROADMAP,
          styles: GOOGLE_MAPS_DARK_STYLE,
          disableDefaultUI: false,
          zoomControl: true,
          streetViewControl: true, // Vital for female solo travelers to inspect lighting & surroundings
          fullscreenControl: true,
          gestureHandling: "greedy",
          backgroundColor: "#111827",
        });

        const infoWindow = new mapsLib.InfoWindow({
          maxWidth: 320,
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = infoWindow;
        setIsLoading(false);
      } catch (err: unknown) {
        if (isCancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to initialize Google Maps SDK.";
        console.error("Google Maps initialization error:", err);
        setLoadError(msg);
        setIsLoading(false);
      }
    }

    initGoogleMap();

    return () => {
      isCancelled = true;
      if (markersRef.current) {
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];
      }
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }
      if (userCircleRef.current) {
        userCircleRef.current.setMap(null);
        userCircleRef.current = null;
      }
      mapInstanceRef.current = null;
    };
  }, [apiKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle Map Theme Changes (Dark Night Mode / Standard Road / Satellite)
  const handleSwitchTheme = (mode: MapThemeMode) => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    setActiveTheme(mode);

    if (mode === "dark") {
      map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      map.setOptions({ styles: GOOGLE_MAPS_DARK_STYLE });
    } else if (mode === "standard") {
      map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      map.setOptions({ styles: null });
    } else if (mode === "satellite") {
      map.setMapTypeId(google.maps.MapTypeId.HYBRID);
      map.setOptions({ styles: null });
    }
  };

  // Pan to center when center coordinates change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const target = { lat: center[1], lng: center[0] };
    map.panTo(target);
  }, [center]);

  // Update Resources & Reports Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const infoWindow = infoWindowRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    // Clear existing resource and report markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Filter and add resources
    resources.forEach((resource) => {
      const isPolice =
        resource.resourceType === "police_station" ||
        resource.resourceType === "women_help_desk";
      const isHospital =
        resource.resourceType === "hospital_24x7" ||
        resource.resourceType === "pharmacy_24x7";
      const isTransit = resource.resourceType === "transit_hub";
      const isSafeShelter = resource.resourceType === "safe_shelter";

      if (isPolice && !layers.police) return;
      if (isHospital && !layers.hospitals) return;
      if ((isTransit || isSafeShelter) && !layers.safeHavens) return;

      const markerIcon = getMarkerSvgIcon(resource.resourceType);

      const marker = new google.maps.Marker({
        position: { lat: resource.latitude, lng: resource.longitude },
        map: map,
        title: resource.name,
        icon: {
          url: markerIcon.url,
          scaledSize: new google.maps.Size(markerIcon.size[0], markerIcon.size[1]),
          anchor: new google.maps.Point(markerIcon.anchor[0], markerIcon.anchor[1]),
        },
        animation: google.maps.Animation.DROP,
      });

      marker.addListener("click", () => {
        onSelectResource(resource);
        if (infoWindow) {
          infoWindow.setContent(buildInfoWindowHtml(resource));
          infoWindow.open({
            anchor: marker,
            map: map,
          });
        }
      });

      markersRef.current.push(marker);
    });

    // Add hazard community reports
    if (layers.hazards) {
      reports.forEach((report) => {
        const hazardIcon = getMarkerSvgIcon("hazard");

        const marker = new google.maps.Marker({
          position: { lat: report.latitude, lng: report.longitude },
          map: map,
          title: report.title,
          icon: {
            url: hazardIcon.url,
            scaledSize: new google.maps.Size(hazardIcon.size[0], hazardIcon.size[1]),
            anchor: new google.maps.Point(hazardIcon.anchor[0], hazardIcon.anchor[1]),
          },
        });

        marker.addListener("click", () => {
          if (infoWindow) {
            infoWindow.setContent(buildReportInfoWindowHtml(report));
            infoWindow.open({
              anchor: marker,
              map: map,
            });
          }
        });

        markersRef.current.push(marker);
      });
    }
  }, [resources, reports, layers, onSelectResource]);

  // Update User Location Pulsing Pin
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }
      if (userCircleRef.current) {
        userCircleRef.current.setMap(null);
        userCircleRef.current = null;
      }
      return;
    }

    const pos = { lat: userLocation.latitude, lng: userLocation.longitude };
    const userIcon = getMarkerSvgIcon("user");

    if (!userMarkerRef.current) {
      userMarkerRef.current = new google.maps.Marker({
        position: pos,
        map: map,
        title: "Your Current Location",
        zIndex: 9999,
        icon: {
          url: userIcon.url,
          scaledSize: new google.maps.Size(userIcon.size[0], userIcon.size[1]),
          anchor: new google.maps.Point(userIcon.anchor[0], userIcon.anchor[1]),
        },
      });

      userCircleRef.current = new google.maps.Circle({
        map: map,
        center: pos,
        radius: 350,
        fillColor: "#f43f5e",
        fillOpacity: 0.15,
        strokeColor: "#f43f5e",
        strokeOpacity: 0.5,
        strokeWeight: 1.5,
      });
    } else {
      userMarkerRef.current.setPosition(pos);
      if (userCircleRef.current) {
        userCircleRef.current.setCenter(pos);
      }
    }
  }, [userLocation]);

  // Auto-resize handler
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current && window.google?.maps) {
        google.maps.event.trigger(mapInstanceRef.current, "resize");
      }
    });
    observer.observe(mapContainerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative w-full h-full min-h-[500px] overflow-hidden rounded-2xl bg-[#0c101b] border border-gray-800">
      {/* Google Maps Viewport Container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[500px]" />

      {/* Floating Map Theme / Layer Toggles (Dark Safety, Standard Road, Satellite) */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1.5 bg-[#111827]/90 backdrop-blur-md border border-gray-700/80 p-1 rounded-xl shadow-2xl">
        <button
          onClick={() => handleSwitchTheme("dark")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTheme === "dark"
              ? "bg-rose-600 text-white shadow-md shadow-rose-950"
              : "text-gray-300 hover:text-white hover:bg-gray-800"
          }`}
          title="HerRoute Night Safety Mode"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Safety Dark</span>
        </button>

        <button
          onClick={() => handleSwitchTheme("standard")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTheme === "standard"
              ? "bg-rose-600 text-white shadow-md shadow-rose-950"
              : "text-gray-300 hover:text-white hover:bg-gray-800"
          }`}
          title="Google Roadmap View"
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Roadmap</span>
        </button>

        <button
          onClick={() => handleSwitchTheme("satellite")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            activeTheme === "satellite"
              ? "bg-rose-600 text-white shadow-md shadow-rose-950"
              : "text-gray-300 hover:text-white hover:bg-gray-800"
          }`}
          title="Google Satellite & Aerial Imagery"
        >
          <Satellite className="w-3.5 h-3.5" />
          <span>Satellite</span>
        </button>
      </div>

      {/* Loading State Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#0c101b]/85 backdrop-blur-sm flex flex-col items-center justify-center z-20 text-gray-300">
          <RefreshCw className="w-8 h-8 text-rose-500 animate-spin mb-3" />
          <p className="text-sm font-bold text-white tracking-wide">Loading Official Google Maps...</p>
          <p className="text-xs text-gray-400 mt-1">Connecting to Google Maps JavaScript API</p>
        </div>
      )}

      {/* Error Overlay */}
      {loadError && (
        <div className="absolute inset-0 bg-[#0c101b]/95 backdrop-blur-md flex flex-col items-center justify-center z-30 p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Google Maps Initialization Error</h3>
          <p className="text-sm text-gray-300 max-w-md mb-4">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Page</span>
          </button>
        </div>
      )}
    </div>
  );
}
