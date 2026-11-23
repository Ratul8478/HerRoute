import type {
  WeatherHotspot,
  WeatherSurvivalRule,
  WeatherRiskAssessmentInput,
  WeatherRiskScoreResult,
} from "./types";

export const WEATHER_HOTSPOTS: WeatherHotspot[] = [
  {
    id: "mumbai-milan-subway",
    region: "Mumbai MMR",
    state: "Maharashtra",
    locationName: "Milan Subway & Hindmata (Santacruz - Parel)",
    hazardType: "monsoon_flood",
    typicalSeason: "Monsoon (June – September)",
    alertLevel: "orange",
    criticalVulnerability:
      "Rapid subterranean waterlogging exceeding 4 to 6 feet in under 30 minutes of heavy downpour. Cabs and autos stall out, creating dark unlit bottlenecks with non-functional vehicle electronics.",
    soloFemaleAdvice:
      "Never allow an auto or cab driver to enter Milan Subway or Hindmata when water level touches the curb. Insist on the Gokhale Bridge or Western Express Flyover alternative.",
    alternativeSafeRoute:
      "Use elevated flyovers (Western Express Highway / Lalbaug Flyover) or switch to Western Railway elevated suburban trains if tracks are clear.",
    emergencyHelpline: "1916 (BMC Disaster Management) / 112",
  },
  {
    id: "delhi-minto-bridge",
    region: "Delhi NCR",
    state: "Delhi",
    locationName: "Minto Bridge Underpass & Pul Prahladpur",
    hazardType: "monsoon_flood",
    typicalSeason: "Monsoon (July – September)",
    alertLevel: "orange",
    criticalVulnerability:
      "Deep underpass submergence capable of submerging city buses. Flash water accumulation cuts off Connaught Place from New Delhi Railway Station (NDLS).",
    soloFemaleAdvice:
      "Avoid all late-night cab transits passing through Minto Bridge during rain. Walk via the Connaught Place outer circle or take the Delhi Metro Yellow Line underground.",
    alternativeSafeRoute:
      "Delhi Metro underground lines (Yellow/Blue) operate uninterrupted irrespective of surface street flooding.",
    emergencyHelpline: "1077 (Delhi Disaster Control) / 112",
  },
  {
    id: "yamuna-expressway-fog",
    region: "Northern Plains",
    state: "Uttar Pradesh",
    locationName: "Yamuna Expressway (Greater Noida to Agra)",
    hazardType: "dense_fog",
    typicalSeason: "Winter (December – January)",
    alertLevel: "red",
    criticalVulnerability:
      "Zero-visibility smog and dense radiation fog ('Kohra') creating catastrophic multi-vehicle pileups. Vehicles stranded on highway shoulders face severe collision risk and isolation.",
    soloFemaleAdvice:
      "Do not board late-night sleeper buses or private cabs during IMD dense fog alerts. Opt for daytime Vande Bharat Express or Gatimaan Express train travel to Agra.",
    alternativeSafeRoute:
      "Indian Railways electrified express trains with Fog PASS GPS safety devices installed on locomotives.",
    emergencyHelpline: "1033 (NHAI Emergency) / 1800-102-7777 (YEIDA Expressway)",
  },
  {
    id: "bengaluru-outer-ring-road",
    region: "Bengaluru",
    state: "Karnataka",
    locationName: "Outer Ring Road (Bellandur - Ecospace - Silk Board)",
    hazardType: "monsoon_flood",
    typicalSeason: "Monsoon (August – October)",
    alertLevel: "orange",
    criticalVulnerability:
      "Bellandur Lake overflow and stormwater drain breaches. Gridlock locks thousands of female tech commuters in unmoving vehicles for 4–6 hours in dark, unlit service roads.",
    soloFemaleAdvice:
      "If stranded on ORR after 8 PM, stay inside verified tech park lobbies (Ecospace/Cessna) rather than waiting inside an auto or attempting to walk through knee-deep murky water.",
    alternativeSafeRoute:
      "Namma Metro Purple Line connection or major elevated arterial corridors.",
    emergencyHelpline: "1533 (BBMP Control Room) / 112",
  },
  {
    id: "himachal-nh3-mandi",
    region: "Himachal Pradesh",
    state: "Himachal Pradesh",
    locationName: "NH-3 Mandi – Pandoh – Kullu – Manali Highway",
    hazardType: "landslide_ghat",
    typicalSeason: "Monsoon (July – September)",
    alertLevel: "red",
    criticalVulnerability:
      "Severe cloudbursts triggering falling boulders, mountain slope mudslides, and Beas river overflows. Overnight highway blockages without cellular connectivity or food/water for miles.",
    soloFemaleAdvice:
      "Enforce an absolute 5:00 PM sunset curfew on mountain roads. Never take private night taxis through ghats during active rainfall; wait overnight in town hotels with landline/Wi-Fi.",
    alternativeSafeRoute:
      "Stay in municipal district headquarters (Mandi / Bilaspur) until HP Police issues highway all-clear notices.",
    emergencyHelpline: "1070 (Himachal State Disaster) / 1077 (District)",
  },
  {
    id: "kerala-wayanad-churam",
    region: "Western Ghats",
    state: "Kerala",
    locationName: "Wayanad Thamarassery Churam (Kozhikode – Wayanad)",
    hazardType: "landslide_ghat",
    typicalSeason: "Monsoon (June – August)",
    alertLevel: "orange",
    criticalVulnerability:
      "9 sharp hairpin curves vulnerable to mudslides, fallen trees, and blinding thick mist. Narrow single-lane bottlenecks can strand vehicles precariously on cliff edges.",
    soloFemaleAdvice:
      "Travel exclusively during mid-day (10:00 AM – 3:00 PM) by state KSRTC buses which have experienced mountain drivers and priority clearance.",
    alternativeSafeRoute:
      "Kuttyadi Churam alternative pass if Thamarassery Churam is blocked by Kerala Police.",
    emergencyHelpline: "1077 (Kerala SDMA) / 112",
  },
  {
    id: "chennai-velachery-coastal",
    region: "Chennai Coastal",
    state: "Tamil Nadu",
    locationName: "Velachery – Pallikaranai – OMR IT Corridor",
    hazardType: "cyclone_coastal",
    typicalSeason: "Northeast Monsoon / Cyclone (October – December)",
    alertLevel: "red",
    criticalVulnerability:
      "Low-lying wetland overflow with waist-deep storm surges, power grid shutdowns, and total cellular blackout during severe cyclonic storms (e.g. Michaung class).",
    soloFemaleAdvice:
      "Relocate to upper floor accommodations in central Chennai before cyclone landfall. Keep 2 fully charged 20,000mAh power banks and offline maps downloaded.",
    alternativeSafeRoute:
      "Elevated Chennai MRTS railway corridor or arterial Anna Salai.",
    emergencyHelpline: "1913 (Greater Chennai Corp) / 112",
  },
];

