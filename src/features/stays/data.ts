/**
 * HerRoute — Accommodation Security & Room Inspection Database
 * Authoritative security protocols for solo female travelers in hotels, guest houses, and hostels
 */

import type { RoomAuditItem, DetectionTechnique, HotelSelectionRule } from "./types";

export const ROOM_AUDIT_ITEMS: RoomAuditItem[] = [
  {
    id: "internal-deadbolt",
    category: "locks_doors",
    title: "Secondary Internal Deadbolt or Swing Bar Latch",
    action: "Engage the mechanical manual latch from inside the room. Ensure it cannot be released from outside even with a staff master keycard.",
    failureRisk: "Hotel staff or unauthorized keycard holders can enter while you are asleep.",
    weight: 15,
    isMandatory: true,
  },
  {
    id: "window-balcony-locks",
    category: "locks_doors",
    title: "Window & Balcony Sliders Fully Latched",
    action: "Physically pull every window frame and balcony sliding door. Verify that lock levers engage firmly with no play.",
    failureRisk: "Intruders can access your room from adjoining balconies, drainpipes, or terrace ledges.",
    weight: 15,
    isMandatory: true,
  },
  {
    id: "peephole-integrity",
    category: "privacy_surveillance",
    title: "Peephole Direction & Cover Verification",
    action: "Look through the door peephole from inside: vision should be clear. If loose, distorted, or missing a cover, tape a small paper over it.",
    failureRisk: "Reverse-peephole viewer tools allow outsiders to look directly into your private room from the corridor.",
    weight: 10,
    isMandatory: false,
  },
  {
    id: "mirror-gap-test",
    category: "privacy_surveillance",
    title: "Two-Way Mirror Fingernail Reflection Gap",
    action: "Place your fingernail flat against the mirror surface in the bathroom and bedroom. Check if there is a real physical gap between nail and reflection.",
    failureRisk: "Two-way observation mirrors allow voyeurs or cameras to observe you from an adjacent service cavity.",
    weight: 10,
    isMandatory: true,
  },
  {
    id: "ir-camera-scan",
    category: "privacy_surveillance",
    title: "Infrared Night-Vision Lens Scan (Dark Room)",
    action: "Turn off all lights. Open your phone camera and slowly pan around smoke detectors, television frames, AC vents, and power outlets.",
    failureRisk: "Undetected micro-lenses or pinhole cameras recording private spaces.",
    weight: 15,
    isMandatory: true,
  },
  {
    id: "suspicious-adapters",
    category: "privacy_surveillance",
    title: "Inspection of Bedside Power Outlets & Clocks",
    action: "Examine any unusual USB multi-chargers, digital alarm clocks, or smoke detectors pointing directly towards the bed or shower.",
    failureRisk: "Commercial covert spy cams are frequently disguised inside USB chargers and digital clocks.",
    weight: 10,
    isMandatory: false,
  },
  {
    id: "desk-phone-connection",
    category: "facilities_communication",
    title: "Direct Intercom to Front Desk & Emergency 112",
    action: "Pick up the room telephone and verify active dial tone. Confirm the direct button for Reception/Security and verify mobile signal strength.",
    failureRisk: "Inability to call for immediate assistance if an intruder attempts to force the door.",
    weight: 10,
    isMandatory: true,
  },
  {
    id: "fire-exit-route",
    category: "facilities_communication",
    title: "Physical Count of Doors to Nearest Fire Staircase",
    action: "Step out into the corridor and count the exact number of doors between your room and the emergency fire staircase.",
    failureRisk: "In smoke or power outage, visibility is zero; counting doors by touch ensures safe evacuation.",
    weight: 5,
    isMandatory: false,
  },
  {
    id: "discreet-checkin",
    category: "staff_procedures",
    title: "Staff Discretion: Room Number Kept Private",
    action: "Verify that the front desk receptionist pointed to your room number on paper rather than announcing it aloud in the lobby.",
    failureRisk: "Other lobby visitors or cab drivers overhear your exact room number and know you are a solo traveler.",
    weight: 5,
    isMandatory: false,
  },
  {
    id: "portable-door-wedge",
    category: "locks_doors",
    title: "Deploy Rubber Door Wedge or Portable Travel Lock",
    action: "Kick a heavy-duty rubber door wedge firmly under the door leaf from inside before retiring for the night.",
    failureRisk: "Physical forced entry becomes impossible from outside even if lock is picked or kicked.",
    weight: 5,
    isMandatory: false,
  },
];

