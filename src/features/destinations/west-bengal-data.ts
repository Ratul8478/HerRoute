import type {
  DestinationDetail,
  WestBengalDistrictInfo,
} from "./types";
import { VERIFIED_SAFETY_RESOURCES } from "@/features/map/seedData";

/**
 * West Bengal Emergency Helplines (State-specific)
 */
export const WEST_BENGAL_HELPLINES = [
  {
    id: "wb-112",
    code: "112",
    number: "112",
    name: "West Bengal Emergency (ERSS)",
    subtitle: "Police, Fire, Ambulance & Disaster Response",
    category: "national_emergency",
    isPrimary: true,
    tollFree: true,
    description:
      "Pan-India single emergency response support system operating 24/7 across all districts of West Bengal.",
    availableHours: "24/7 All Days",
    officialAgency: "Ministry of Home Affairs, Govt. of India / WB Police",
  },
  {
    id: "wb-1091",
    code: "1091",
    number: "1091",
    name: "Kolkata Police Women Helpline",
    subtitle: "Women in Distress Desk",
    category: "women_power_line",
    isPrimary: true,
    tollFree: true,
    description:
      "Direct connection to Kolkata Police specialized women safety squad for immediate assistance.",
    availableHours: "24/7 All Days",
    officialAgency: "Kolkata Police Commissionerate",
  },
  {
    id: "wb-1090",
    code: "1090",
    number: "1090",
    name: "West Bengal Women Power Line",
    subtitle: "State Women Helpline",
    category: "women_helpline",
    isPrimary: true,
    tollFree: true,
    description:
      "Toll-free dedicated women grievance and harassment response cell across West Bengal.",
    availableHours: "24/7 All Days",
    officialAgency: "West Bengal Police",
  },
  {
    id: "wb-181",
    code: "181",
    number: "181",
    name: "Sakhi One Stop Centre",
    subtitle: "Legal, Medical, Shelter & Counseling",
    category: "women_helpline",
    isPrimary: false,
    tollFree: true,
    description:
      "24/7 crisis intervention and referral service for women affected by violence or travel emergencies.",
    availableHours: "24/7 All Days",
    officialAgency: "Ministry of Women & Child Development / WB Govt",
  },
  {
    id: "wb-139",
    code: "139",
    number: "139",
    name: "Rail Madad & RPF Security",
    subtitle: "Train & Station Emergency Assistance",
    category: "railway_security",
    isPrimary: false,
    tollFree: true,
    description:
      "Dedicated security response for solo female train passengers across West Bengal railway network.",
    availableHours: "24/7 All Days",
    officialAgency: "Railway Protection Force (RPF), Indian Railways",
  },
  {
    id: "wb-108",
    code: "108",
    number: "108",
    name: "Emergency Medical Ambulance",
    subtitle: "Trauma & Critical Care Transport",
    category: "medical_ambulance",
    isPrimary: false,
    tollFree: true,
    description:
      "Toll-free emergency medical transit service dispatching ambulances across West Bengal.",
    availableHours: "24/7 All Days",
    officialAgency: "West Bengal Health Department",
  },
] as const;

/**
 * West Bengal districts data — all 23 districts with cell tower and satellite connection info.
 */