export const WEATHER_SURVIVAL_RULES: WeatherSurvivalRule[] = [
  {
    id: "rule-power-windows",
    title: "The 2-Inch Electric Window Rule",
    scenario: "Cabs/Cars Entering Waterlogged Roads in Monsoon",
    rule: "Immediately roll both rear windows down at least 2 inches before entering any street with standing water.",
    rationale:
      "If the engine cuts out and water submerges the exhaust/battery, automotive electronics short-circuit instantly. Water pressure on the outside door makes it mechanically impossible to open, trapping occupants inside.",
    urgency: "critical",
  },
  {
    id: "rule-mountain-sunset-curfew",
    title: "Strict 5:00 PM Mountain Curfew",
    scenario: "Solo Travel in Himachal, Uttarakhand, or Western Ghats",
    rule: "Never begin or continue mountain ghat road journeys after 5:00 PM during the monsoon season.",
    rationale:
      "Falling boulders and hillside earth slips cannot be detected in headlights until too late. Road clearing JCB machinery suspends night operations, leaving solo women stranded in pitch-dark forest passes without cell towers.",
    urgency: "critical",
  },
  {
    id: "rule-auto-rickshaw-water",
    title: "Immediate Three-Wheeler Evacuation",
    scenario: "Riding an Auto-Rickshaw Through Rising Water",
    rule: "If water level reaches the auto floorboard (approx. 8 inches), instruct driver to stop and evacuate immediately to higher ground.",
    rationale:
      "Auto-rickshaws lack closed doors and have an extremely light chassis. Fast-moving stormwater currents exceeding 10 inches can easily destabilize and overturn an auto.",
    urgency: "critical",
  },
  {
    id: "rule-dense-fog-shoulder",
    title: "The Highway Shoulder Avoidance Rule",
    scenario: "Dense Fog on Northern Expressways (Yamuna, KMP, NH-44)",
    rule: "Never allow a driver to pull over onto the highway shoulder during zero-visibility fog; navigate to an illuminated toll plaza or fuel plaza.",
    rationale:
      "Speeding rear-end trucks use highway road markers for navigation and frequently crush vehicles stopped on dark shoulders. Lit toll plazas provide police presence, lighting, and shelter.",
    urgency: "warning",
  },
  {
    id: "rule-cold-battery-drain",
    title: "Battery Cold Shock Protection",
    scenario: "High-Altitude Winter Travel (Ladakh, Spiti, Kashmir)",
    rule: "Store power banks and smartphones in an interior pocket close to body heat inside a sealed waterproof pouch.",
    rationale:
      "Sub-zero temperatures reduce lithium-ion chemical reactions, plummeting a 90% charge to 0% in under 15 minutes. Body heat maintains optimal cell temperature for emergency SOS signaling.",
    urgency: "warning",
  },
];