export const DETECTION_TECHNIQUES: DetectionTechnique[] = [
  {
    id: "phone-ir-scan",
    threatType: "infrared_night_vision",
    title: "Smartphone Infrared Night-Vision Camera Sweep",
    equipmentNeeded: "Your smartphone camera (front-facing camera works best as it lacks IR optical filter)",
    stepByStep: [
      "Turn off all room lights and close curtains so the room is completely pitch black.",
      "Open your smartphone camera (test it first by pointing a TV remote at it while pressing buttons; you should see a bright flickering purple/white light).",
      "Slowly pan your phone camera around the room, focusing on smoke alarms, digital alarm clocks, AC vents, and wall art.",
      "Look for any glowing purple, bright blue, or flickering white dots on your screen that are invisible to the naked eye.",
    ],
    redFlagSign: "A bright pulsating purple or white pinpoint of light appearing on your phone screen in total darkness.",
    safeSign: "The camera screen remains pitch black with zero illuminated pinpoints.",
  },
  {
    id: "flashlight-lens-glint",
    threatType: "hidden_pinhole_camera",
    title: "Flashlight Lens Glint Optical Reflection Sweep",
    equipmentNeeded: "Your phone's LED flashlight and a small paper tube or your fist",
    stepByStep: [
      "Turn off all room lights.",
      "Hold your phone flashlight right beside your eye at eye level (so light travels directly along your line of sight).",
      "Slowly shine the beam across screw heads, power sockets, smoke detectors, and bathroom shower heads from multiple angles.",
      "Because all camera lenses are curved glass, they reflect light back at the exact angle of arrival (retro-reflection).",
    ],
    redFlagSign: "A distinct circular blueish, greenish, or reddish glint of curved glass reflecting directly back into your eye.",
    safeSign: "Flat diffuse surface reflection without any circular glass glint.",
  },
  {
    id: "mirror-gap-test",
    threatType: "two_way_mirror",
    title: "The Fingernail Reflection Gap Test for Mirrors",
    equipmentNeeded: "Your fingertip",
    stepByStep: [
      "Place the tip of your fingernail directly against the glass surface of the mirror.",
      "Observe the reflection of your fingernail closely from an angle.",
      "On a genuine standard mirror, the reflective silvering is behind a layer of glass, leaving a visible gap (~3-5mm) between your real nail and the reflected nail.",
      "On a two-way observation mirror, the reflective coating is on the front surface.",
    ],
    redFlagSign: "Zero gap — the tip of your real fingernail directly touches its own reflection with no glass space in between.",
    safeSign: "A clear, unmistakable gap of several millimeters between your real fingernail and the reflected image.",
  },
  {
    id: "peephole-fish-eye",
    threatType: "compromised_peephole",
    title: "Peephole Direction & Tamper Verification",
    equipmentNeeded: "Visual inspection and adhesive paper/tape",
    stepByStep: [
      "Look into the peephole from inside your room. You should have a wide fish-eye panoramic view of the outer hallway.",
      "If the image appears tiny or inverted, or if you can see through it clearly from outside, the lens is installed backwards or has a reverse-viewer attached.",
      "Always cover the inside peephole with a piece of paper, band-aid, or sticky note when not looking out.",
    ],
    redFlagSign: "Peephole is loose, inverted, shows light through from outside, or lacks an internal cover flap.",
    safeSign: "Tight barrel fit, wide clear outer corridor view, covered internally with tape or privacy shutter.",
  },
];

export const HOTEL_SELECTION_RULES: HotelSelectionRule[] = [
  {
    id: "floor-selection",
    title: "Request Floors 2 to 4 (The Safety Zone)",
    rule: "Never accept ground floor rooms with direct street or rear-alley accessible windows. Request a room located between the 2nd and 4th floors.",
    rationale: "Ground floor rooms are most susceptible to forced entry; above the 4th floor, standard municipal fire truck rescue ladders cannot reach your window in an emergency.",
    importance: "essential",
  },
  {
    id: "elevator-proximity",
    title: "Proximity to Central Elevator Well",
    rule: "Choose rooms located near the central elevator lobby rather than isolated dead-end corridor extremities.",
    rationale: "Dead-end corridor wings have minimal foot traffic and lack CCTV coverage in budget guest houses, whereas central lobbies have continuous visibility.",
    importance: "recommended",
  },
  {
    id: "reception-desk-protocol",
    title: "Insist on Written Room Number Assignment",
    rule: "If a receptionist calls out your room number aloud in a crowded lobby, politely ask for a different room and request that they write the room number down silently.",
    rationale: "Prevents loiterers, drivers, or strangers in the lobby from knowing exactly which door belongs to an unaccompanied woman traveler.",
    importance: "essential",
  },
  {
    id: "room-service-protocol",
    title: "Never Open the Door for Unsolicited Staff",
    rule: "Never open your hotel door for unannounced maintenance or room service. Always call the front desk to verify if staff was actually dispatched to your room.",
    rationale: "Fake maintenance staff is a well-documented pretext used by unauthorized individuals to gain room entry.",
    importance: "essential",
  },
];
