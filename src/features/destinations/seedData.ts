import type { DestinationDetail } from "./types";
import { VERIFIED_SAFETY_RESOURCES } from "@/features/map/seedData";

export const CURATED_DESTINATIONS: DestinationDetail[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Jaipur",
    slug: "jaipur",
    state: "Rajasthan",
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
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Bengaluru",
    slug: "bengaluru",
    state: "Karnataka",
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
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Mumbai",
    slug: "mumbai",
    state: "Maharashtra",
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
  {
    id: "44444444-4444-4444-4444-444444444444",
    name: "New Delhi",
    slug: "new-delhi",
    state: "Delhi NCR",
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
  {
    id: "55555555-5555-5555-5555-555555555555",
    name: "Manali",
    slug: "manali",
    state: "Himachal Pradesh",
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
  }
];