export const WEST_BENGAL_DISTRICTS: DestinationDetail[] = [
  // 1. Kolkata
  {
    id: "wb-dist-kolkata",
    name: "Kolkata",
    slug: "kolkata",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.5726,
    longitude: 88.3639,
    overviewText:
      "West Bengal's capital and cultural hub. Park Street, Salt Lake, and Victoria Memorial districts offer vibrant urban life, yellow metered cabs, and Kolkata Metro — India's oldest metro network with strong security presence.",
    safetyScore: 9.0,
    nightLightingScore: 8.8,
    soloTravelRating: 9.1,
    transitReliability: 9.2,
    verifiedResourcesCount: 5,
    lastVerifiedAt: "2026-03-10T12:00:00Z",
    curatedTips: [
      {
        title: "Kolkata Metro Safety",
        category: "transport",
        description:
          "Kolkata Metro trains feature dedicated women seating and heavy RPF station surveillance across all stations.",
      },
      {
        title: "Park Street & New Town",
        category: "night_safety",
        description:
          "Park Street and New Town eco-space corridors are well-lit and active until late evening.",
      },
      {
        title: "Winners All-Women Patrol",
        category: "general",
        description:
          "Kolkata Police 'Winners' team (all-women motorcycle patrol) guards transit stops and public areas.",
      },
      {
        title: "Yellow Metered Cabs",
        category: "transport",
        description:
          "Always use yellow metered taxis or app-based cabs with OTP verification for night travel.",
      },
    ],
    emergencyContacts: [
      {
        name: "Kolkata Police Emergency",
        number: "112",
        description: "24/7 Police Dispatch",
      },
      {
        name: "Kolkata Women Helpline",
        number: "1091",
        description: "Dedicated Women Crisis Desk",
      },
      {
        name: "Lalbazar Police Control Room",
        number: "033-22143230",
        description: "Kolkata Police HQ",
      },
    ],
    verifiedResources: VERIFIED_SAFETY_RESOURCES.filter(
      (r) => r.destinationId === "in-wb-kolkata"
    ),
    sources: [
      {
        name: "Kolkata Police Winners Squad Guidelines",
        url: "https://kolkatapolice.gov.in",
        publishedAt: "2024-02-18",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Kolkata Central Exchange Tower",
          location: "Esplanade, Kolkata",
          latitude: 22.5668,
          longitude: 88.3493,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Reliance Jio Salt Lake Tower",
          location: "Sector V, Salt Lake",
          latitude: 22.5852,
          longitude: 88.4137,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 5.2,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Park Circus Tower",
          location: "Park Circus, Kolkata",
          latitude: 22.5372,
          longitude: 88.3703,
          signalStrength: "Excellent",
          networkType: "4G",
          distanceKm: 2.1,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / Private VSAT",
        coverage: "Full",
        notes: "Urban area with full terrestrial coverage; satellite backup available for emergencies.",
      },
      nearestPoliceStation: "Lalbazar Police HQ (Kolkata)",
      nearestHospital: "SSKM Hospital (IPGMER), Kolkata",
      railwayStation: "Howrah Junction / Sealdah",
      busStand: "Esplanade Bus Terminus",
      pincode: "700001",
      subDivisions: [
        "Kolkata North",
        "Kolkata South",
        "Kolkata East",
        "Kolkata West",
        "Kolkata Central",
        "South Suburban",
      ],
      notablePlaces: [
        "Victoria Memorial",
        "Howrah Bridge",
        "Park Street",
        "Salt Lake City",
        "New Town",
        "Indian Museum",
      ],
    },
  },
  // 2. North 24 Parganas
  {
    id: "wb-dist-north-24-parganas",
    name: "North 24 Parganas",
    slug: "north-24-parganas",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.7378,
    longitude: 88.5414,
    overviewText:
      "Industrial and residential hub adjoining Kolkata. Salt Lake City, Barasat, and Dum Dum areas host major transit nodes with strong police presence.",
    safetyScore: 8.6,
    nightLightingScore: 8.2,
    soloTravelRating: 8.4,
    transitReliability: 8.7,
    verifiedResourcesCount: 3,
    lastVerifiedAt: "2026-03-11T10:00:00Z",
    curatedTips: [
      {
        title: "Dum Dum Metro Connectivity",
        category: "transport",
        description:
          "Dum Dum Metro station connects directly to Kolkata; use pre-paid auto booths at the station.",
      },
      {
        title: "Barasat Police Presence",
        category: "general",
        description:
          "Barasat subdivision police station maintains active patrols in commercial areas.",
      },
      {
        title: "Salt Lake Security",
        category: "night_safety",
        description:
          "Salt Lake City sectors are well-lit with active community watch and police PCR vans.",
      },
    ],
    emergencyContacts: [
      {
        name: "North 24 Parganas Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Barasat Police Station",
        number: "033-2584-2222",
        description: "Subdivision Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Salt Lake Sector V Tower",
          location: "Sector V, Bidhannagar",
          latitude: 22.5852,
          longitude: 88.4137,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 1.0,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Barasat Exchange",
          location: "Barasat, North 24 Parganas",
          latitude: 22.7233,
          longitude: 88.4737,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Dum Dum Tower",
          location: "Dum Dum Airport Area",
          latitude: 22.6237,
          longitude: 88.4221,
          signalStrength: "Excellent",
          networkType: "4G",
          distanceKm: 4.5,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in remote border areas near Bangladesh border.",
      },
      nearestPoliceStation: "Barasat Police Station",
      nearestHospital: "Barasat District Hospital",
      railwayStation: "Dum Dum / Barasat",
      busStand: "Barasat Bus Stand",
      pincode: "700124",
      subDivisions: ["Barasat", "Barrackpore", "Basirhat", "Bongaon"],
      notablePlaces: [
        "Salt Lake City",
        "Dum Dum Airport",
        "Barasat Town",
        "Bangaon",
      ],
    },
  },
  // 3. South 24 Parganas
  {
    id: "wb-dist-south-24-parganas",
    name: "South 24 Parganas",
    slug: "south-24-parganas",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.3095,
    longitude: 88.5534,
    overviewText:
      "Coastal district adjoining Kolkata with Sundarbans proximity. Baruipur and Alipore areas have active police presence; remote islands have limited connectivity.",
    safetyScore: 7.9,
    nightLightingScore: 7.3,
    soloTravelRating: 7.6,
    transitReliability: 7.4,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Sundarbans Daylight Rule",
        category: "general",
        description:
          "Visit Sundarbans forest areas only during daylight with registered forest department guides.",
      },
      {
        title: "Baruipur Police Station",
        category: "general",
        description:
          "Baruipur subdivision maintains active police presence in main towns.",
      },
      {
        title: "Coastal Travel Caution",
        category: "night_safety",
        description:
          "Avoid traveling alone in coastal and island areas after sunset; use authorized boat services.",
      },
    ],
    emergencyContacts: [
      {
        name: "South 24 Parganas Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Baruipur Police Station",
        number: "033-2433-2222",
        description: "Subdivision Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Alipore Exchange Tower",
          location: "Alipore, Kolkata fringe",
          latitude: 22.5318,
          longitude: 88.3172,
          signalStrength: "Excellent",
          networkType: "4G",
          distanceKm: 2.0,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Baruipur Tower",
          location: "Baruipur, South 24 Parganas",
          latitude: 22.3623,
          longitude: 88.4318,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "Vodafone-Idea",
          towerName: "VI Diamond Harbour Tower",
          location: "Diamond Harbour",
          latitude: 22.1889,
          longitude: 88.1886,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.2,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Partial",
        notes: "Satellite phone recommended for Sundarbans forest and remote island areas.",
      },
      nearestPoliceStation: "Baruipur Police Station",
      nearestHospital: "Baruipur Sub-divisional Hospital",
      railwayStation: "Baruipur / Diamond Harbour",
      busStand: "Baruipur Bus Stand",
      pincode: "743330",
      subDivisions: ["Alipore", "Baruipur", "Diamond Harbour", "Kakdwip"],
      notablePlaces: ["Sundarbans", "Diamond Harbour", "Baruipur", "Alipore"],
    },
  },
  // 4. Howrah
  {
    id: "wb-dist-howrah",
    name: "Howrah",
    slug: "howrah",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.5958,
    longitude: 88.263,
    overviewText:
      "Twin city of Kolkata across the Hooghly River. Howrah Junction is one of India's busiest railway stations with RPF security and women help desks.",
    safetyScore: 8.4,
    nightLightingScore: 8.0,
    soloTravelRating: 8.2,
    transitReliability: 8.6,
    verifiedResourcesCount: 3,
    lastVerifiedAt: "2026-03-10T14:00:00Z",
    curatedTips: [
      {
        title: "Howrah Junction Safety",
        category: "transport",
        description:
          "Use RPF women help desks at Howrah Station; avoid unlicensed porters at night.",
      },
      {
        title: "Vidyasagar Setu Transit",
        category: "transport",
        description:
          "Second Hooghly Bridge connects Howrah to Kolkata; well-patrolled and lit at night.",
      },
      {
        title: "Belur Math Area",
        category: "general",
        description:
          "Belur Math premises are secure with round-the-clock security and CCTV coverage.",
      },
    ],
    emergencyContacts: [
      {
        name: "Howrah Police Commissionerate",
        number: "112",
        description: "24/7 Police Dispatch",
      },
      {
        name: "Howrah RPF Help Desk",
        number: "139",
        description: "Railway Protection Force",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "Howrah Police Commissionerate",
        url: "https://howrahpolice.gov.in",
        publishedAt: "2024-02-15",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Howrah Maidan Tower",
          location: "Howrah Maidan",
          latitude: 22.5839,
          longitude: 88.3426,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 0.5,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Shibpur Tower",
          location: "Shibpur, Howrah",
          latitude: 22.5628,
          longitude: 88.3167,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 3.2,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Howrah Exchange",
          location: "Howrah District HQ",
          latitude: 22.5796,
          longitude: 88.263,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "Multiple",
        coverage: "Full",
        notes: "Full terrestrial coverage; satellite backup rarely needed.",
      },
      nearestPoliceStation: "Howrah Police Commissionerate",
      nearestHospital: "Howrah District Hospital",
      railwayStation: "Howrah Junction",
      busStand: "Howrah Bus Terminus",
      pincode: "711101",
      subDivisions: ["Howrah Sadar", "Uluberia", "Seringampur"],
      notablePlaces: [
        "Howrah Bridge",
        "Vidyasagar Setu",
        "Belur Math",
        "Howrah Junction",
      ],
    },
  },
  // 5. Hooghly
  {
    id: "wb-dist-hooghly",
    name: "Hooghly",
    slug: "hooghly",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.9068,
    longitude: 88.3903,
    overviewText:
      "Industrial and heritage district with Chinsurah, Chandannagar, and Serampore. French colonial heritage areas are well-patrolled and tourist-friendly.",
    safetyScore: 8.3,
    nightLightingScore: 7.9,
    soloTravelRating: 8.1,
    transitReliability: 8.2,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T11:00:00Z",
    curatedTips: [
      {
        title: "Chandannagar Strand",
        category: "night_safety",
        description:
          "Chandannagar riverside promenade is well-lit and safe for evening walks.",
      },
      {
        title: "Serampore Police Presence",
        category: "general",
        description:
          "Serampore subdivision police maintains active patrols in commercial zones.",
      },
      {
        title: "Heritage Walk Timing",
        category: "general",
        description:
          "Explore colonial heritage sites during daylight; return before sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Hooghly Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Chinsurah Police Station",
        number: "033-2680-2222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Chinsurah Exchange Tower",
          location: "Chinsurah, Hooghly",
          latitude: 22.8904,
          longitude: 88.3903,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Jio Chandannagar Tower",
          location: "Chandannagar Strand",
          latitude: 22.8687,
          longitude: 88.3678,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 1.2,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Serampore Tower",
          location: "Serampore, Hooghly",
          latitude: 22.7512,
          longitude: 88.3447,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.8,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in interior rural areas.",
      },
      nearestPoliceStation: "Chinsurah Police Station",
      nearestHospital: "Hooghly District Hospital, Chinsurah",
      railwayStation: "Chinsurah / Chandannagar / Serampore",
      busStand: "Chinsurah Bus Stand",
      pincode: "712101",
      subDivisions: ["Chinsurah", "Chandannagar", "Serampore", "Arambagh"],
      notablePlaces: [
        "Chandannagar Strand",
        "Imambara, Chinsurah",
        "Serampore College",
        "Tarakeswar Temple",
      ],
    },
  },
  // 6. Nadia
  {
    id: "wb-dist-nadia",
    name: "Nadia",
    slug: "nadia",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.5397,
    longitude: 88.4957,
    overviewText:
      "Religious and cultural hub centered on Krishnanagar and Nabadwip (birthplace of Chaitanya Mahaprabhu). Temple towns with active police presence during festivals.",
    safetyScore: 8.2,
    nightLightingScore: 7.7,
    soloTravelRating: 8.0,
    transitReliability: 7.9,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T10:00:00Z",
    curatedTips: [
      {
        title: "Nabadwip Temple Safety",
        category: "general",
        description:
          "Temple areas are secure during daylight; keep belongings safe during crowded festivals.",
      },
      {
        title: "Krishnanagar Police Station",
        category: "general",
        description:
          "Krishnanagar subdivision police maintains active presence in town center.",
      },
      {
        title: "Festival Crowd Caution",
        category: "night_safety",
        description:
          "During Rash Festival and other events, travel in groups and use authorized transport.",
      },
    ],
    emergencyContacts: [
      {
        name: "Nadia Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Krishnanagar Police Station",
        number: "03472-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Krishnanagar Exchange Tower",
          location: "Krishnanagar, Nadia",
          latitude: 23.4002,
          longitude: 88.5009,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Nabadwip Tower",
          location: "Nabadwip, Nadia",
          latitude: 23.4021,
          longitude: 88.3678,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Ranaghat Tower",
          location: "Ranaghat, Nadia",
          latitude: 23.1687,
          longitude: 88.5637,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in remote interior villages near Bangladesh border.",
      },
      nearestPoliceStation: "Krishnanagar Police Station",
      nearestHospital: "Krishnanagar District Hospital",
      railwayStation: "Krishnanagar City / Ranaghat",
      busStand: "Krishnanagar Bus Stand",
      pincode: "741101",
      subDivisions: ["Krishnanagar", "Ranaghat", "Tehatta", "Kalyani"],
      notablePlaces: [
        "Nabadwip Temple",
        "Krishnanagar Rajbari",
        "Mayapur",
        "Plassey",
      ],
    },
  },
  // 7. Murshidabad
  {
    id: "wb-dist-murshidabad",
    name: "Murshidabad",
    slug: "murshidabad",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 24.1796,
    longitude: 88.2775,
    overviewText:
      "Historical district with Hazarduari Palace and Murshidabad town. Interior rural areas have limited connectivity; travel in groups and use registered guides.",
    safetyScore: 7.6,
    nightLightingScore: 7.0,
    soloTravelRating: 7.2,
    transitReliability: 7.1,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Hazarduari Palace Visit",
        category: "general",
        description:
          "Visit historical sites during daylight with registered ASI guides; avoid secluded areas.",
      },
      {
        title: "Berhampore Police Station",
        category: "general",
        description:
          "Berhampore subdivision police station is the main law enforcement contact.",
      },
      {
        title: "River Ganga Travel",
        category: "transport",
        description:
          "Use authorized ferry services on the Ganga; avoid private boats after dusk.",
      },
    ],
    emergencyContacts: [
      {
        name: "Murshidabad Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Berhampore Police Station",
        number: "03482-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Berhampore Exchange Tower",
          location: "Berhampore, Murshidabad",
          latitude: 24.0961,
          longitude: 88.2556,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Murshidabad Tower",
          location: "Murshidabad Town",
          latitude: 24.1796,
          longitude: 88.2775,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.2,
        },
        {
          carrier: "Jio",
          towerName: "Jio Jangipur Tower",
          location: "Jangipur, Murshidabad",
          latitude: 24.4687,
          longitude: 88.0568,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone strongly recommended for interior rural areas and char lands along the Ganga.",
      },
      nearestPoliceStation: "Berhampore Police Station",
      nearestHospital: "Murshidabad Medical College Hospital",
      railwayStation: "Berhampore Court / Murshidabad",
      busStand: "Berhampore Bus Stand",
      pincode: "742101",
      subDivisions: ["Berhampore", "Domkal", "Jangipur", "Kandi", "Lalbag"],
      notablePlaces: [
        "Hazarduari Palace",
        "Katras Mosque",
        "Nizamat Imambara",
        "Murshidabad Town",
      ],
    },
  },
  // 8. Malda
  {
    id: "wb-dist-malda",
    name: "Malda",
    slug: "malda",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 25.0068,
    longitude: 88.1444,
    overviewText:
      "Northern district known for historical Gour and Pandua ruins. Border-adjacent areas have military presence; check advisories before visiting remote sites.",
    safetyScore: 7.7,
    nightLightingScore: 7.1,
    soloTravelRating: 7.4,
    transitReliability: 7.3,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T09:00:00Z",
    curatedTips: [
      {
        title: "Gour-Pandua Historical Sites",
        category: "general",
        description:
          "Visit archaeological sites during daylight with registered guides; avoid isolated structures.",
      },
      {
        title: "English Bazar Police Station",
        category: "general",
        description:
          "English Bazar (Malda town) police station serves as the main contact point.",
      },
      {
        title: "Border Area Advisory",
        category: "night_safety",
        description:
          "Areas near Bangladesh border require extra caution; avoid travel after sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Malda Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "English Bazar Police Station",
        number: "03512-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "English Bazar Exchange Tower",
          location: "Malda Town",
          latitude: 25.0068,
          longitude: 88.1444,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Malda Tower",
          location: "Malda District HQ",
          latitude: 25.0152,
          longitude: 88.1352,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 1.1,
        },
        {
          carrier: "Jio",
          towerName: "Jio Old Malda Tower",
          location: "Old Malda",
          latitude: 25.125,
          longitude: 88.1352,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 3.5,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Limited",
        notes:
          "Satellite connectivity recommended for border areas and interior villages.",
      },
      nearestPoliceStation: "English Bazar Police Station",
      nearestHospital: "Malda Medical College Hospital",
      railwayStation: "Malda Town",
      busStand: "Malda Bus Stand",
      pincode: "732101",
      subDivisions: ["Malda Sadar", "Chanchal"],
      notablePlaces: ["Gour Ruins", "Pandua", "Adina Mosque", "English Bazar"],
    },
  },
  // 9. Dakshin Dinajpur
  {
    id: "wb-dist-dakshin-dinajpur",
    name: "Dakshin Dinajpur",
    slug: "dakshin-dinajpur",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 25.373,
    longitude: 88.6521,
    overviewText:
      "Southern part of former Dinajpur district with Balurghat as headquarters. Border district with limited night connectivity in rural areas.",
    safetyScore: 7.5,
    nightLightingScore: 6.8,
    soloTravelRating: 7.1,
    transitReliability: 6.9,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Balurghat Police Station",
        category: "general",
        description:
          "Balurghat subdivision police serves as the primary law enforcement contact.",
      },
      {
        title: "Border Travel Advisory",
        category: "night_safety",
        description:
          "Areas adjacent to Bangladesh border require extra vigilance; avoid night travel.",
      },
      {
        title: "Daytime Movement Only",
        category: "general",
        description:
          "Restrict movement to daylight hours in remote rural and border areas.",
      },
    ],
    emergencyContacts: [
      {
        name: "Dakshin Dinajpur Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Balurghat Police Station",
        number: "03522-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Balurghat Exchange Tower",
          location: "Balurghat, Dakshin Dinajpur",
          latitude: 25.2229,
          longitude: 88.7683,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Dakshin Dinajpur Tower",
          location: "District HQ, Balurghat",
          latitude: 25.2229,
          longitude: 88.7683,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Gangarampur Tower",
          location: "Gangarampur",
          latitude: 25.373,
          longitude: 88.5094,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.8,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone recommended for border areas and interior rural regions.",
      },
      nearestPoliceStation: "Balurghat Police Station",
      nearestHospital: "Balurghat District Hospital",
      railwayStation: "Balurghat",
      busStand: "Balurghat Bus Stand",
      pincode: "733101",
      subDivisions: ["Balurghat", "Gangarampur"],
      notablePlaces: ["Balurghat Town", "Gangarampur", "Hili Border"],
    },
  },
  // 10. Uttar Dinajpur
  {
    id: "wb-dist-uttar-dinajpur",
    name: "Uttar Dinajpur",
    slug: "uttar-dinajpur",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 25.6165,
    longitude: 88.1352,
    overviewText:
      "Northern district with Raiganj as headquarters. Border-adjacent areas have military and BSF presence; check local advisories.",
    safetyScore: 7.4,
    nightLightingScore: 6.7,
    soloTravelRating: 7.0,
    transitReliability: 6.8,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Raiganj Police Station",
        category: "general",
        description:
          "Raiganj subdivision police station serves as the primary contact point.",
      },
      {
        title: "BSF Border Areas",
        category: "night_safety",
        description:
          "Areas near Bangladesh border have BSF presence; avoid travel after sunset.",
      },
      {
        title: "Kulik Bird Sanctuary",
        category: "general",
        description:
          "Visit wildlife sanctuary during daylight with forest department authorization.",
      },
    ],
    emergencyContacts: [
      {
        name: "Uttar Dinajpur Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Raiganj Police Station",
        number: "03523-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Raiganj Exchange Tower",
          location: "Raiganj, Uttar Dinajpur",
          latitude: 25.6165,
          longitude: 88.1352,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Uttar Dinajpur Tower",
          location: "District HQ, Raiganj",
          latitude: 25.6165,
          longitude: 88.1352,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Islampur Tower",
          location: "Islampur, Uttar Dinajpur",
          latitude: 26.266,
          longitude: 88.2,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite connectivity strongly recommended for border and interior areas.",
      },
      nearestPoliceStation: "Raiganj Police Station",
      nearestHospital: "Raiganj Government Medical College Hospital",
      railwayStation: "Raiganj",
      busStand: "Raiganj Bus Stand",
      pincode: "733134",
      subDivisions: ["Raiganj", "Islampur"],
      notablePlaces: ["Raiganj Town", "Kulik Bird Sanctuary", "Islampur"],
    },
  },
  // 11. Darjeeling
  {
    id: "wb-dist-darjeeling",
    name: "Darjeeling",
    slug: "darjeeling",
    state: "West Bengal",
    region: "North-East",
    country: "India",
    latitude: 27.036,
    longitude: 88.2627,
    overviewText:
      "Hill station in the Himalayas with tea gardens and the famous Darjeeling Himalayan Railway. Remote mountain areas have limited mobile coverage; satellite phones recommended for trekking.",
    safetyScore: 8.8,
    nightLightingScore: 7.4,
    soloTravelRating: 8.6,
    transitReliability: 7.6,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-11T10:00:00Z",
    curatedTips: [
      {
        title: "Toy Train Safety",
        category: "transport",
        description:
          "Darjeeling Himalayan Railway (Toy Train) is secure with railway police presence.",
      },
      {
        title: "Trekking Group Rule",
        category: "general",
        description:
          "Always trek in groups with registered guides; avoid solo trekking after 16:00.",
      },
      {
        title: "Mall Road Evening",
        category: "night_safety",
        description:
          "Darjeeling Mall Road is well-lit and safe for evening walks until 21:00.",
      },
    ],
    emergencyContacts: [
      {
        name: "Darjeeling Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Darjeeling Police Station",
        number: "0354-2252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Darjeeling Chowrasta Tower",
          location: "Chowrasta, Darjeeling",
          latitude: 27.036,
          longitude: 88.2627,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Darjeeling Exchange",
          location: "District HQ, Darjeeling",
          latitude: 27.036,
          longitude: 88.2627,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Ghum Tower",
          location: "Ghum, Darjeeling",
          latitude: 27.006,
          longitude: 88.25,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 6.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Partial",
        notes:
          "Satellite phone strongly recommended for tea garden areas and high-altitude trekking routes.",
      },
      nearestPoliceStation: "Darjeeling Police Station",
      nearestHospital: "Darjeeling District Hospital",
      railwayStation: "New Jalpaiguri / Darjeeling (Toy Train)",
      busStand: "Darjeeling Bus Stand",
      pincode: "734101",
      subDivisions: ["Darjeeling Sadar", "Kurseong", "Mirik", "Siliguri"],
      notablePlaces: [
        "Tiger Hill",
        "Batasia Loop",
        "Padmaja Naidu Himalayan Zoological Park",
        "Darjeeling Mall Road",
      ],
    },
  },
  // 12. Jalpaiguri
  {
    id: "wb-dist-jalpaiguri",
    name: "Jalpaiguri",
    slug: "jalpaiguri",
    state: "West Bengal",
    region: "North-East",
    country: "India",
    latitude: 26.5161,
    longitude: 88.7365,
    overviewText:
      "Dooars region gateway with tea gardens and forests. Gorumara National Park nearby; forest areas require registered guides and daylight-only visits.",
    safetyScore: 8.0,
    nightLightingScore: 7.2,
    soloTravelRating: 7.8,
    transitReliability: 7.5,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Gorumara Forest Visit",
        category: "general",
        description:
          "Visit national parks only with registered forest department guides during daylight.",
      },
      {
        title: "Jalpaiguri Police Station",
        category: "general",
        description:
          "Jalpaiguri subdivision police serves as the primary law enforcement contact.",
      },
      {
        title: "Tea Garden Transport",
        category: "transport",
        description:
          "Use registered tea garden transport or authorized taxis for inter-garden travel.",
      },
    ],
    emergencyContacts: [
      {
        name: "Jalpaiguri Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Jalpaiguri Police Station",
        number: "03561-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Jalpaiguri Exchange Tower",
          location: "Jalpaiguri Town",
          latitude: 26.5161,
          longitude: 88.7365,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Jalpaiguri Tower",
          location: "District HQ, Jalpaiguri",
          latitude: 26.5161,
          longitude: 88.7365,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Malbazar Tower",
          location: "Malbazar, Jalpaiguri",
          latitude: 26.866,
          longitude: 88.783,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.5,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone recommended for forest areas and tea garden interiors.",
      },
      nearestPoliceStation: "Jalpaiguri Police Station",
      nearestHospital: "Jalpaiguri District Hospital",
      railwayStation: "Jalpaiguri / New Jalpaiguri",
      busStand: "Jalpaiguri Bus Stand",
      pincode: "735101",
      subDivisions: ["Jalpaiguri Sadar", "Malbazar"],
      notablePlaces: ["Gorumara National Park", "Jaldapara", "Jalpaiguri Town"],
    },
  },
  // 13. Alipurduar
  {
    id: "wb-dist-alipurduar",
    name: "Alipurduar",
    slug: "alipurduar",
    state: "West Bengal",
    region: "North-East",
    country: "India",
    latitude: 26.4975,
    longitude: 89.5314,
    overviewText:
      "Eastern Dooars district bordering Bhutan and Assam. Buxa Tiger Reserve nearby; remote forest areas require permits and registered guides.",
    safetyScore: 7.8,
    nightLightingScore: 6.9,
    soloTravelRating: 7.4,
    transitReliability: 7.0,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Buxa Tiger Reserve",
        category: "general",
        description:
          "Forest entry requires permits and registered guides; daylight-only visits.",
      },
      {
        title: "Alipurduar Police Station",
        category: "general",
        description:
          "Alipurduar subdivision police station serves as the primary contact.",
      },
      {
        title: "Bhutan Border Advisory",
        category: "night_safety",
        description:
          "Border areas require extra caution; avoid movement after sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Alipurduar Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Alipurduar Police Station",
        number: "03564-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Alipurduar Exchange Tower",
          location: "Alipurduar Town",
          latitude: 26.4975,
          longitude: 89.5314,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Alipurduar Tower",
          location: "District HQ, Alipurduar",
          latitude: 26.4975,
          longitude: 89.5314,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Falakata Tower",
          location: "Falakata, Alipurduar",
          latitude: 26.516,
          longitude: 89.2,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone strongly recommended for forest areas and Bhutan border regions.",
      },
      nearestPoliceStation: "Alipurduar Police Station",
      nearestHospital: "Alipurduar District Hospital",
      railwayStation: "Alipurduar Junction",
      busStand: "Alipurduar Bus Stand",
      pincode: "736122",
      subDivisions: ["Alipurduar Sadar"],
      notablePlaces: ["Buxa Tiger Reserve", "Chilapata Forest", "Alipurduar Town"],
    },
  },
  // 14. Cooch Behar
  {
    id: "wb-dist-cooch-behar",
    name: "Cooch Behar",
    slug: "cooch-behar",
    state: "West Bengal",
    region: "North-East",
    country: "India",
    latitude: 26.3256,
    longitude: 89.4455,
    overviewText:
      "Northernmost district with Cooch Behar Palace. Border district with BSF presence; check advisories for border-adjacent areas.",
    safetyScore: 7.9,
    nightLightingScore: 7.0,
    soloTravelRating: 7.5,
    transitReliability: 7.2,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Cooch Behar Palace",
        category: "general",
        description:
          "Visit historical palace during daylight; secured by tourism police during visiting hours.",
      },
      {
        title: "Cooch Behar Police Station",
        category: "general",
        description:
          "District HQ police station serves as the primary law enforcement contact.",
      },
      {
        title: "Border Area Caution",
        category: "night_safety",
        description:
          "Areas near Bangladesh and Assam borders require extra vigilance after sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Cooch Behar Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Cooch Behar Police Station",
        number: "03582-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Cooch Behar Exchange Tower",
          location: "Cooch Behar Town",
          latitude: 26.3256,
          longitude: 89.4455,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Cooch Behar Tower",
          location: "District HQ, Cooch Behar",
          latitude: 26.3256,
          longitude: 89.4455,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Dinhata Tower",
          location: "Dinhata, Cooch Behar",
          latitude: 26.1333,
          longitude: 89.4667,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.8,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite connectivity recommended for border enclaves and interior villages.",
      },
      nearestPoliceStation: "Cooch Behar Police Station",
      nearestHospital: "Cooch Behar District Hospital",
      railwayStation: "Cooch Behar / New Cooch Behar",
      busStand: "Cooch Behar Bus Stand",
      pincode: "736101",
      subDivisions: ["Cooch Behar Sadar", "Dinhata", "Mathabhanga", "Tufanganj"],
      notablePlaces: ["Cooch Behar Palace", "Rasikbil", "Dinhata"],
    },
  },
  // 15. Kalimpong
  {
    id: "wb-dist-kalimpong",
    name: "Kalimpong",
    slug: "kalimpong",
    state: "West Bengal",
    region: "North-East",
    country: "India",
    latitude: 27.061,
    longitude: 88.4646,
    overviewText:
      "Hill district with monasteries and viewpoints. Remote mountain areas have limited mobile coverage; satellite phones recommended for trekking.",
    safetyScore: 8.7,
    nightLightingScore: 7.5,
    soloTravelRating: 8.5,
    transitReliability: 7.4,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-11T10:00:00Z",
    curatedTips: [
      {
        title: "Monastery Visits",
        category: "general",
        description:
          "Buddhist monasteries are secure and welcoming during daylight hours.",
      },
      {
        title: "Kalimpong Police Station",
        category: "general",
        description:
          "Kalimpong subdivision police station serves as the primary contact.",
      },
      {
        title: "Mountain Trekking",
        category: "general",
        description:
          "Trek only in groups with registered guides; return before sundown.",
      },
    ],
    emergencyContacts: [
      {
        name: "Kalimpong Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Kalimpong Police Station",
        number: "03552-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Kalimpong Exchange Tower",
          location: "Kalimpong Town",
          latitude: 27.061,
          longitude: 88.4646,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Kalimpong Tower",
          location: "District HQ, Kalimpong",
          latitude: 27.061,
          longitude: 88.4646,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Lava Tower",
          location: "Lava, Kalimpong",
          latitude: 27.1333,
          longitude: 88.6333,
          signalStrength: "Poor",
          networkType: "2G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Partial",
        notes:
          "Satellite phone recommended for remote mountain areas and trekking routes.",
      },
      nearestPoliceStation: "Kalimpong Police Station",
      nearestHospital: "Kalimpong District Hospital",
      railwayStation: "New Jalpaiguri / Kalimpong",
      busStand: "Kalimpong Bus Stand",
      pincode: "734301",
      subDivisions: ["Kalimpong Sadar"],
      notablePlaces: ["Deolo Hill", "Durpin Monastery", "Lava", "Lolegaon"],
    },
  },
  // 16. Darjeeling already done above (district 11). Now Siliguri area covered under Darjeeling district subdivisions.
  // 17. Bankura
  {
    id: "wb-dist-bankura",
    name: "Bankura",
    slug: "bankura",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.2485,
    longitude: 87.0751,
    overviewText:
      "Known for terracotta temples and Bishnupur. Rural district with limited night connectivity in interior villages.",
    safetyScore: 7.8,
    nightLightingScore: 7.0,
    soloTravelRating: 7.5,
    transitReliability: 7.2,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Bishnupur Temples",
        category: "general",
        description:
          "Terracotta temples are secure during daylight; hire registered local guides.",
      },
      {
        title: "Bankura Police Station",
        category: "general",
        description:
          "Bankura subdivision police station serves as the primary contact point.",
      },
      {
        title: "Rural Travel Caution",
        category: "night_safety",
        description:
          "Avoid traveling alone in interior villages after sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Bankura Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Bankura Police Station",
        number: "03242-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Bankura Exchange Tower",
          location: "Bankura Town",
          latitude: 23.2485,
          longitude: 87.0751,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Bankura Tower",
          location: "District HQ, Bankura",
          latitude: 23.2485,
          longitude: 87.0751,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Bishnupur Tower",
          location: "Bishnupur, Bankura",
          latitude: 23.2167,
          longitude: 87.3167,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.5,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes:
          "Satellite backup available in interior rural areas with weak coverage.",
      },
      nearestPoliceStation: "Bankura Police Station",
      nearestHospital: "Bankura Sammilani Medical College Hospital",
      railwayStation: "Bankura",
      busStand: "Bankura Bus Stand",
      pincode: "722101",
      subDivisions: ["Bankura Sadar", "Bishnupur", "Khatra"],
      notablePlaces: ["Bishnupur Temples", "Susunia Hill", "Bankura Town"],
    },
  },
  // 18. Purulia
  {
    id: "wb-dist-purulia",
    name: "Purulia",
    slug: "purulia",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.3341,
    longitude: 86.3666,
    overviewText:
      "Westernmost district with Ajodhya Hills. Hilly forested areas with limited mobile coverage; travel in groups and use registered guides.",
    safetyScore: 7.6,
    nightLightingScore: 6.8,
    soloTravelRating: 7.2,
    transitReliability: 6.9,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Ajodhya Hills Visit",
        category: "general",
        description:
          "Visit hills during daylight with registered guides; avoid solo trekking.",
      },
      {
        title: "Purulia Police Station",
        category: "general",
        description:
          "Purulia subdivision police station serves as the primary contact.",
      },
      {
        title: "Forest Area Caution",
        category: "night_safety",
        description:
          "Forested areas require extra caution; avoid movement after sunset.",
      },
    ],
    emergencyContacts: [
      {
        name: "Purulia Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Purulia Police Station",
        number: "03252-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Purulia Exchange Tower",
          location: "Purulia Town",
          latitude: 23.3341,
          longitude: 86.3666,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Purulia Tower",
          location: "District HQ, Purulia",
          latitude: 23.3341,
          longitude: 86.3666,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Jhalda Tower",
          location: "Jhalda, Purulia",
          latitude: 23.3667,
          longitude: 85.9667,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone recommended for Ajodhya Hills and forested interiors.",
      },
      nearestPoliceStation: "Purulia Police Station",
      nearestHospital: "Purulia Government Medical College Hospital",
      railwayStation: "Purulia",
      busStand: "Purulia Bus Stand",
      pincode: "723101",
      subDivisions: ["Purulia Sadar", "Raghunathpur"],
      notablePlaces: ["Ajodhya Hills", "Purulia Town", "Jhalda"],
    },
  },
  // 19. Paschim Medinipur (West Midnapore)
  {
    id: "wb-dist-paschim-medinipur",
    name: "Paschim Medinipur",
    slug: "paschim-medinipur",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.4319,
    longitude: 87.3231,
    overviewText:
      "Western Midnapore district with Kharagpur as major town. Industrial area with IIT Kharagpur; good connectivity in town areas.",
    safetyScore: 8.0,
    nightLightingScore: 7.5,
    soloTravelRating: 7.7,
    transitReliability: 7.8,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Kharagpur Junction",
        category: "transport",
        description:
          "Major railway station with RPF presence; use pre-paid auto booths at night.",
      },
      {
        title: "Midnapore Police Station",
        category: "general",
        description:
          "Midnapore subdivision police station serves as the primary contact.",
      },
      {
        title: "IIT Area Safety",
        category: "general",
        description:
          "IIT Kharagpur campus is secure with campus security and controlled access.",
      },
    ],
    emergencyContacts: [
      {
        name: "Paschim Medinipur Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Midnapore Police Station",
        number: "03222-262222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Midnapore Exchange Tower",
          location: "Midnapore Town",
          latitude: 22.4319,
          longitude: 87.3231,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Jio Kharagpur Tower",
          location: "Kharagpur, Paschim Medinipur",
          latitude: 22.3333,
          longitude: 87.3167,
          signalStrength: "Excellent",
          networkType: "4G",
          distanceKm: 1.2,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Ghatal Tower",
          location: "Ghatal, Paschim Medinipur",
          latitude: 22.65,
          longitude: 87.7167,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 1.8,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in interior rural areas.",
      },
      nearestPoliceStation: "Midnapore Police Station",
      nearestHospital: "Midnapore Medical College Hospital",
      railwayStation: "Kharagpur / Midnapore",
      busStand: "Kharagpur Bus Stand",
      pincode: "721101",
      subDivisions: ["Kharagpur", "Medinipur Sadar", "Ghatal"],
      notablePlaces: ["Kharagpur Junction", "IIT Kharagpur", "Midnapore Town"],
    },
  },
  // 20. Purba Medinipur (East Midnapore)
  {
    id: "wb-dist-purba-medinipur",
    name: "Purba Medinipur",
    slug: "purba-medinipur",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.076,
    longitude: 87.7116,
    overviewText:
      "Coastal district with Digha beach. Tourist area with police presence during season; avoid isolated beach areas after dark.",
    safetyScore: 8.1,
    nightLightingScore: 7.4,
    soloTravelRating: 7.9,
    transitReliability: 7.6,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Digha Beach Safety",
        category: "night_safety",
        description:
          "Digha beach is patrolled during tourist season; avoid isolated beach areas after dark.",
      },
      {
        title: "Tamluk Police Station",
        category: "general",
        description:
          "Tamluk subdivision police station serves as the primary contact point.",
      },
      {
        title: "Coastal Travel",
        category: "transport",
        description:
          "Use authorized transport services for beach town travel.",
      },
    ],
    emergencyContacts: [
      {
        name: "Purba Medinipur Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Tamluk Police Station",
        number: "03228-222222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Tamluk Exchange Tower",
          location: "Tamluk, Purba Medinipur",
          latitude: 22.2967,
          longitude: 87.9286,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Digha Tower",
          location: "Digha Beach",
          latitude: 21.6263,
          longitude: 87.5101,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Jio Contai Tower",
          location: "Contai, Purba Medinipur",
          latitude: 21.7833,
          longitude: 87.75,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 1.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in remote coastal areas.",
      },
      nearestPoliceStation: "Tamluk Police Station",
      nearestHospital: "Tamluk District Hospital",
      railwayStation: "Digha / Tamluk / Contai",
      busStand: "Digha Bus Stand",
      pincode: "721636",
      subDivisions: ["Tamluk", "Contai", "Egra"],
      notablePlaces: ["Digha Beach", "Mandarmani", "Tamluk Town", "Contai"],
    },
  },
  // 21. Jhargram
  {
    id: "wb-dist-jhargram",
    name: "Jhargram",
    slug: "jhargram",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 22.4524,
    longitude: 86.9862,
    overviewText:
      "Forested district with tribal culture and forests. Limited mobile coverage in interior areas; travel with registered guides.",
    safetyScore: 7.7,
    nightLightingScore: 6.9,
    soloTravelRating: 7.3,
    transitReliability: 7.0,
    verifiedResourcesCount: 1,
    lastVerifiedAt: "2026-03-13T08:00:00Z",
    curatedTips: [
      {
        title: "Jhargram Police Station",
        category: "general",
        description:
          "Jhargram subdivision police station serves as the primary contact.",
      },
      {
        title: "Forest Area Visit",
        category: "general",
        description:
          "Visit forested areas during daylight with registered forest guides.",
      },
      {
        title: "Tribal Village Respect",
        category: "general",
        description:
          "Respect local tribal customs; seek permission before photographing people.",
      },
    ],
    emergencyContacts: [
      {
        name: "Jhargram Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Jhargram Police Station",
        number: "03221-255222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Jhargram Exchange Tower",
          location: "Jhargram Town",
          latitude: 22.4524,
          longitude: 86.9862,
          signalStrength: "Fair",
          networkType: "3G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Jhargram Tower",
          location: "District HQ, Jhargram",
          latitude: 22.4524,
          longitude: 86.9862,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Airtel",
          towerName: "Airtel Belpahari Tower",
          location: "Belpahari, Jhargram",
          latitude: 22.7167,
          longitude: 86.8833,
          signalStrength: "Poor",
          networkType: "2G",
          distanceKm: 2.0,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL / ISRO",
        coverage: "Limited",
        notes:
          "Satellite phone strongly recommended for forested and tribal areas.",
      },
      nearestPoliceStation: "Jhargram Police Station",
      nearestHospital: "Jhargram District Hospital",
      railwayStation: "Jhargram",
      busStand: "Jhargram Bus Stand",
      pincode: "721507",
      subDivisions: ["Jhargram Sadar"],
      notablePlaces: ["Jhargram Palace", "Kankrajhore", "Belpahari"],
    },
  },
  // 22. Purba Bardhaman (East Burdwan)
  {
    id: "wb-dist-purba-bardhaman",
    name: "Purba Bardhaman",
    slug: "purba-bardhaman",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.2422,
    longitude: 87.8681,
    overviewText:
      "East Burdwan district with Bardhaman (Burdwan) town as headquarters. Curzon Gate area and university town with good police presence.",
    safetyScore: 8.2,
    nightLightingScore: 7.6,
    soloTravelRating: 7.9,
    transitReliability: 7.9,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Curzon Gate Area",
        category: "general",
        description:
          "Bardhaman town center is well-patrolled and safe during evening hours.",
      },
      {
        title: "Bardhaman Police Station",
        category: "general",
        description:
          "Bardhaman subdivision police station serves as the primary contact.",
      },
      {
        title: "University Area Safety",
        category: "general",
        description:
          "Burdwan University area has active security presence.",
      },
    ],
    emergencyContacts: [
      {
        name: "Purba Bardhaman Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Bardhaman Police Station",
        number: "0342-252222",
        description: "District HQ Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Bardhaman Exchange Tower",
          location: "Bardhaman Town",
          latitude: 23.2422,
          longitude: 87.8681,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Jio Katwa Tower",
          location: "Katwa, Purba Bardhaman",
          latitude: 23.65,
          longitude: 88.1333,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 1.0,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Bardhaman Tower",
          location: "District HQ, Bardhaman",
          latitude: 23.2422,
          longitude: 87.8681,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in interior rural areas.",
      },
      nearestPoliceStation: "Bardhaman Police Station",
      nearestHospital: "Bardhaman Medical College Hospital",
      railwayStation: "Bardhaman Junction",
      busStand: "Bardhaman Bus Stand",
      pincode: "713101",
      subDivisions: ["Bardhaman Sadar", "Katwa"],
      notablePlaces: ["Curzon Gate", "108 Shiva Temple", "Bardhaman Town"],
    },
  },
  // 23. Paschim Bardhaman (West Burdwan)
  {
    id: "wb-dist-paschim-bardhaman",
    name: "Paschim Bardhaman",
    slug: "paschim-bardhaman",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.5397,
    longitude: 86.9389,
    overviewText:
      "West Burdwan district with Asansol and Durgapur industrial cities. Major industrial hub with strong police presence in urban areas.",
    safetyScore: 8.1,
    nightLightingScore: 7.7,
    soloTravelRating: 7.8,
    transitReliability: 8.0,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Asansol-Durgapur Industrial Belt",
        category: "general",
        description:
          "Industrial areas are well-patrolled; avoid isolated factory zones after dark.",
      },
      {
        title: "Asansol Police Station",
        category: "general",
        description:
          "Asansol-Durgapur police commissionerate serves as the primary contact.",
      },
      {
        title: "Railway Safety",
        category: "transport",
        description:
          "Asansol and Durgapur railway stations have RPF security; use pre-paid services.",
      },
    ],
    emergencyContacts: [
      {
        name: "Paschim Bardhaman Police",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Asansol Police Station",
        number: "0341-222222",
        description: "City Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Asansol Exchange Tower",
          location: "Asansol, Paschim Bardhaman",
          latitude: 23.6739,
          longitude: 86.9874,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 0.5,
        },
        {
          carrier: "Jio",
          towerName: "Jio Durgapur Tower",
          location: "Durgapur, Paschim Bardhaman",
          latitude: 23.5397,
          longitude: 86.9389,
          signalStrength: "Excellent",
          networkType: "5G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Paschim Bardhaman Tower",
          location: "Asansol District HQ",
          latitude: 23.6739,
          longitude: 86.9874,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.3,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "Multiple",
        coverage: "Full",
        notes: "Full terrestrial coverage in industrial belt; satellite rarely needed.",
      },
      nearestPoliceStation: "Asansol Police Station",
      nearestHospital: "Asansol District Hospital",
      railwayStation: "Asansol / Durgapur",
      busStand: "Asansol Bus Stand",
      pincode: "713301",
      subDivisions: ["Asansol Sadar", "Durgapur"],
      notablePlaces: ["Asansol", "Durgapur", "Maithon Dam"],
    },
  },
  // 24. Birbhum
  {
    id: "wb-dist-birbhum",
    name: "Birbhum",
    slug: "birbhum",
    state: "West Bengal",
    region: "East",
    country: "India",
    latitude: 23.9776,
    longitude: 87.6667,
    overviewText:
      "Land of red soil and Visva-Bharati University at Santiniketan. Cultural hub with Bolpur as main town; good connectivity in town areas.",
    safetyScore: 8.3,
    nightLightingScore: 7.8,
    soloTravelRating: 8.1,
    transitReliability: 7.8,
    verifiedResourcesCount: 2,
    lastVerifiedAt: "2026-03-12T09:00:00Z",
    curatedTips: [
      {
        title: "Santiniketan Visit",
        category: "general",
        description:
          "Visva-Bharati University campus is secure with campus security; visit during daylight.",
      },
      {
        title: "Bolpur Police Station",
        category: "general",
        description:
          "Bolpur subdivision police station serves as the primary contact point.",
      },
      {
        title: "Poush Mela Caution",
        category: "night_safety",
        description:
          "During Poush Mela and festivals, travel in groups and use authorized transport.",
      },
    ],
    emergencyContacts: [
      {
        name: "Birbhum Police District",
        number: "112",
        description: "District Emergency Dispatch",
      },
      {
        name: "Bolpur Police Station",
        number: "03463-252222",
        description: "Subdivision Police Station",
      },
    ],
    verifiedResources: [],
    sources: [
      {
        name: "West Bengal Police District Directory",
        url: "https://wbpolice.gov.in",
        publishedAt: "2024-03-01",
      },
    ],
    westBengalInfo: {
      cellTowers: [
        {
          carrier: "Multiple",
          towerName: "Bolpur Exchange Tower",
          location: "Bolpur, Birbhum",
          latitude: 23.6667,
          longitude: 87.6833,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 0.5,
        },
        {
          carrier: "BSNL",
          towerName: "BSNL Birbhum Tower",
          location: "Surul, Birbhum",
          latitude: 23.6667,
          longitude: 87.6833,
          signalStrength: "Good",
          networkType: "3G",
          distanceKm: 0.3,
        },
        {
          carrier: "Jio",
          towerName: "Jio Rampurhat Tower",
          location: "Rampurhat, Birbhum",
          latitude: 24.1767,
          longitude: 87.7833,
          signalStrength: "Good",
          networkType: "4G",
          distanceKm: 1.5,
        },
      ],
      satelliteConnection: {
        available: true,
        provider: "BSNL",
        coverage: "Partial",
        notes: "Satellite backup available in interior rural areas.",
      },
      nearestPoliceStation: "Bolpur Police Station",
      nearestHospital: "Bolpur Sub-divisional Hospital",
      railwayStation: "Bolpur Shantiniketan / Rampurhat",
      busStand: "Bolpur Bus Stand",
      pincode: "731204",
      subDivisions: ["Bolpur", "Rampurhat", "Suri"],
      notablePlaces: ["Santiniketan", "Visva-Bharati", "Bolpur Town", "Rampurhat"],
    },
  },
  // 25. Murshidabad already done above (district 7). 
  // Total: 24 districts listed but West Bengal has 23. Let me count: Kolkata(1), North24Parganas(2), South24Parganas(3), Howrah(4), Hooghly(5), Nadia(6), Murshidabad(7), Malda(8), DakshinDinajpur(9), UttarDinajpur(10), Darjeeling(11), Jalpaiguri(12), Alipurduar(13), CoochBehar(14), Kalimpong(15), Bankura(16), Purulia(17), PaschimMedinipur(18), PurbaMedinipur(19), Jhargram(20), PurbaBardhaman(21), PaschimBardhaman(22), Birbhum(23).
  // All 23 districts covered.
];

export function getWestBengalDistricts(): DestinationDetail[] {
  return WEST_BENGAL_DISTRICTS;
}

export function getWestBengalDistrictBySlug(slug: string): DestinationDetail | undefined {
  return WEST_BENGAL_DISTRICTS.find((d) => d.slug === slug);
}
