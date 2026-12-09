"use client";

import React, { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import type { NearbyResource, NearbySafetyReport, MapLayerState } from "../types";
import {
  GOOGLE_MAPS_DARK_STYLE,
  GOOGLE_MAPS_CLEAR_LIVE_STYLE,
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
  Home,
  Car,
  Search,
} from "lucide-react";

const DEFAULT_CENTER: [number, number] = [88.3639, 22.5726];

interface MapCanvasProps {
  resources: NearbyResource[];
  reports: NearbySafetyReport[];
  layers: MapLayerState;
  userLocation: { latitude: number; longitude: number } | null;
  onSelectResource: (resource: NearbyResource) => void;
  onLocationSelect?: (lat: number, lng: number, label: string) => void;
  isFollowing?: boolean;
  center?: [number, number];
  zoom?: number;
  radiusMeters?: number;
}

type MapThemeMode = "clear" | "standard" | "dark" | "satellite";

export function MapCanvas({
  resources,
  reports,
  layers,
  userLocation,
  onSelectResource,
  onLocationSelect,
  isFollowing = false,
  center = DEFAULT_CENTER,
  zoom = 16,
  radiusMeters = 10000,
}: MapCanvasProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);
  const radiusCircleRef = useRef<google.maps.Circle | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const userCircleRef = useRef<google.maps.Circle | null>(null);
  const onSelectResourceRef = useRef(onSelectResource);
  const onLocationSelectRef = useRef(onLocationSelect);

  onSelectResourceRef.current = onSelectResource;
  onLocationSelectRef.current = onLocationSelect;

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTheme, setActiveTheme] = useState<MapThemeMode>("clear");
  const [showTraffic, setShowTraffic] = useState(false);

  const apiKey =
    process.env.NEXT_PUBLIC_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    "";

  useEffect(() => {
    let isCancelled = false;

    if (!mapContainerRef.current) return;

    if (!apiKey) {
      setLoadError("Google Maps API key is missing. Check NEXT_PUBLIC_MAPS_API_KEY.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    async function initGoogleMap() {
      try {
        setOptions({ key: apiKey, v: "weekly" });

        const mapsLib = (await importLibrary("maps")) as google.maps.MapsLibrary;
        await importLibrary("marker");

        if (isCancelled || !mapContainerRef.current) return;

        const map = new mapsLib.Map(mapContainerRef.current, {
          center: { lat: center[1], lng: center[0] },
          zoom,
          tilt: 45,
          mapTypeId: mapsLib.MapTypeId.ROADMAP,
          styles: GOOGLE_MAPS_CLEAR_LIVE_STYLE,
          disableDefaultUI: false,
          mapTypeControl: false,
          zoomControl: true,
          streetViewControl: true,
          fullscreenControl: true,
          scaleControl: true,
          gestureHandling: "greedy",
          backgroundColor: "#EFE9DF",
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = new mapsLib.InfoWindow({ maxWidth: 320 });
        trafficLayerRef.current = new mapsLib.TrafficLayer();

        // Bind Google Places Autocomplete for live street/colony/city search across India
        try {
          const placesLib = (await importLibrary("places")) as google.maps.PlacesLibrary;
          if (!isCancelled && searchInputRef.current && placesLib?.Autocomplete) {
            const autocomplete = new placesLib.Autocomplete(searchInputRef.current, {
              componentRestrictions: { country: "in" },
              fields: ["geometry", "name", "formatted_address"],
            });
            autocomplete.addListener("place_changed", () => {
              const place = autocomplete.getPlace();
              const loc = place.geometry?.location;
              if (!loc) return;
              const lat = loc.lat();
              const lng = loc.lng();
              map.panTo({ lat, lng });
              map.setZoom(17);
              onLocationSelectRef.current?.(lat, lng, place.name || place.formatted_address || "Selected location");
            });
          }
        } catch {
          // Graceful fallback if Places API is not enabled on the key
        }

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
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      if (trafficLayerRef.current) {
        trafficLayerRef.current.setMap(null);
        trafficLayerRef.current = null;
      }
      if (radiusCircleRef.current) {
        radiusCircleRef.current.setMap(null);
        radiusCircleRef.current = null;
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
  }, [apiKey]); // eslint-disable-line react-hooks/exhaustive-deps -- init-once per apiKey; center/zoom are read only at init, later changes are handled by the effects below via refs

  const handleSwitchTheme = (mode: MapThemeMode) => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    setActiveTheme(mode);
    if (mode === "clear") {
      map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      map.setOptions({ styles: GOOGLE_MAPS_CLEAR_LIVE_STYLE, tilt: 45 });
      if ((map.getZoom() ?? 13) < 16) map.setZoom(17);
    } else if (mode === "dark") {
      map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      map.setOptions({ styles: GOOGLE_MAPS_DARK_STYLE, tilt: 0 });
    } else if (mode === "standard") {
      map.setMapTypeId(google.maps.MapTypeId.ROADMAP);
      map.setOptions({ styles: null, tilt: 0 });
    } else {
      map.setMapTypeId(google.maps.MapTypeId.HYBRID);
      map.setOptions({ styles: null, tilt: 45 });
      if ((map.getZoom() ?? 13) < 16) map.setZoom(17);
    }
  };

  const handleToggleTraffic = () => {
    const map = mapInstanceRef.current;
    const traffic = trafficLayerRef.current;
    if (!map || !traffic) return;
    const next = !showTraffic;
    traffic.setMap(next ? map : null);
    setShowTraffic(next);
  };

  const centerLng = center[0];
  const centerLat = center[1];

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.panTo({ lat: centerLat, lng: centerLng });
  }, [centerLat, centerLng]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    const circleCenter = { lat: centerLat, lng: centerLng };
    if (!radiusCircleRef.current) {
      radiusCircleRef.current = new google.maps.Circle({
        map,
        center: circleCenter,
        radius: radiusMeters,
        clickable: false,
        fillColor: "#0E4D52",
        fillOpacity: 0.05,
        strokeColor: "#0E4D52",
        strokeOpacity: 0.35,
        strokeWeight: 1.5,
      });
    } else {
      radiusCircleRef.current.setCenter(circleCenter);
      radiusCircleRef.current.setRadius(radiusMeters);
    }
  }, [centerLat, centerLng, radiusMeters, isLoading]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const infoWindow = infoWindowRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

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
        map,
        title: resource.name,
        icon: {
          url: markerIcon.url,
          scaledSize: new google.maps.Size(markerIcon.size[0], markerIcon.size[1]),
          anchor: new google.maps.Point(markerIcon.anchor[0], markerIcon.anchor[1]),
        },
        animation: google.maps.Animation.DROP,
      });

      marker.addListener("click", () => {
        onSelectResourceRef.current(resource);
        if (infoWindow) {
          infoWindow.setContent(buildInfoWindowHtml(resource));
          infoWindow.open({ anchor: marker, map });
        }
      });

      markersRef.current.push(marker);
    });

    if (layers.hazards) {
      reports.forEach((report) => {
        const hazardIcon = getMarkerSvgIcon("hazard");

        const marker = new google.maps.Marker({
          position: { lat: report.latitude, lng: report.longitude },
          map,
          title: report.title,
          icon: {
            url: hazardIcon.url,
            scaledSize: new google.maps.Size(hazardIcon.size[0], hazardIcon.size[1]),
            anchor: new google.maps.Point(hazardIcon.anchor[0], markerIconAnchor(hazardIcon)),
          },
        });

        marker.addListener("click", () => {
          if (infoWindow) {
            infoWindow.setContent(buildReportInfoWindowHtml(report));
            infoWindow.open({ anchor: marker, map });
          }
        });

        markersRef.current.push(marker);
      });
    }
  }, [resources, reports, layers]);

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
        map,
        title: "Your current location",
        zIndex: 9999,
        icon: {
          url: userIcon.url,
          scaledSize: new google.maps.Size(userIcon.size[0], userIcon.size[1]),
          anchor: new google.maps.Point(userIcon.anchor[0], userIcon.anchor[1]),
        },
      });

      userCircleRef.current = new google.maps.Circle({
        map,
        center: pos,
        radius: 350,
        fillColor: "#B8332A",
        fillOpacity: 0.14,
        strokeColor: "#B8332A",
        strokeOpacity: 0.5,
        strokeWeight: 1.5,
      });
    } else {
      userMarkerRef.current.setPosition(pos);
      if (userCircleRef.current) userCircleRef.current.setCenter(pos);
    }

    if (isFollowing) {
      map.panTo(pos);
    }
  }, [userLocation, isFollowing]);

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
    <div className="relative w-full h-full min-h-[500px] overflow-hidden rounded-[12px] bg-[#EFE9DF] border border-[rgba(31,27,22,0.1)]">
      <div ref={mapContainerRef} className="w-full h-full min-h-[500px]" />

      {/* Live Google Places Search (India) — responsive across mobile, tablet & desktop */}
      <div className="flex items-center absolute top-15 sm:top-3 left-3 right-3 sm:left-auto sm:right-14 z-10 sm:w-72 bg-[#FFFFFF]/96 backdrop-blur-sm border border-[#0E4D52]/25 rounded-[10px] shadow-[0_8px_20px_rgba(14,77,82,0.14)] px-3 h-9.5">
        <Search className="w-3.5 h-3.5 text-[#0E4D52] shrink-0 mr-2" strokeWidth={1.7} />
        <input
          ref={searchInputRef}
          type="text"
          aria-label="Search any street, colony, or landmark in India"
          placeholder="Search street, colony, or city..."
          className="w-full bg-transparent text-[12.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none"
        />
      </div>

      {/* Map Mode & Live Traffic Switcher */}
      <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 max-w-[calc(100%-1.5rem)] overflow-x-auto flex items-center gap-1 bg-[#FFFFFF]/96 backdrop-blur-sm border border-[#0E4D52]/20 p-1 rounded-[10px] shadow-[0_8px_24px_rgba(14,77,82,0.12)]">
        <button
          type="button"
          onClick={() => handleSwitchTheme("clear")}
          className={`flex items-center gap-1.5 h-7.5 px-2.5 rounded-[6px] text-[12px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
            activeTheme === "clear"
              ? "bg-[#0E4D52] text-[#FFFFFF]"
              : "text-[#5E554A] hover:text-[#0E4D52]"
          }`}
          title="Live Clear street, house & building view"
        >
          <Home className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Live Clear</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTheme("standard")}
          className={`flex items-center gap-1.5 h-7.5 px-2.5 rounded-[6px] text-[12px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
            activeTheme === "standard"
              ? "bg-[#0E4D52] text-[#FFFFFF]"
              : "text-[#5E554A] hover:text-[#0E4D52]"
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Roadmap</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTheme("dark")}
          className={`flex items-center gap-1.5 h-7.5 px-2.5 rounded-[6px] text-[12px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
            activeTheme === "dark"
              ? "bg-[#0E4D52] text-[#FFFFFF]"
              : "text-[#5E554A] hover:text-[#0E4D52]"
          }`}
        >
          <Compass className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Night</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTheme("satellite")}
          className={`flex items-center gap-1.5 h-7.5 px-2.5 rounded-[6px] text-[12px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
            activeTheme === "satellite"
              ? "bg-[#0E4D52] text-[#FFFFFF]"
              : "text-[#5E554A] hover:text-[#0E4D52]"
          }`}
          title="Aerial 3D houses & satellite view"
        >
          <Satellite className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Satellite 3D</span>
        </button>

        <span className="h-4 w-px bg-[rgba(31,27,22,0.12)] mx-0.5 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={handleToggleTraffic}
          className={`flex items-center gap-1.5 h-7.5 px-2.5 rounded-[6px] text-[12px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
            showTraffic
              ? "bg-[#15803D] text-[#FFFFFF]"
              : "text-[#5E554A] hover:text-[#15803D]"
          }`}
          title="Toggle live Google Maps traffic overlay"
        >
          <Car className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Traffic</span>
        </button>
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-[#F7F4EE]/90 backdrop-blur-sm flex flex-col items-center justify-center z-20 text-[#5E554A]">
          <RefreshCw className="w-6 h-6 text-[#B8332A] animate-spin mb-3" strokeWidth={1.5} />
          <p className="text-[14px] font-medium text-[#1F1B16]">Loading Google Maps</p>
          <p className="text-[12px] text-[#6E655A] mt-1">Initializing safety corridor layers</p>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 bg-[#FDFBF7]/95 flex flex-col items-center justify-center z-30 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-[#B8332A] mb-3" strokeWidth={1.5} />
          <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1.5">
            Unable to initialize map
          </h3>
          <p className="text-[13.5px] text-[#5E554A] max-w-md mb-4">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 h-9 px-4 bg-[#1F1B16] hover:bg-[#332D25] text-[#FDFBF7] text-[13px] font-medium rounded-[8px] transition-[background-color] duration-150 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Reload page</span>
          </button>
        </div>
      )}
    </div>
  );
}

function markerIconAnchor(icon: { anchor: [number, number] }) {
  return icon.anchor[1];
}
