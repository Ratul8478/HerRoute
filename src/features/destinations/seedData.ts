import type { DestinationDetail } from "./types";
import { VERIFIED_SAFETY_RESOURCES } from "@/features/map/seedData";

export const CURATED_DESTINATIONS: DestinationDetail[] = [
  // 1. Rajasthan
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Jaipur",
    slug: "jaipur",
    state: "Rajasthan",
    region: "West",
    country: "India",
    latitude: 26.9124,
    longitude: 75.7873,
    overviewText:
      "The Pink City. Premier solo female travel corridor in Rajasthan with heavy tourist police presence around MI Road, C-Scheme, and Hawa Mahal. Reliable pre-paid auto booths at Jaipur Junction.",
    safetyScore: 8.7,
    nightLightingScore: 8.1,
    soloTravelRating: 9.0,
    transitReliability: 8.6,
    verifiedResourcesCount: 3,
    lastVerifiedAt: "2026-03-01T10:00:00Z",
    curatedTips: [
      {
        title: "Pre-paid Auto Booths",
        category: "transport",
        description: "Always hire autos from the Jaipur Police prepaid booths located right outside Jaipur Junction Railway Station Platform 1."
      },
      {
        title: "C-Scheme & MI Road Cafes",
        category: "night_safety",
        description: "C-Scheme and MI Road feature well-lit streets, abundant boutique cafes, and active family crowds until 23:00."
      },
      {
        title: "Fort Transits Before Sunset",
        category: "general",
        description: "Plan visits to Nahargarh Fort and Jaigarh Fort during daylight hours; mountain access roads lack lighting after sunset."
      }
    ],
    emergencyContacts: [
      { name: "Jaipur Police Control Room", number: "112", description: "24/7 National Emergency Unified Number" },
      { name: "Rajasthan Women Helpline", number: "1090", description: "Toll-free dedicated women grievance cell" },
      { name: "Jaipur Tourist Police Assistance", number: "0141-2741122", description: "Dedicated tourist security bureau" }
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "11111111-1111-1111-1111-111111111111"
    ),
    sources: [
      {
        name: "Rajasthan Police Tourist Assistance Guidelines",
        url: "https://police.rajasthan.gov.in",
        publishedAt: "2024-01-15"
      }
    ]
  },

  // 2. Karnataka
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Bengaluru",
    slug: "bengaluru",
    state: "Karnataka",
    region: "South",
    country: "India",
    latitude: 12.9716,
    longitude: 77.5946,
    overviewText:
      "India's technology capital. Indiranagar, Koramangala, and Church Street offer continuous commercial activity, CCTV surveillance, and the clean, secure Namma Metro with dedicated women's coaches.",
    safetyScore: 8.9,
    nightLightingScore: 8.8,
    soloTravelRating: 9.2,
    transitReliability: 8.9,
    verifiedResourcesCount: 3,
    lastVerifiedAt: "2026-03-05T12:00:00Z",
    curatedTips: [
      {
        title: "Namma Metro Front Coach",
        category: "transport",
        description: "The first coach of every Namma Metro train is reserved exclusively for women and monitored by security guards."
      },
      {
        title: "Parihar Van & Suraksha App",
        category: "night_safety",
        description: "Bengaluru City Police Parihar safety vans actively patrol Church Street, MG Road, and 100ft Road Indiranagar."
      },
      {
        title: "App-Based Ride Verification",
        category: "transport",
        description: "For airport travel at night, use authorized airport taxi bays with license plate verification at Kempegowda T1/T2."
      }
    ],
    emergencyContacts: [
      { name: "Bengaluru Police Emergency", number: "112", description: "24/7 Rapid Response Dispatch" },
      { name: "Parihar Women Help Desk", number: "080-22943225", description: "Police Commissioner Office Helpline" },
      { name: "Namma Metro Helpline", number: "080-25191091", description: "Transit safety and lost & found assistance" }
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "22222222-2222-2222-2222-222222222222"
    ),
    sources: [
      {
        name: "Bengaluru City Police Safety Guidelines",
        url: "https://bcp.karnataka.gov.in",
        publishedAt: "2024-03-01"
      }
    ]
  },

  // 3. Maharashtra
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Mumbai",
    slug: "mumbai",
    state: "Maharashtra",
    region: "West",
    country: "India",
    latitude: 19.0760,
    longitude: 72.8777,
    overviewText:
      "The city that never sleeps. Exceptional public transit footfall, round-the-clock black-and-yellow metered cabs, and heavily patrolled seaside promenades at Bandra Bandstand, Colaba, and Marine Drive.",
    safetyScore: 9.3,
    nightLightingScore: 9.2,
    soloTravelRating: 9.5,
    transitReliability: 9.4,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-10T15:00:00Z",
    curatedTips: [
      {
        title: "Metered Kaali-Peeli Cabs",
        category: "transport",
        description: "Mumbai taxis strictly operate on calibrated electronic meters. Drivers rarely refuse destinations compared to other metros."
      },
      {
        title: "Railway Women's Compartments",
        category: "transport",
        description: "Look for green and yellow striped coach markings on Western and Central suburban trains; armed RPF personnel escort night services."
      },
      {
        title: "Promenade Late-Night Walks",
        category: "night_safety",
        description: "Carter Road and Marine Drive are well-lit and vibrant with families and runners until 01:00 AM."
      }
    ],
    emergencyContacts: [
      { name: "Mumbai Police Control Room", number: "112", description: "Immediate Police Response" },
      { name: "Mumbai Women Helpline", number: "103", description: "Nirbhaya Special Women Security Cell" },
      { name: "Government Railway Police (GRP)", number: "1512", description: "Suburban train network safety helpline" }
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "33333333-3333-3333-3333-333333333333"
    ),
    sources: [
      {
        name: "Mumbai Police Nirbhaya Squad Directives",
        url: "https://mumbaipolice.gov.in",
        publishedAt: "2024-02-10"
      }
    ]
  },

  // 4. Delhi (NCT) / Union Territory
  {
    id: "44444444-4444-4444-4444-444444444444",
    name: "New Delhi",
    slug: "new-delhi",
    state: "Delhi (NCT)",
    region: "Union Territory",
    country: "India",
    latitude: 28.6139,
    longitude: 77.2090,
    overviewText:
      "Capital territory featuring world-class Delhi Metro connectivity. Safe, bustling hubs include Connaught Place, Hauz Khas Village, Saket District Centre, and Khan Market.",
    safetyScore: 8.0,
    nightLightingScore: 8.2,
    soloTravelRating: 7.9,
    transitReliability: 9.1,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-08T09:00:00Z",
    curatedTips: [
      {
        title: "Delhi Metro Reserved Coach",
        category: "transport",
        description: "The first coach of every train in moving direction is strictly reserved for women with strict penalties for unauthorized entry."
      },
      {
        title: "Night Transit Strategy",
        category: "night_safety",
        description: "After 21:30, prefer app-based verified cabs (Uber/Ola with PIN verification) or metro transits rather than flagging unverified autos."
      },
      {
        title: "Connaught Place Inner Circle",
        category: "general",
        description: "CP Inner Circle and Janpath maintain continuous police PCR vans and CCTV coverage."
      }
    ],
    emergencyContacts: [
      { name: "Delhi Emergency", number: "112", description: "All Emergency Integrated Dispatch" },
      { name: "Delhi Police Women Helpline", number: "1091", description: "SPUWAC 24/7 dedicated assistance" },
      { name: "Delhi Metro CISF Helpline", number: "155370", description: "Metro station and onboard security" }
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "44444444-4444-4444-4444-444444444444"
    ),
    sources: [
      {
        name: "Delhi Police SPUWAC Safety Portal",
        url: "https://spuwac.delhipolice.gov.in",
        publishedAt: "2024-01-20"
      }
    ]
  },

  // 5. Himachal Pradesh
  {
    id: "55555555-5555-5555-5555-555555555555",
    name: "Manali",
    slug: "manali",
    state: "Himachal Pradesh",
    region: "North",
    country: "India",
    latitude: 32.2396,
    longitude: 77.1887,
    overviewText:
      "Serene Himalayan backpacking gateway in the Kullu Valley. High community cohesion, active tourism police in Old Manali and Mall Road, and respected local homestays.",
    safetyScore: 9.1,
    nightLightingScore: 7.8,
    soloTravelRating: 9.3,
    transitReliability: 8.2,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-02T16:00:00Z",
    curatedTips: [
      {
        title: "Authorized Mountain Cabs",
        category: "transport",
        description: "Always book mountain excursions and Solang transits through the HPTDC Taxi Union at Mall Road."
      },
      {
        title: "Mountain Trail Daylight Rule",
        category: "general",
        description: "Complete all trekking routes (Jogini Waterfall, Lama Dugh) and return to the main road at least 1 hour before sundown."
      },
      {
        title: "Homestay Host Check-ins",
        category: "accommodation",
        description: "Old Manali homestay owners maintain close ties with the local tourism panchayat and provide reliable local drivers."
      }
    ],
    emergencyContacts: [
      { name: "Manali Emergency", number: "112", description: "Kullu District Emergency Services" },
      { name: "Tourism Police Station Manali", number: "01902-252322", description: "Mall Road tourist desk" },
      { name: "Himachal Disaster Management", number: "1077", description: "Weather and mountain route clearance" }
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "55555555-5555-5555-5555-555555555555"
    ),
    sources: [
      {
        name: "Himachal Tourism Safety Advisory",
        url: "https://himachaltourism.gov.in",
        publishedAt: "2024-04-05"
      }
    ]
  },

  // 6. Andhra Pradesh
  {
    id: "in-ap-visakhapatnam",
    name: "Visakhapatnam",
    slug: "visakhapatnam",
    state: "Andhra Pradesh",
    region: "South",
    country: "India",
    latitude: 17.6868,
    longitude: 83.2185,
    overviewText:
      "Coastal Jewel of Andhra. Clean beaches, RK Beach promenade with continuous Disha Police patrolling, and well-lit bus networks (APSRTC).",
    safetyScore: 8.8,
    nightLightingScore: 8.5,
    soloTravelRating: 8.9,
    transitReliability: 8.7,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T10:00:00Z",
    curatedTips: [
      { title: "Disha Police SOS App", category: "transport", description: "Download the AP Disha App for 1-tap SOS connected to local PCR vans." },
      { title: "RK Beach Evening Patrol", category: "night_safety", description: "Beach road is actively patrolled until 22:30 with dedicated women help booths." },
      { title: "Kailasagiri Ropeway Transit", category: "general", description: "Use authorized AP Tourism cable car transits during daylight." }
    ],
    emergencyContacts: [
      { name: "AP Emergency Dispatch", number: "112", description: "24/7 Unified Service" },
      { name: "Disha Women Police Desk", number: "181", description: "Dedicated State Women Response" }
    ],
    verifiedResources: [],
    sources: [{ name: "AP Police Disha Portal", url: "https://police.app.gov.in", publishedAt: "2024-01-10" }]
  },

  // 7. Arunachal Pradesh
  {
    id: "in-ar-tawang",
    name: "Tawang",
    slug: "tawang",
    state: "Arunachal Pradesh",
    region: "North-East",
    country: "India",
    latitude: 27.5861,
    longitude: 91.8594,
    overviewText:
      "High-altitude Himalayan Buddhist sanctuary. Exceptionally low crime rate, hospitable Monpa community, and respectful monastery environments.",
    safetyScore: 9.4,
    nightLightingScore: 7.2,
    soloTravelRating: 9.1,
    transitReliability: 7.8,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-11T11:00:00Z",
    curatedTips: [
      { title: "Inner Line Permit (ILP)", category: "general", description: "Carry physical copies of your Inner Line Permit (ILP) required for all Indian tourists." },
      { title: "Sela Pass Weather Check", category: "transport", description: "Cross Sela Pass before 14:00 to avoid sudden snow or fog." },
      { title: "Homestay Culture", category: "accommodation", description: "Monpa family homestays in Tawang and Dirang offer safe, family-supervised environments." }
    ],
    emergencyContacts: [
      { name: "Tawang Police Station", number: "112", description: "Local Emergency" },
      { name: "Arunachal Tourist Helpdesk", number: "181", description: "Tourism Assistance" }
    ],
    verifiedResources: [],
    sources: [{ name: "Arunachal Tourism Safety", url: "https://arunachaltourism.com", publishedAt: "2024-02-15" }]
  },

  // 8. Assam
  {
    id: "in-as-guwahati",
    name: "Guwahati",
    slug: "guwahati",
    state: "Assam",
    region: "North-East",
    country: "India",
    latitude: 26.1445,
    longitude: 91.7362,
    overviewText:
      "Gateway to Northeast India. Bustling hubs around GS Road, Uzan Bazar, and Dighalipukhuri with reliable Pink Buses dedicated to women commuters.",
    safetyScore: 8.4,
    nightLightingScore: 8.0,
    soloTravelRating: 8.5,
    transitReliability: 8.3,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-09T14:00:00Z",
    curatedTips: [
      { title: "ASTC Pink Buses", category: "transport", description: "Board ASTC Pink Buses operating on major Guwahati arterial routes exclusively for women." },
      { title: "GS Road Commercial Strip", category: "night_safety", description: "GS Road malls and cafes stay open and active until 22:00 with security guards." },
      { title: "Brahmaputra Ferry Daytime Rule", category: "general", description: "Take government inland water ferries during daytime only; avoid private boats after dusk." }
    ],
    emergencyContacts: [
      { name: "Assam Police Control Room", number: "112", description: "All India Emergency" },
      { name: "Assam 181 Sakhi Helpline", number: "181", description: "State Women Helpdesk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Assam Police Safety Directives", url: "https://police.assam.gov.in", publishedAt: "2024-03-12" }]
  },

  // 9. Bihar
  {
    id: "in-br-bodh-gaya",
    name: "Bodh Gaya",
    slug: "bodh-gaya",
    state: "Bihar",
    region: "East",
    country: "India",
    latitude: 24.6961,
    longitude: 84.9869,
    overviewText:
      "UNESCO World Heritage Buddhist pilgrimage hub. Heavy CISF and Bihar Tourist Police security around the Mahabodhi Temple complex.",
    safetyScore: 8.2,
    nightLightingScore: 7.9,
    soloTravelRating: 8.0,
    transitReliability: 7.6,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-04T12:00:00Z",
    curatedTips: [
      { title: "Temple Zone Security", category: "general", description: "Electronic items and phones are strictly deposited at temple security; carry physical cash." },
      { title: "Gaya Junction Transit", category: "transport", description: "Pre-book cabs between Gaya Junction and Bodh Gaya; avoid unmetered shared autos at night." },
      { title: "Monastery Guesthouses", category: "accommodation", description: "International monastery guesthouses offer peaceful, secure lodgings." }
    ],
    emergencyContacts: [
      { name: "Bihar Emergency 112", number: "112", description: "24/7 Police Dispatch" },
      { name: "Bodh Gaya Tourist Police", number: "181", description: "Temple Area Tourist Assistance" }
    ],
    verifiedResources: [],
    sources: [{ name: "Bihar State Tourism Safety", url: "https://tourism.bihar.gov.in", publishedAt: "2024-02-18" }]
  },

  // 10. Chhattisgarh
  {
    id: "in-cg-raipur",
    name: "Raipur",
    slug: "raipur",
    state: "Chhattisgarh",
    region: "Central",
    country: "India",
    latitude: 21.2514,
    longitude: 81.6296,
    overviewText:
      "Modern capital city featuring well-planned Telibandha Lake promenade, Marine Drive, and dedicated women's police PCR squads (Abhivyakti).",
    safetyScore: 8.5,
    nightLightingScore: 8.2,
    soloTravelRating: 8.4,
    transitReliability: 8.1,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-06T15:00:00Z",
    curatedTips: [
      { title: "Abhivyakti Safety App", category: "general", description: "Register on Chhattisgarh Police Abhivyakti App for quick location broadcasting." },
      { title: "Telibandha Lake Walking Area", category: "night_safety", description: "Well-lit recreational zone with family crowds and active street lighting until 22:00." },
      { title: "Airport Cabs", category: "transport", description: "Pre-paid taxi counter at Swami Vivekananda Airport guarantees regulated pricing." }
    ],
    emergencyContacts: [
      { name: "Chhattisgarh Emergency", number: "112", description: "Integrated Command System" },
      { name: "State Women Helpline", number: "181", description: "24/7 Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "CG Police Citizen Safety", url: "https://cgpolice.gov.in", publishedAt: "2024-01-28" }]
  },

  // 11. Goa
  {
    id: "in-ga-panaji",
    name: "Panaji",
    slug: "panaji",
    state: "Goa",
    region: "West",
    country: "India",
    latitude: 15.4909,
    longitude: 73.8278,
    overviewText:
      "Picturesque Latin Quarter of Fontainhas and Miramar Beach promenade. High international tourist density, respectful locals, and Pink Police Patrols.",
    safetyScore: 9.2,
    nightLightingScore: 8.9,
    soloTravelRating: 9.4,
    transitReliability: 8.3,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T16:00:00Z",
    curatedTips: [
      { title: "GoaMiles App Cabs", category: "transport", description: "Use the government-regulated GoaMiles app or self-drive registered rentals (black-on-yellow plates)." },
      { title: "Pink Police Force", category: "night_safety", description: "Goa Police Pink Force patrols coastal stretches and Panaji riverfront round the clock." },
      { title: "Fontainhas Heritage Walk", category: "general", description: "Historic streets are safe and welcoming for solo photography throughout the day." }
    ],
    emergencyContacts: [
      { name: "Goa Police Control Room", number: "112", description: "24/7 Emergency Dispatch" },
      { name: "Goa Women & Child Helpline", number: "1091", description: "Pink Force Women Help Desk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Goa Tourism Security Advisory", url: "https://goatourism.gov.in", publishedAt: "2024-03-15" }]
  },

  // 12. Gujarat
  {
    id: "in-gj-ahmedabad",
    name: "Ahmedabad",
    slug: "ahmedabad",
    state: "Gujarat",
    region: "West",
    country: "India",
    latitude: 23.0225,
    longitude: 72.5714,
    overviewText:
      "India's first UNESCO World Heritage City. Renowned for exceptional nighttime safety for women, 24/7 street food markets at Manek Chowk, and Sabarmati Riverfront.",
    safetyScore: 9.4,
    nightLightingScore: 9.3,
    soloTravelRating: 9.6,
    transitReliability: 9.0,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T12:00:00Z",
    curatedTips: [
      { title: "Manek Chowk Midnight Walks", category: "night_safety", description: "Women wander safely in central areas past midnight during peak food stall hours." },
      { title: "Janmarg BRTS System", category: "transport", description: "The Ahmedabad Bus Rapid Transit (Janmarg) features dedicated women seating and CCTV." },
      { title: "Sabarmati Riverfront Walk", category: "general", description: "Riverfront promenade is fully illuminated with tourist security kiosks every 500m." }
    ],
    emergencyContacts: [
      { name: "Gujarat Police Emergency", number: "112", description: "Unified Emergency" },
      { name: "181 Abhayam Women Helpline", number: "181", description: "Rescue Van Dispatch Service" }
    ],
    verifiedResources: [],
    sources: [{ name: "Gujarat 181 Abhayam Guidelines", url: "https://police.gujarat.gov.in", publishedAt: "2024-02-20" }]
  },

  // 13. Haryana
  {
    id: "in-hr-gurugram",
    name: "Gurugram",
    slug: "gurugram",
    state: "Haryana",
    region: "North",
    country: "India",
    latitude: 28.4595,
    longitude: 77.0266,
    overviewText:
      "Millennium City corporate hub. Cyber Hub and Golf Course Road feature modern private security infrastructure and Rapid Metro transit.",
    safetyScore: 8.1,
    nightLightingScore: 8.4,
    soloTravelRating: 8.0,
    transitReliability: 8.7,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-08T18:00:00Z",
    curatedTips: [
      { title: "Cyber Hub Enclosed Zone", category: "night_safety", description: "Cyber Hub is an enclosed private campus with intense 24/7 security and direct Rapid Metro access." },
      { title: "Verified App Cabs", category: "transport", description: "Never hail roadside private cabs after 21:00; use Uber/Ola with OTP verification." },
      { title: "Durga Shakti Rapid Response", category: "general", description: "Haryana Police Durga Shakti rapid response PCR vehicles patrol commercial sectors." }
    ],
    emergencyContacts: [
      { name: "Haryana Emergency 112", number: "112", description: "State Emergency Dispatch" },
      { name: "Durga Shakti Women Police", number: "1091", description: "Rapid Action Force" }
    ],
    verifiedResources: [],
    sources: [{ name: "Haryana Police Durga Shakti Directives", url: "https://haryanapolice.gov.in", publishedAt: "2024-01-25" }]
  },

  // 14. Jharkhand
  {
    id: "in-jh-ranchi",
    name: "Ranchi",
    slug: "ranchi",
    state: "Jharkhand",
    region: "East",
    country: "India",
    latitude: 23.3441,
    longitude: 85.3096,
    overviewText:
      "City of Waterfalls. Main Road and Morabadi Ground offer active family corridors and Shakti Commando women police patrol squads.",
    safetyScore: 8.1,
    nightLightingScore: 7.8,
    soloTravelRating: 8.0,
    transitReliability: 7.7,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-05T10:00:00Z",
    curatedTips: [
      { title: "Shakti Commando Assistance", category: "general", description: "Look for Jharkhand Police Shakti Commandos (women officers on bikes) near colleges and malls." },
      { title: "Waterfall Excursion Timing", category: "general", description: "Visit Hundru and Dassam Falls early in the morning and return before 16:30." },
      { title: "Prepaid Station Autos", category: "transport", description: "Avail pre-paid auto counters at Ranchi Junction Main Entrance." }
    ],
    emergencyContacts: [
      { name: "Jharkhand Emergency", number: "112", description: "24/7 Police Desk" },
      { name: "Women Grievance Cell", number: "181", description: "Dedicated Support Desk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Jharkhand Police Safety", url: "https://jhpolice.gov.in", publishedAt: "2024-02-05" }]
  },

  // 15. Kerala
  {
    id: "in-kl-kochi",
    name: "Kochi",
    slug: "kochi",
    state: "Kerala",
    region: "South",
    country: "India",
    latitude: 9.9312,
    longitude: 76.2673,
    overviewText:
      "Queen of the Arabian Sea. Kochi Metro boasts a 90% women-operated workforce, Fort Kochi heritage cafes, and clean Water Metro ferries.",
    safetyScore: 9.3,
    nightLightingScore: 9.0,
    soloTravelRating: 9.5,
    transitReliability: 9.2,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-10T11:00:00Z",
    curatedTips: [
      { title: "Kochi Water Metro", category: "transport", description: "Take air-conditioned, solar-electric Water Metro ferries connecting islands safely." },
      { title: "Pink Police Patrol", category: "night_safety", description: "Kerala Police Pink Patrol cars are stationed near Fort Kochi beach and Marine Drive." },
      { title: "Homestay Accreditation", category: "accommodation", description: "Choose Kerala Tourism certified Diamond and Gold category homestays." }
    ],
    emergencyContacts: [
      { name: "Kerala Police Control Room", number: "112", description: "Immediate Emergency" },
      { name: "Kerala Pink Police Patrol", number: "1515", description: "Women Safety Patrol" }
    ],
    verifiedResources: [],
    sources: [{ name: "Kerala Tourism Responsible Travel", url: "https://keralatourism.org", publishedAt: "2024-03-01" }]
  },

  // 16. Madhya Pradesh
  {
    id: "in-mp-bhopal",
    name: "Bhopal",
    slug: "bhopal",
    state: "Madhya Pradesh",
    region: "Central",
    country: "India",
    latitude: 23.2599,
    longitude: 77.4126,
    overviewText:
      "City of Lakes. VIP Road, Upper Lake promenade, and New Market maintain regular police presence and Safe City program women guards.",
    safetyScore: 8.5,
    nightLightingScore: 8.2,
    soloTravelRating: 8.6,
    transitReliability: 8.3,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-07T14:00:00Z",
    curatedTips: [
      { title: "Safe City Women Kiosks", category: "general", description: "MP Tourism Safe City booths are active around Upper Lake and Van Vihar." },
      { title: "BRTS Red Buses", category: "transport", description: "City BRTS buses feature reserved women front rows and GPS tracking." },
      { title: "Lake Drive Daylight", category: "night_safety", description: "VIP road has continuous CCTV and streetlights; enjoy lake cafes until 22:30." }
    ],
    emergencyContacts: [
      { name: "MP Police Emergency", number: "112", description: "State Emergency Desk" },
      { name: "MP Women Helpline", number: "1090", description: "WeCare Women Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "MP Tourism Safe Destination Project", url: "https://mptourism.com", publishedAt: "2024-02-12" }]
  },

  // 17. Manipur
  {
    id: "in-mn-imphal",
    name: "Imphal",
    slug: "imphal",
    state: "Manipur",
    region: "North-East",
    country: "India",
    latitude: 24.8170,
    longitude: 93.9368,
    overviewText:
      "Historic home of the world-famous Ima Keithel (Mother's Market) run entirely by thousands of women traders, symbolizing matriarchal commerce.",
    safetyScore: 8.0,
    nightLightingScore: 7.3,
    soloTravelRating: 8.1,
    transitReliability: 7.5,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-03T10:00:00Z",
    curatedTips: [
      { title: "Ima Keithel Visit", category: "general", description: "The all-women market is a vibrant, safe cultural hub open from 08:00 to 18:00." },
      { title: "Local Curfew/Advisory Awareness", category: "night_safety", description: "Stay informed of regional travel advisories and return to your hotel by 19:30." },
      { title: "Authorized City Autos", category: "transport", description: "Hire registered city auto-rickshaws through your hotel front desk." }
    ],
    emergencyContacts: [
      { name: "Manipur Police 112", number: "112", description: "Emergency Services" },
      { name: "Manipur Women Helpline", number: "181", description: "Dedicated State Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "Manipur Police Public Information", url: "https://manipurpolice.gov.in", publishedAt: "2024-01-30" }]
  },

  // 18. Meghalaya
  {
    id: "in-ml-shillong",
    name: "Shillong",
    slug: "shillong",
    state: "Meghalaya",
    region: "North-East",
    country: "India",
    latitude: 25.5788,
    longitude: 91.8933,
    overviewText:
      "Scotland of the East. Matrilineal Khasi society where women hold respected social standing. Police Bazar and Laitumkhrah are pleasant and safe.",
    safetyScore: 9.3,
    nightLightingScore: 8.2,
    soloTravelRating: 9.4,
    transitReliability: 8.4,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T14:00:00Z",
    curatedTips: [
      { title: "Matrilineal Social Culture", category: "general", description: "Women travel with high personal freedom and respect throughout Khasi and Jaintia hills." },
      { title: "Shared Black-and-Yellow Cabs", category: "transport", description: "City shared cabs charge standardized point-to-point fares along Police Bazar routes." },
      { title: "Dawki & Cherrapunji Day Trips", category: "transport", description: "Book day excursions through Meghalaya Tourism (MTDC) counters at Police Bazar." }
    ],
    emergencyContacts: [
      { name: "Meghalaya Police Emergency", number: "112", description: "Unified Command" },
      { name: "Meghalaya Women Helpline", number: "181", description: "State Sakhi Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "Meghalaya Tourism Traveler Safety", url: "https://meghalayatourism.in", publishedAt: "2024-03-05" }]
  },

  // 19. Mizoram
  {
    id: "in-mz-aizawl",
    name: "Aizawl",
    slug: "aizawl",
    state: "Mizoram",
    region: "North-East",
    country: "India",
    latitude: 23.7271,
    longitude: 92.7176,
    overviewText:
      "Scenic ridge city renowned for remarkable civic discipline (zero honking policy, peaceful street etiquette) and exceptionally low violent crime.",
    safetyScore: 9.5,
    nightLightingScore: 8.0,
    soloTravelRating: 9.5,
    transitReliability: 8.1,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-09T16:00:00Z",
    curatedTips: [
      { title: "Civic Discipline & Etiquette", category: "general", description: "Aizawl observes strict traffic lane discipline; pedestrians and women are respected." },
      { title: "Inner Line Permit Requirement", category: "general", description: "Obtain an ILP online or at Lengpui Airport on arrival." },
      { title: "Evening Shop Closures", category: "night_safety", description: "Markets close early by 19:30; plan dinner and shopping earlier in the day." }
    ],
    emergencyContacts: [
      { name: "Mizoram Police 112", number: "112", description: "State Emergency Desk" },
      { name: "State Women Help Desk", number: "181", description: "Women Support Center" }
    ],
    verifiedResources: [],
    sources: [{ name: "Mizoram Tourism Citizen Guide", url: "https://tourism.mizoram.gov.in", publishedAt: "2024-02-14" }]
  },

  // 20. Nagaland
  {
    id: "in-nl-kohima",
    name: "Kohima",
    slug: "kohima",
    state: "Nagaland",
    region: "North-East",
    country: "India",
    latitude: 25.6751,
    longitude: 94.1086,
    overviewText:
      "Highland cultural capital and home to the Hornbill Festival. Strong community policing, respectful Naga hospitality, and well-organized town centers.",
    safetyScore: 9.0,
    nightLightingScore: 7.5,
    soloTravelRating: 9.0,
    transitReliability: 7.8,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-04T11:00:00Z",
    curatedTips: [
      { title: "Hornbill Festival Transport", category: "transport", description: "Use dedicated Nagaland State Transport (NST) festival shuttle buses between Kohima and Kisama." },
      { title: "Village Visits & Guides", category: "general", description: "When visiting Khonoma Green Village, hire registered local youth guild guides." },
      { title: "Early Nightfall", category: "night_safety", description: "Sun sets before 17:00 in winter; arrange transport back to your guesthouse by 18:30." }
    ],
    emergencyContacts: [
      { name: "Nagaland Police 112", number: "112", description: "24/7 Police Dispatch" },
      { name: "Nagaland Women Helpline", number: "181", description: "Sakhi One Stop Centre" }
    ],
    verifiedResources: [],
    sources: [{ name: "Nagaland Tourism Safety Directives", url: "https://tourism.nagaland.gov.in", publishedAt: "2024-02-25" }]
  },

  // 21. Odisha
  {
    id: "in-or-bhubaneswar",
    name: "Bhubaneswar",
    slug: "bhubaneswar",
    state: "Odisha",
    region: "East",
    country: "India",
    latitude: 20.2961,
    longitude: 85.8245,
    overviewText:
      "Temple City of India. Clean smart city infrastructure, efficient Mo Bus network with priority women rows, and active police kiosks along Janpath.",
    safetyScore: 8.8,
    nightLightingScore: 8.6,
    soloTravelRating: 8.9,
    transitReliability: 8.8,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-08T15:00:00Z",
    curatedTips: [
      { title: "Mo Bus Network", category: "transport", description: "Capital Region Urban Transport (Mo Bus) operates clean, CCTV-monitored buses with contactless cards." },
      { title: "Old Town Temple Walks", category: "general", description: "Lingaraj temple precinct is family-friendly; dress modestly covering shoulders and knees." },
      { title: "Puri Coastal Corridor", category: "transport", description: "Take air-conditioned Mo Bus route to Puri for safe day trips along the coastal highway." }
    ],
    emergencyContacts: [
      { name: "Odisha Police Emergency", number: "112", description: "Central Command" },
      { name: "Odisha State Women Helpline", number: "181", description: "24/7 Women Assistance" }
    ],
    verifiedResources: [],
    sources: [{ name: "Odisha Police Citizen Services", url: "https://suniyojit.odishapolice.gov.in", publishedAt: "2024-01-18" }]
  },

  // 22. Punjab
  {
    id: "in-pb-amritsar",
    name: "Amritsar",
    slug: "amritsar",
    state: "Punjab",
    region: "North",
    country: "India",
    latitude: 31.6340,
    longitude: 74.8723,
    overviewText:
      "Spiritual heart of Punjab. Golden Temple plaza operates 24/7 with round-the-clock langar, immense volunteer security (Taskars), and safe pedestrian plazas.",
    safetyScore: 9.1,
    nightLightingScore: 9.0,
    soloTravelRating: 9.2,
    transitReliability: 8.7,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T13:00:00Z",
    curatedTips: [
      { title: "Golden Temple 24/7 Safe Zone", category: "general", description: "Heritage Street and Golden Temple complex are fully active and secure at any hour of the night." },
      { title: "Head Coverings", category: "general", description: "Carry a scarf or dupatta to cover your head inside the gurdwara precinct." },
      { title: "Attari-Wagah Border Transport", category: "transport", description: "Book hop-on-hop-off buses run by Punjab Tourism rather than private touts." }
    ],
    emergencyContacts: [
      { name: "Punjab Emergency 112", number: "112", description: "Emergency Dispatch" },
      { name: "Punjab Women Helpline", number: "181", description: "State Helpdesk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Punjab Tourism Travel Advisory", url: "https://punjabtourism.punjab.gov.in", publishedAt: "2024-03-08" }]
  },

  // 23. Sikkim
  {
    id: "in-sk-gangtok",
    name: "Gangtok",
    slug: "gangtok",
    state: "Sikkim",
    region: "North-East",
    country: "India",
    latitude: 27.3389,
    longitude: 88.6065,
    overviewText:
      "Peaceful Himalayan capital. Pedestrianized, vehicle-free MG Marg mall, exemplary civic hygiene, zero plastic littering, and exceptional respect for solo female visitors.",
    safetyScore: 9.6,
    nightLightingScore: 9.1,
    soloTravelRating: 9.7,
    transitReliability: 8.6,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T17:00:00Z",
    curatedTips: [
      { title: "Pedestrianized MG Marg", category: "general", description: "MG Marg is completely pedestrianized, spotless, and safe for solo evening walks until 22:00." },
      { title: "Shared Taxi Stands", category: "transport", description: "Pre-paid Sikkim government taxi stands at Deorali connect to Tsomgo Lake and Nathula Pass." },
      { title: "Permit Desk", category: "general", description: "Tourism permit offices in Gangtok process protected area permits safely without agent middle-men." }
    ],
    emergencyContacts: [
      { name: "Sikkim Police Emergency", number: "112", description: "State Emergency Desk" },
      { name: "Sikkim Women Helpline", number: "181", description: "Women Assistance" }
    ],
    verifiedResources: [],
    sources: [{ name: "Sikkim Tourism Safety Standards", url: "https://sikkimtourism.gov.in", publishedAt: "2024-02-28" }]
  },

  // 24. Tamil Nadu
  {
    id: "in-tn-chennai",
    name: "Chennai",
    slug: "chennai",
    state: "Tamil Nadu",
    region: "South",
    country: "India",
    latitude: 13.0827,
    longitude: 80.2707,
    overviewText:
      "Cultural capital of South India. Extensive suburban railway with women coaches, Chennai Metro, and active family crowds across Besant Nagar and Marina Beach.",
    safetyScore: 9.0,
    nightLightingScore: 8.8,
    soloTravelRating: 9.1,
    transitReliability: 9.0,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-10T14:00:00Z",
    curatedTips: [
      { title: "Suburban EMU Train Safety", category: "transport", description: "Women coaches on Southern Railway are monitored by armed RPF personnel during evening services." },
      { title: "Bessie (Elliot's) Beach Cafes", category: "night_safety", description: "Besant Nagar beach strip has excellent family footfall, lighted cafes, and patrolling till 23:00." },
      { title: "Kavalan SOS App", category: "general", description: "Install Tamil Nadu Police Kavalan SOS app for instant location alerting." }
    ],
    emergencyContacts: [
      { name: "Tamil Nadu Emergency", number: "112", description: "Central Dispatch" },
      { name: "TN Women Helpline", number: "181", description: "Statewide Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "Tamil Nadu Police Kavalan Safety", url: "https://eservices.tnpolice.gov.in", publishedAt: "2024-03-02" }]
  },

  // 25. Telangana
  {
    id: "in-tg-hyderabad",
    name: "Hyderabad",
    slug: "hyderabad",
    state: "Telangana",
    region: "South",
    country: "India",
    latitude: 17.3850,
    longitude: 78.4867,
    overviewText:
      "City of Pearls. Renowned for specialized SHE Teams (undercover women police squads against eve-teasing), Hyderabad Metro, and Hitec City tech corridors.",
    safetyScore: 9.1,
    nightLightingScore: 9.0,
    soloTravelRating: 9.2,
    transitReliability: 9.1,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-09T18:00:00Z",
    curatedTips: [
      { title: "Telangana SHE Teams", category: "general", description: "SHE Teams operate in civil clothes across all public transport, metro stations, and markets to curb harassment." },
      { title: "Hyderabad Metro Ladies Coach", category: "transport", description: "Dedicated women sections in every train with continuous CCTV and station security." },
      { title: "Durgam Cheruvu & Hitec City", category: "night_safety", description: "Cable bridge promenade and Knowledge City are lively and safe late into the night." }
    ],
    emergencyContacts: [
      { name: "Telangana Emergency 112", number: "112", description: "All Emergency System" },
      { name: "Hyderabad SHE Teams", number: "181", description: "Anti-Harassment Specialized Squad" }
    ],
    verifiedResources: [],
    sources: [{ name: "Telangana Police SHE Teams Portal", url: "https://sheteam.telangana.gov.in", publishedAt: "2024-02-15" }]
  },

  // 26. Tripura
  {
    id: "in-tr-agartala",
    name: "Agartala",
    slug: "agartala",
    state: "Tripura",
    region: "North-East",
    country: "India",
    latitude: 23.8315,
    longitude: 91.2868,
    overviewText:
      "Serene northeastern frontier city. Ujjayanta Palace grounds, clean city streets, and quiet, respectful social atmosphere.",
    safetyScore: 8.6,
    nightLightingScore: 8.0,
    soloTravelRating: 8.5,
    transitReliability: 8.0,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-06T12:00:00Z",
    curatedTips: [
      { title: "Ujjayanta Palace Grounds", category: "general", description: "State museum and palace gardens are well-maintained with continuous security presence." },
      { title: "Shared City Rickshaws", category: "transport", description: "Battery-operated e-rickshaws (tom-toms) are cheap and safe for getting around the city center." },
      { title: "Market Timings", category: "night_safety", description: "Motor Stand and Battala markets wind down by 20:30; wrap up shopping before nightfall." }
    ],
    emergencyContacts: [
      { name: "Tripura Emergency", number: "112", description: "State Police Control" },
      { name: "Tripura Women Helpline", number: "181", description: "One Stop Center" }
    ],
    verifiedResources: [],
    sources: [{ name: "Tripura Police Public Information", url: "https://tripurapolice.gov.in", publishedAt: "2024-01-20" }]
  },

  // 27. Uttar Pradesh
  {
    id: "in-up-varanasi",
    name: "Varanasi",
    slug: "varanasi",
    state: "Uttar Pradesh",
    region: "North",
    country: "India",
    latitude: 25.3176,
    longitude: 82.9739,
    overviewText:
      "Ancient spiritual capital on the Ganges. Heavy security along Dashashwamedh and Assi Ghats, Pink Police Booths, and Ganga Aarti crowds.",
    safetyScore: 8.2,
    nightLightingScore: 8.0,
    soloTravelRating: 8.3,
    transitReliability: 8.1,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T19:00:00Z",
    curatedTips: [
      { title: "Ghat Aarti Crowds", category: "general", description: "Keep your bag zipped and held in front during crowded evening Ganga Aarti ceremonies." },
      { title: "Registered Boat Operators", category: "transport", description: "Hire only Varanasi Nagar Nigam licensed boatmen with display IDs and life-jackets." },
      { title: "Pink Police Booths", category: "night_safety", description: "UP Police Pink Booths are stationed near Godowlia and Assi Ghat for female assistance." }
    ],
    emergencyContacts: [
      { name: "UP Police 112", number: "112", description: "Integrated Police Control" },
      { name: "UP Women Power Line", number: "1090", description: "Dedicated Anti-Harassment Helpline" }
    ],
    verifiedResources: [],
    sources: [{ name: "UP Police 1090 Portal", url: "https://uppolice.gov.in", publishedAt: "2024-03-01" }]
  },

  // 28. Uttarakhand
  {
    id: "in-uk-rishikesh",
    name: "Rishikesh",
    slug: "rishikesh",
    state: "Uttarakhand",
    region: "North",
    country: "India",
    latitude: 30.0869,
    longitude: 78.2676,
    overviewText:
      "Yoga capital of the world. Tapovan, Laxman Jhula, and Ram Jhula offer immense solo female traveler density, safe ashrams, and active cafe culture.",
    safetyScore: 9.3,
    nightLightingScore: 8.4,
    soloTravelRating: 9.6,
    transitReliability: 8.5,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T18:00:00Z",
    curatedTips: [
      { title: "Ashram & Hostel Clusters", category: "accommodation", description: "Tapovan and Swarg Ashram have large international solo traveler communities and high safety." },
      { title: "River Ghat Daylight Caution", category: "general", description: "Avoid secluded river beaches along the Ganga after dark; river currents are powerful." },
      { title: "Shared Auto Connections", category: "transport", description: "Shared Vikram autos safely connect Rishikesh main town to Tapovan until 21:30." }
    ],
    emergencyContacts: [
      { name: "Uttarakhand Police Emergency", number: "112", description: "State Emergency Desk" },
      { name: "Gaura Shakti Women Helpline", number: "1090", description: "Dedicated Uttarakhand Women Shield" }
    ],
    verifiedResources: [],
    sources: [{ name: "Uttarakhand Tourism Safety Guidelines", url: "https://uttarakhandtourism.gov.in", publishedAt: "2024-03-10" }]
  },

  // 29. West Bengal
  {
    id: "in-wb-kolkata",
    name: "Kolkata",
    slug: "kolkata",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.5726,
    longitude: 88.3639,
    overviewText:
      "City of Joy. Park Street, Salt Lake, and Victoria Memorial districts offer vibrant cultural life, yellow metered cabs, and India's oldest, highly secure Kolkata Metro.",
    safetyScore: 8.9,
    nightLightingScore: 8.7,
    soloTravelRating: 9.0,
    transitReliability: 9.1,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-10T12:00:00Z",
    curatedTips: [
      { title: "Kolkata Metro Safety", category: "transport", description: "Kolkata Metro trains feature dedicated women seating and heavy RPF station surveillance." },
      { title: "Park Street & New Town", category: "night_safety", description: "Park Street and New Town eco-space corridors are well-lit and active until late evening." },
      { title: "Winners All-Women Patrol", category: "general", description: "Kolkata Police 'Winners' team (all-women motorcycle patrol) guards transit stops." }
    ],
    emergencyContacts: [
      { name: "Kolkata Police Emergency", number: "112", description: "24/7 Police Dispatch" },
      { name: "Kolkata Women Helpline", number: "1091", description: "Dedicated Women Crisis Desk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Kolkata Police Winners Squad Guidelines", url: "https://kolkatapolice.gov.in", publishedAt: "2024-02-18" }]
  },

  // 30. Andaman and Nicobar Islands / Union Territory
  {
    id: "in-an-port-blair",
    name: "Port Blair",
    slug: "port-blair",
    state: "Andaman and Nicobar Islands",
    region: "Union Territory",
    country: "India",
    latitude: 11.6234,
    longitude: 92.7265,
    overviewText:
      "Tropical island gateway. Historic Cellular Jail, tranquil harbor promenades, strict tourist protection laws, and virtually zero street harassment.",
    safetyScore: 9.6,
    nightLightingScore: 8.3,
    soloTravelRating: 9.5,
    transitReliability: 8.4,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-08T11:00:00Z",
    curatedTips: [
      { title: "Government Ferry Bookings", category: "transport", description: "Book Directorate of Shipping Services (DSS) ferries to Havelock/Neil online or via Stars counters." },
      { title: "Tribal Reserve Boundary Laws", category: "general", description: "Respect strict tribal protection boundaries (Jarawa reserve); photography is illegal and punished." },
      { title: "Harbor Promenades", category: "night_safety", description: "Marina Park and Aberdeen Jetty are safe, illuminated, and peaceful in the evening." }
    ],
    emergencyContacts: [
      { name: "Andaman Police Emergency", number: "112", description: "Island Emergency" },
      { name: "Women Police Help Desk", number: "1091", description: "Port Blair Women Desk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Andaman Tourism Security Rules", url: "https://www.andamantourism.gov.in", publishedAt: "2024-01-30" }]
  },

  // 31. Chandigarh / Union Territory
  {
    id: "in-ch-chandigarh",
    name: "Chandigarh",
    slug: "chandigarh",
    state: "Chandigarh",
    region: "Union Territory",
    country: "India",
    latitude: 30.7333,
    longitude: 76.7794,
    overviewText:
      "The City Beautiful. Le Corbusier planned grid sectors, clean avenues, Sukhna Lake promenade, and highly disciplined Chandigarh Police traffic management.",
    safetyScore: 9.4,
    nightLightingScore: 9.3,
    soloTravelRating: 9.5,
    transitReliability: 9.1,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T15:00:00Z",
    curatedTips: [
      { title: "Sukhna Lake Walking Track", category: "general", description: "Sukhna Lake is actively monitored by tourist police with solar emergency call points." },
      { title: "Sector 17 Plaza", category: "night_safety", description: "Commercial pedestrian plaza with fountain shows and family crowds until 22:00." },
      { title: "CTU AC Buses", category: "transport", description: "Chandigarh Transport Undertaking (CTU) buses operate with digital passes and priority women seats." }
    ],
    emergencyContacts: [
      { name: "Chandigarh Police 112", number: "112", description: "Integrated Command System" },
      { name: "Chandigarh Women Helpline", number: "1091", description: "24/7 Rapid Response PCR" }
    ],
    verifiedResources: [],
    sources: [{ name: "Chandigarh Police Citizen Guidelines", url: "https://chandigarhpolice.gov.in", publishedAt: "2024-03-01" }]
  },

  // 32. Dadra and Nagar Haveli and Daman and Diu / Union Territory
  {
    id: "in-dh-daman",
    name: "Daman",
    slug: "daman",
    state: "Dadra and Nagar Haveli and Daman and Diu",
    region: "Union Territory",
    country: "India",
    latitude: 20.3974,
    longitude: 72.8328,
    overviewText:
      "Portuguese colonial coastal town. Moti Daman fort, Devka Beach promenade, and tranquil coastal resort hospitality.",
    safetyScore: 8.8,
    nightLightingScore: 8.1,
    soloTravelRating: 8.7,
    transitReliability: 8.0,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-05T14:00:00Z",
    curatedTips: [
      { title: "Fort District Walks", category: "general", description: "Moti Daman fort and colonial churches are peaceful and well-guarded during opening hours." },
      { title: "Beach Safety", category: "night_safety", description: "Stick to Devka and Jampore beach public promenades; avoid unlit rocky areas after dark." },
      { title: "Auto Transport", category: "transport", description: "Negotiate fares or arrange return pickup with hotel reception for evening trips." }
    ],
    emergencyContacts: [
      { name: "UT Police Emergency", number: "112", description: "Emergency Services" },
      { name: "Women Assistance Desk", number: "181", description: "State Support" }
    ],
    verifiedResources: [],
    sources: [{ name: "Daman Tourism Safety Information", url: "https://daman.nic.in", publishedAt: "2024-02-10" }]
  },

  // 33. Jammu and Kashmir / Union Territory
  {
    id: "in-jk-srinagar",
    name: "Srinagar",
    slug: "srinagar",
    state: "Jammu and Kashmir",
    region: "Union Territory",
    country: "India",
    latitude: 34.0837,
    longitude: 74.7973,
    overviewText:
      "Paradise on Earth. Dal Lake Shikara rides, Mughal Gardens, and Boulevard Road maintain continuous tourist police and CRPF presence.",
    safetyScore: 8.7,
    nightLightingScore: 8.2,
    soloTravelRating: 8.8,
    transitReliability: 8.2,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-07T12:00:00Z",
    curatedTips: [
      { title: "Boulevard Road Patrolling", category: "night_safety", description: "Boulevard Road along Dal Lake is heavily patrolled and well-lit with active restaurants until 22:00." },
      { title: "Registered Houseboats", category: "accommodation", description: "Choose J&K Tourism licensed houseboats at designated Ghats with verified caretaker families." },
      { title: "Shikara Association Rates", category: "transport", description: "Follow officially displayed Shikara association rate cards at Boulevard Ghats." }
    ],
    emergencyContacts: [
      { name: "J&K Police Emergency", number: "112", description: "Unified Helpline" },
      { name: "J&K Tourist Police Srinagar", number: "0194-2450014", description: "TRC Tourist Police Station" }
    ],
    verifiedResources: [],
    sources: [{ name: "J&K Tourism Safety Advisory", url: "https://jktourism.jk.gov.in", publishedAt: "2024-02-28" }]
  },

  // 34. Ladakh / Union Territory
  {
    id: "in-la-leh",
    name: "Leh",
    slug: "leh",
    state: "Ladakh",
    region: "Union Territory",
    country: "India",
    latitude: 34.1526,
    longitude: 77.5771,
    overviewText:
      "High-altitude mountain wonderland. Revered for deep Buddhist peaceful culture, virtually zero crime against women, and warm local homestays.",
    safetyScore: 9.7,
    nightLightingScore: 7.9,
    soloTravelRating: 9.8,
    transitReliability: 8.3,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T10:00:00Z",
    curatedTips: [
      { title: "Mandatory 48-Hour Acclimatization", category: "general", description: "Rest completely for the first 48 hours upon flying into Leh (3,500m) to prevent Acute Mountain Sickness (AMS)." },
      { title: "Leh Main Bazar Safe Zone", category: "night_safety", description: "Main Bazar is pedestrianized, well-lit, and completely safe for women walking alone at night." },
      { title: "Ladakh Taxi Union", category: "transport", description: "Use authorized Ladakh Taxi Operators Union rates for Pangong and Nubra Valley trips." }
    ],
    emergencyContacts: [
      { name: "Ladakh Emergency Dispatch", number: "112", description: "24/7 Police Dispatch" },
      { name: "Tourist Information Centre Leh", number: "01982-252297", description: "Tourism Assistance" }
    ],
    verifiedResources: [],
    sources: [{ name: "Ladakh Tourism Safety Protocols", url: "https://ladakhtourism.gov.in", publishedAt: "2024-03-01" }]
  },

  // 35. Lakshadweep / Union Territory
  {
    id: "in-ld-kavaratti",
    name: "Kavaratti",
    slug: "kavaratti",
    state: "Lakshadweep",
    region: "Union Territory",
    country: "India",
    latitude: 10.5667,
    longitude: 72.6417,
    overviewText:
      "Serene coral atoll. Extremely close-knit community with near-zero crime rate, crystal lagoons, and tightly regulated entry permits.",
    safetyScore: 9.7,
    nightLightingScore: 8.0,
    soloTravelRating: 9.6,
    transitReliability: 8.0,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-06T11:00:00Z",
    curatedTips: [
      { title: "Entry Permit Mandatory", category: "general", description: "All visitors must secure an entry permit issued by Lakshadweep administration." },
      { title: "Eco-Sensitive Corals", category: "general", description: "Strictly avoid touching or collecting coral reefs; local community takes environmental protection seriously." },
      { title: "Inter-Island Transport", category: "transport", description: "Rely exclusively on government high-speed passenger vessels connecting islands." }
    ],
    emergencyContacts: [
      { name: "Lakshadweep Emergency", number: "112", description: "Island Command" },
      { name: "Women Support Desk", number: "1091", description: "Kavaratti Police Desk" }
    ],
    verifiedResources: [],
    sources: [{ name: "Lakshadweep Administration Guidelines", url: "https://lakshadweep.gov.in", publishedAt: "2024-01-15" }]
  },

  // 36. Puducherry / Union Territory
  {
    id: "in-py-puducherry",
    name: "Puducherry",
    slug: "puducherry",
    state: "Puducherry",
    region: "Union Territory",
    country: "India",
    latitude: 11.9416,
    longitude: 79.8083,
    overviewText:
      "French Riviera of the East. White Town cobblestone streets, Goubert Avenue seaside promenade, Auroville international community, and coastal police patrolling.",
    safetyScore: 9.3,
    nightLightingScore: 9.1,
    soloTravelRating: 9.5,
    transitReliability: 8.8,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-10T16:00:00Z",
    curatedTips: [
      { title: "Goubert Avenue Pedestrian Promenade", category: "night_safety", description: "Beach road is closed to motorized vehicles from 18:00 to 07:30 daily, creating a safe seaside haven." },
      { title: "Bicycle / Scooter Rental Safety", category: "transport", description: "Rent scooters from registered White Town rental shops; always wear a helmet." },
      { title: "Auroville Visitor Escorts", category: "general", description: "Visit Matrimandir viewing point during visitor center hours (09:00 - 16:30)." }
    ],
    emergencyContacts: [
      { name: "Puducherry Emergency", number: "112", description: "Police Emergency Desk" },
      { name: "Puducherry Women Helpline", number: "1091", description: "Women Police Station" }
    ],
    verifiedResources: [],
    sources: [{ name: "Puducherry Tourism Safety Directives", url: "https://pondytourism.in", publishedAt: "2024-02-22" }]
  }
];