export const DISASTER_HELPLINES = [
  { name: "NDRF National Disaster Helpline", number: "1078", desc: "Flood evacuation, landslide search & rescue" },
  { name: "National Highway Authority (NHAI)", number: "1033", desc: "Highway breakdown, ambulance & patrol" },
  { name: "Rail Madad (Indian Railways)", number: "139", desc: "Train status, flood diversion & passenger security" },
  { name: "National Emergency Hub", number: "112", desc: "Police, Fire, Ambulance & Women's Helpdesk" },
  { name: "Central Water Commission (CWC)", number: "011-26106523", desc: "Official river basin flood monitoring" },
];

/**
 * Calculates a tactical risk score (0-100) based on real-world transit factors in India.
 */
export function calculateWeatherTransitRisk(
  input: WeatherRiskAssessmentInput
): WeatherRiskScoreResult {
  let score = 20; // Base baseline
  const mitigations: string[] = [];
  let primaryWarning = "Conditions are generally manageable with standard vigilance.";

  // Hazard Type weighting
  if (input.hazardType === "monsoon_flood") {
    score += 35;
    primaryWarning = "Monsoon flooding presents severe vehicle stalling and dark unlit detour risks.";
    mitigations.push("Roll down cab windows 2 inches before entering standing water.");
    mitigations.push("Avoid subways and low-lying railway underpasses completely.");
  } else if (input.hazardType === "landslide_ghat") {
    score += 40;
    primaryWarning = "Mountain landslide alerts indicate high risk of falling shale and isolated overnight road closures.";
    mitigations.push("Strictly avoid night mountain transit after 5:00 PM.");
    mitigations.push("Prefer state-run transport buses over private cabs for mountain passes.");
  } else if (input.hazardType === "dense_fog") {
    score += 30;
    primaryWarning = "Dense fog drops expressway visibility to near-zero, drastically increasing collision probability.";
    mitigations.push("Postpone highway road journeys; take electrified trains equipped with Fog-PASS.");
    mitigations.push("Never park on highway shoulders; stay at illuminated toll plazas.");
  } else if (input.hazardType === "cyclone_coastal") {
    score += 45;
    primaryWarning = "Cyclonic storm surge threatens power grid collapse, tree falls, and mobile tower blackouts.";
    mitigations.push("Stay indoors in concrete multi-story buildings above ground floor.");
    mitigations.push("Fully charge dual power banks and store in sealed waterproof bags.");
  }

  // Transit Mode weighting
  if (input.transitMode === "auto_rickshaw") {
    score += 25;
    mitigations.push("Open auto-rickshaws have zero flood protection; abandon vehicle if water touches floorboard.");
  } else if (input.transitMode === "walking") {
    score += 30;
    mitigations.push("Do not wade through flooded streets; open manholes and electrocution hazards from downed wires are invisible.");
  } else if (input.transitMode === "night_bus") {
    score += 20;
    mitigations.push("Verify bus tracking with family; ensure seat is located close to the driver/conductor.");
  } else if (input.transitMode === "metro_train") {
    score -= 20; // Underground / elevated metro is much safer
    mitigations.push("Metro is the safest transit mode during heavy rainfall.");
  }

  // Time of Day weighting
  if (input.timeOfDay === "late_night") {
    score += 25;
    mitigations.push("Late-night hours multiply emergency response delays during extreme weather.");
  } else if (input.timeOfDay === "early_morning" && input.hazardType === "dense_fog") {
    score += 20;
    mitigations.push("Early morning fog peaks between 4:00 AM and 8:30 AM.");
  }

  // Solo traveler factor
  if (!input.hasCompanion) {
    score += 10;
    mitigations.push("Activate HerRoute Live Guardian GPS tracking and notify trusted contacts before departure.");
  }

  // Constrain between 5 and 100
  const finalScore = Math.min(Math.max(score, 5), 100);

  let riskTier: "low" | "moderate" | "high" | "critical" = "low";
  if (finalScore >= 80) riskTier = "critical";
  else if (finalScore >= 60) riskTier = "high";
  else if (finalScore >= 40) riskTier = "moderate";

  return {
    score: finalScore,
    riskTier,
    primaryWarning,
    mitigationSteps: mitigations,
  };
}
