// ─── Chennai One style transit data (CUMTA GTFS + CMRL) ────────────────────
import cumtaMtcStopsJson from "./cumta-mtc-stops.json";
import cumtaSrrStationsJson from "./cumta-srr-stations.json";

export type CumtaMtcStop = { name: string; lat: number; lon: number; routes: string[] };
export type CumtaSrrStation = { code: string; name: string; lat: number; lon: number; line: string };

export const ALL_MTC_BUS_STOPS: CumtaMtcStop[] = cumtaMtcStopsJson as CumtaMtcStop[];
export const SUBURBAN_STATIONS: CumtaSrrStation[] = cumtaSrrStationsJson as CumtaSrrStation[];

export type MetroStation = {
  name: string;
  line: "Blue" | "Green" | "Yellow";
  interchange?: boolean;
};

export const METRO_LINE_1: MetroStation[] = [
  { name: "Wimco Nagar Depot", line: "Blue" },
  { name: "Wimco Nagar", line: "Blue" },
  { name: "Tiruvottriyur", line: "Blue" },
  { name: "Tiruvottriyur Theradi", line: "Blue" },
  { name: "Kaladipet", line: "Blue" },
  { name: "Tollgate", line: "Blue" },
  { name: "New Washermanpet", line: "Blue" },
  { name: "Tondiarpet", line: "Blue" },
  { name: "Sir Theagaraya College", line: "Blue" },
  { name: "Washermanpet", line: "Blue" },
  { name: "Mannadi", line: "Blue" },
  { name: "High Court", line: "Blue" },
  { name: "Central Metro", line: "Blue", interchange: true },
  { name: "Government Estate", line: "Blue" },
  { name: "LIC", line: "Blue" },
  { name: "Thousand Lights", line: "Blue" },
  { name: "AG-DMS", line: "Blue" },
  { name: "Teynampet", line: "Blue" },
  { name: "Nandanam", line: "Blue" },
  { name: "Saidapet", line: "Blue" },
  { name: "Little Mount", line: "Blue" },
  { name: "Guindy", line: "Blue" },
  { name: "Alandur", line: "Blue", interchange: true },
  { name: "Nanganallur Road", line: "Blue" },
  { name: "Meenambakkam", line: "Blue" },
  { name: "Airport", line: "Blue" },
];

export const METRO_LINE_2: MetroStation[] = [
  { name: "Central Metro", line: "Green", interchange: true },
  { name: "Egmore", line: "Green" },
  { name: "Nehru Park", line: "Green" },
  { name: "Pachaiyappa's College", line: "Green" },
  { name: "Kilpauk", line: "Green" },
  { name: "Shenoy Nagar", line: "Green" },
  { name: "Anna Nagar East", line: "Green" },
  { name: "Anna Nagar Tower", line: "Green" },
  { name: "Thirumangalam", line: "Green" },
  { name: "Koyambedu", line: "Green" },
  { name: "CMBT", line: "Green" },
  { name: "Arumbakkam", line: "Green" },
  { name: "Vadapalani", line: "Green" },
  { name: "Ashok Nagar", line: "Green" },
  { name: "Ekkattuthangal", line: "Green" },
  { name: "Alandur", line: "Green", interchange: true },
  { name: "St. Thomas Mount", line: "Green" },
];

// Phase 2 Corridor 4 (Yellow Line — Poonamallee Bypass ↔ Vadapalani)
export const METRO_LINE_4: MetroStation[] = [
  { name: "Poonamallee Bypass", line: "Yellow" },
  { name: "Poonamallee Bus Stand", line: "Yellow" },
  { name: "Poonamallee Government Hospital", line: "Yellow" },
  { name: "Karayanchavadi", line: "Yellow" },
  { name: "Kumananchavadi", line: "Yellow" },
  { name: "Kattupakkam", line: "Yellow" },
  { name: "Iyyappanthangal", line: "Yellow" },
  { name: "Thelliyaragaram", line: "Yellow" },
  { name: "Porur Bypass", line: "Yellow" },
  { name: "Porur Junction", line: "Yellow" },
  { name: "Alapakkam", line: "Yellow" },
  { name: "Karambakkam", line: "Yellow" },
  { name: "Valasaravakkam", line: "Yellow" },
  { name: "Alwarthirunagar", line: "Yellow" },
  { name: "Virugambakkam South", line: "Yellow" },
  { name: "Saligramam", line: "Yellow" },
  { name: "Vadapalani", line: "Yellow", interchange: true },
];

export type JourneySummary = {
  fare: number;
  stations: number;
  minutes: number;
  km: number;
  firstTrain: string;
  lastTrain: string;
  trains: { time: string; code: string }[];
};

// Meenambakkam → Government Estate (via Line 1)
export const SAMPLE_METRO_JOURNEY: JourneySummary = {
  fare: 40,
  stations: 10,
  minutes: 29,
  km: 14.72,
  firstTrain: "04:53",
  lastTrain: "23:10",
  trains: [
    { time: "05:00", code: "P2" },
    { time: "05:04", code: "P2" },
    { time: "05:07", code: "P2" },
    { time: "05:14", code: "P2" },
  ],
};

/** Compute upcoming metro departures from the current time (Chennai Metro 04:53–23:10). */
export function getUpcomingMetroTrains(now: Date = new Date(), count = 4): { time: string; code: string }[] {
  const minsNow = now.getHours() * 60 + now.getMinutes();
  const firstMin = 4 * 60 + 53; // 04:53
  const lastMin = 23 * 60 + 10; // 23:10
  const isPeak = (minsNow >= 8 * 60 && minsNow <= 11 * 60) || (minsNow >= 17 * 60 && minsNow <= 20 * 60);
  const headway = isPeak ? 4 : 6;

  // Next departure 2–5 minutes from now, or first train if outside service hours
  let startMin = minsNow < firstMin || minsNow > lastMin ? firstMin : minsNow + 2;
  const out: { time: string; code: string }[] = [];
  for (let i = 0; i < count; i++) {
    const m = startMin + i * headway;
    if (m > lastMin && minsNow <= lastMin) break;
    const wrapped = m % (24 * 60);
    const hh = String(Math.floor(wrapped / 60)).padStart(2, "0");
    const mm = String(wrapped % 60).padStart(2, "0");
    out.push({ time: `${hh}:${mm}`, code: "P2" });
  }
  return out.length > 0 ? out : SAMPLE_METRO_JOURNEY.trains.slice(0, count);
}

export const METRO_ROUTE_INFO: string[] = [
  "Meenambakkam",
  "Nanganallur Road",
  "Alandur",
  "Saidapet",
  "Nandanam",
  "Teynampet",
  "AG-DMS",
  "Thousand Lights",
  "LIC",
  "Government Estate",
];

export type RouteHop = {
  name: string;
  line: "Blue" | "Green" | "Yellow";
  isInterchange?: boolean;
};

/** Compute the shortest station-by-station Metro path across Blue, Green, and Yellow lines. */
export function findMetroRoute(fromName: string, toName: string): RouteHop[] {
  if (!fromName || !toName || fromName === toName) return [];

  const lines: { line: "Blue" | "Green" | "Yellow"; stations: MetroStation[] }[] = [
    { line: "Blue", stations: METRO_LINE_1 },
    { line: "Green", stations: METRO_LINE_2 },
    { line: "Yellow", stations: METRO_LINE_4 },
  ];

  // Build adjacency list keyed by "Line:Name" so line transfers at shared stations are explicit
  const adj = new Map<string, { next: string; cost: number }[]>();
  const addEdge = (a: string, b: string, cost: number) => {
    if (!adj.has(a)) adj.set(a, []);
    adj.get(a)!.push({ next: b, cost });
  };

  const nameToNodes = new Map<string, string[]>();
  for (const { line, stations } of lines) {
    for (let i = 0; i < stations.length; i++) {
      const key = `${line}:${stations[i].name}`;
      if (!nameToNodes.has(stations[i].name)) nameToNodes.set(stations[i].name, []);
      nameToNodes.get(stations[i].name)!.push(key);
      if (i > 0) {
        const prevKey = `${line}:${stations[i - 1].name}`;
        addEdge(prevKey, key, 1);
        addEdge(key, prevKey, 1);
      }
    }
  }

  // Connect interchange nodes (same station name on different lines, small transfer penalty = 2)
  for (const nodes of nameToNodes.values()) {
    if (nodes.length > 1) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          addEdge(nodes[i], nodes[j], 2);
          addEdge(nodes[j], nodes[i], 2);
        }
      }
    }
  }

  const startNodes = nameToNodes.get(fromName) ?? [];
  const endSet = new Set(nameToNodes.get(toName) ?? []);
  if (startNodes.length === 0 || endSet.size === 0) return [];

  // Dijkstra for shortest path with minimum transfers
  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const queue: { node: string; d: number }[] = [];

  for (const s of startNodes) {
    dist.set(s, 0);
    prev.set(s, null);
    queue.push({ node: s, d: 0 });
  }

  let targetNode: string | null = null;
  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift()!;
    if (endSet.has(cur.node)) {
      targetNode = cur.node;
      break;
    }
    if (cur.d > (dist.get(cur.node) ?? Infinity)) continue;
    for (const edge of adj.get(cur.node) ?? []) {
      const nd = cur.d + edge.cost;
      if (nd < (dist.get(edge.next) ?? Infinity)) {
        dist.set(edge.next, nd);
        prev.set(edge.next, cur.node);
        queue.push({ node: edge.next, d: nd });
      }
    }
  }

  if (!targetNode) return [];

  const rawPath: string[] = [];
  let walk: string | null = targetNode;
  while (walk) {
    rawPath.unshift(walk);
    walk = prev.get(walk) ?? null;
  }

  const result: RouteHop[] = [];
  for (const node of rawPath) {
    const [line, ...rest] = node.split(":");
    const name = rest.join(":");
    const last = result[result.length - 1];
    if (last && last.name === name) {
      // Line transfer occurred at this station
      last.isInterchange = true;
      last.line = line as "Blue" | "Green" | "Yellow";
    } else {
      result.push({ name, line: line as "Blue" | "Green" | "Yellow" });
    }
  }
  return result;
}

// ─── MTC buses ───────────────────────────────────────────────────────────────

export type LiveBus = {
  routeNo: string;
  name: string;
  via: string;
  destination: string;
  arrivalTime: string;
  etaMin: number;
  status: "On Time" | "Delayed" | "Approaching" | "Arriving";
  stopsAway: number;
  occupancy: "Low" | "Moderate" | "High";
  fare: number;
  type: "Ordinary" | "Express" | "Deluxe" | "AC";
};

export const LIVE_BUSES: LiveBus[] = [
  {
    routeNo: "578",
    name: "Sriperumbudur Bus",
    via: "Via Chennai - Bengaluru Hwy",
    destination: "Sriperumbudur Bus Stop",
    arrivalTime: "4:35 PM",
    etaMin: 22,
    status: "On Time",
    stopsAway: 7,
    occupancy: "Moderate",
    fare: 35,
    type: "Deluxe",
  },
  {
    routeNo: "21G",
    name: "GST Road Express",
    via: "Via GST Road",
    destination: "Tambaram Sanatorium",
    arrivalTime: "4:52 PM",
    etaMin: 14,
    status: "Approaching",
    stopsAway: 3,
    occupancy: "High",
    fare: 25,
    type: "Express",
  },
  {
    routeNo: "1A",
    name: "Marina Beach Rider",
    via: "Via Kamarajar Salai",
    destination: "Thiruvanmiyur",
    arrivalTime: "5:04 PM",
    etaMin: 26,
    status: "Delayed",
    stopsAway: 11,
    occupancy: "Moderate",
    fare: 15,
    type: "Ordinary",
  },
  {
    routeNo: "570",
    name: "Oragadam IT Corridor",
    via: "Via Outer Ring Rd",
    destination: "Sriperumbudur",
    arrivalTime: "5:18 PM",
    etaMin: 40,
    status: "On Time",
    stopsAway: 15,
    occupancy: "Low",
    fare: 45,
    type: "AC",
  },
];

export const BUS_STOPS_578: { name: string; eta?: string; passed?: boolean }[] = [
  { name: "CMBT Koyambedu", eta: "4:13 PM", passed: true },
  { name: "Maduravoyal", eta: "4:19 PM", passed: true },
  { name: "Porur Junction", eta: "4:24 PM", passed: true },
  { name: "Mount Poonamallee", eta: "4:27 PM", passed: true },
  { name: "Poonamallee Terminus", eta: "4:31 PM", passed: false },
  { name: "Thirumazhisai", eta: "4:33 PM", passed: false },
  { name: "Nazarethpettai", eta: "4:34 PM", passed: false },
  { name: "Irungattukottai", eta: "4:35 PM", passed: false },
  { name: "Sriperumbudur Bus Stop", eta: "4:47 PM", passed: false },
];

export const BUS_ALERTS: { icon: string; title: string; time: string; body: string }[] = [
  {
    icon: "bus",
    title: "Route 578 departed Poonamallee",
    time: "2 min ago",
    body: "Bus is running on schedule. Next stop: Thirumazhisai.",
  },
  {
    icon: "clock",
    title: "Peak hour notice",
    time: "15 min ago",
    body: "Expect moderate crowding on NH4 corridor between 4 PM - 7 PM.",
  },
  {
    icon: "shield",
    title: "Safety ride enabled",
    time: "1 hr ago",
    body: "Live location sharing is ON for this journey with your trusted contacts.",
  },
];

// ─── Explore places ──────────────────────────────────────────────────────────

export type Place = {
  name: string;
  area: string;
  category: "Heritage" | "Museum" | "Park" | "Beach" | "Temple";
  distance: string;
  rating: number;
  art: "fort" | "museum" | "park" | "beach" | "temple" | "vivek" | "planet";
  blurb: string;
};

export const EXPLORE_PLACES: Place[] = [
  { name: "Fort St. George", area: "Rajaji Salai, George Town", category: "Heritage", distance: "3.2 km", rating: 4.5, art: "fort", blurb: "1644 fortress, seat of Tamil Nadu's government" },
  { name: "Kapaleeshwarar Temple", area: "Mylapore", category: "Temple", distance: "5.8 km", rating: 4.7, art: "temple", blurb: "7th-century Dravidian temple with towering gopuram" },
  { name: "San Thome Basilica", area: "Santhome", category: "Heritage", distance: "6.1 km", rating: 4.6, art: "vivek", blurb: "Neo-Gothic cathedral by the Marina shore" },
  { name: "Government Museum", area: "Pantheon Rd, Egmore", category: "Museum", distance: "2.4 km", rating: 4.3, art: "museum", blurb: "1851 museum with bronze gallery & artefacts" },
  { name: "Birla Planetarium", area: "Gandhi Mandapam Rd", category: "Museum", distance: "7.5 km", rating: 4.4, art: "planet", blurb: "Dome theatre with cosmic sky shows" },
  { name: "Guindy National Park", area: "Sardar Patel Rd", category: "Park", distance: "9.8 km", rating: 4.4, art: "park", blurb: "City forest with blackbucks & snake park" },
  { name: "Semmozhi Poonga", area: "Cathedral Rd", category: "Park", distance: "4.0 km", rating: 4.5, art: "park", blurb: "20-acre botanical garden in the heart of the city" },
  { name: "Marina Beach", area: "Kamarajar Salai", category: "Beach", distance: "3.9 km", rating: 4.6, art: "beach", blurb: "India's longest urban beach promenade" },
];

// ─── GCC city services ───────────────────────────────────────────────────────

export type CityService = {
  name: string;
  desc: string;
  icon: string;
  color: string; // tailwind bg for icon chip
  badge?: string;
};

export const CITY_SERVICES: CityService[] = [
  { name: "CUMTA Datasets", desc: "Open GTFS data", icon: "database", color: "bg-blue-100 text-blue-700", badge: "Open" },
  { name: "Property Tax", desc: "Pay & receipts", icon: "building", color: "bg-rose-100 text-rose-600", badge: "Due" },
  { name: "Water & Sewage", desc: "Metro water bill", icon: "droplet", color: "bg-sky-100 text-sky-600" },
  { name: "Birth Certificate", desc: "Apply & download", icon: "baby", color: "bg-amber-100 text-amber-600" },
  { name: "Death Certificate", desc: "Apply & download", icon: "file", color: "bg-slate-100 text-slate-600" },
  { name: "Trade License", desc: "Renew & track", icon: "store", color: "bg-emerald-100 text-emerald-600" },
  { name: "Grievance", desc: "Lodge complaint", icon: "megaphone", color: "bg-orange-100 text-orange-600" },
  { name: "Marriage Reg.", desc: "Certificates", icon: "heart", color: "bg-pink-100 text-pink-600" },
  { name: "Building Plan", desc: "Approvals", icon: "ruler", color: "bg-indigo-100 text-indigo-600" },
  { name: "Street Lights", desc: "Fault reporting", icon: "lamp", color: "bg-yellow-100 text-yellow-700" },
  { name: "Garbage", desc: "Solid waste", icon: "trash", color: "bg-teal-100 text-teal-600" },
  { name: "Public Health", desc: "Clinics & camps", icon: "health", color: "bg-red-100 text-red-600" },
  { name: "Parks & Play", desc: "Facilities", icon: "tree", color: "bg-green-100 text-green-700" },
];

// ─── Promo carousel ──────────────────────────────────────────────────────────

export type Promo = {
  title: string;
  subtitle: string;
  cta: string;
  action: "safety" | "live" | "ticket";
  art: "sos" | "bus" | "qr";
};

export const PROMOS: Promo[] = [
  { title: "Setup Safety Now!", subtitle: "Safe and Reliable Rides", cta: "Set up", action: "safety", art: "sos" },
  { title: "Track Buses Live", subtitle: "Real-time arrivals on the map", cta: "Track", action: "live", art: "bus" },
  { title: "Scan & Book Tickets", subtitle: "QR ticketing across MTC buses", cta: "Book", action: "ticket", art: "qr" },
];

// ─── Tickets ─────────────────────────────────────────────────────────────────

export type ActiveTicket = {
  id: string;
  mode: "bus" | "metro" | "train";
  from: string;
  to: string;
  passengers: number;
  fare: number;
  validTill: string;
  issued: string;
};

export const ACTIVE_TICKET: ActiveTicket = {
  id: "MTX-8821-4402",
  mode: "metro",
  from: "Government Estate",
  to: "Meenambakkam",
  passengers: 1,
  fare: 32,
  validTill: "Today, 9:45 PM",
  issued: "3:47 PM",
};

export const TICKET_HISTORY: { id: string; mode: "bus" | "metro" | "train" | "pass"; title: string; sub: string; fare: number; date: string }[] = [
  { id: "MTB-7710-9931", mode: "bus", title: "Bus 21G · Broadway → Tambaram", sub: "1 passenger · Deluxe", fare: 27, date: "Yesterday" },
  { id: "MTX-6604-8120", mode: "metro", title: "Metro · Guindy → Central Metro", sub: "2 passengers · 20% QR off", fare: 48, date: "Nov 2" },
  { id: "UTS-4910-2218", mode: "train", title: "Suburban · Minjur → Chennai Central", sub: "1 adult · Second Class (II)", fare: 10, date: "Oct 28" },
  { id: "PAS-2291-0047", mode: "pass", title: "MTC Gold Pass (Non-AC)", sub: "Unlimited Ordinary/Express/Deluxe", fare: 1000, date: "Oct 1" },
];

// ─── Safety ──────────────────────────────────────────────────────────────────

export const EMERGENCY_NUMBERS: { label: string; number: string; icon: string }[] = [
  { label: "Police", number: "100", icon: "shield" },
  { label: "Ambulance", number: "108", icon: "health" },
  { label: "Fire & Rescue", number: "101", icon: "flame" },
  { label: "Women Helpline", number: "1091", icon: "phone" },
  { label: "Child Helpline", number: "1098", icon: "baby" },
  { label: "Metro Help", number: "044-2345 5100", icon: "metro" },
];

export const TRUSTED_CONTACTS: { name: string; relation: string; phone: string }[] = [
  { name: "Priya Kumar", relation: "Sister", phone: "+91 98407 22114" },
  { name: "Rahul Menon", relation: "Friend", phone: "+91 90031 58420" },
];

// ─── Chennai One v3 · CUMTA redesign (home + map) ─────────────────────────────

export const USER_AREA = "Ramapuram";
export const NEARBY_STOP = "Ramapuram Srm University";

/** Home position — SRM Easwari Engineering College area, Ramapuram. */
export const USER_LOCATION = { lat: 13.032, lon: 80.1755 };

/** Bus route 578 (CMBT → Sriperumbudur along NH4) with real-world coords. */
export const BUS_ROUTE_578_GEO: { name: string; lat: number; lon: number; passed?: boolean }[] = [
  { name: "CMBT Koyambedu", lat: 13.0674, lon: 80.1945, passed: true },
  { name: "Maduravoyal", lat: 13.0716, lon: 80.1718, passed: true },
  { name: "Porur Junction", lat: 13.0356, lon: 80.156, passed: true },
  { name: "Mount Poonamallee", lat: 13.0243, lon: 80.1285, passed: true },
  { name: "Poonamallee Terminus", lat: 13.0485, lon: 80.0962, passed: false },
  { name: "Thirumazhisai", lat: 13.0404, lon: 80.0589, passed: false },
  { name: "Nazarethpettai", lat: 13.0325, lon: 80.0335, passed: false },
  { name: "Irungattukottai", lat: 12.9956, lon: 79.9881, passed: false },
  { name: "Sriperumbudur Bus Stop", lat: 12.9682, lon: 79.952, passed: false },
];

/** Metro Blue Line journey (Meenambakkam → Government Estate) coords from CUMTA GTFS. */
export const METRO_JOURNEY_GEO: { name: string; lat: number; lon: number }[] = [
  { name: "Meenambakkam", lat: 12.9877, lon: 80.1764 },
  { name: "Nanganallur Road", lat: 12.9997, lon: 80.194 },
  { name: "Alandur", lat: 13.0043, lon: 80.2016 },
  { name: "Saidapet", lat: 13.0238, lon: 80.2283 },
  { name: "Nandanam", lat: 13.0315, lon: 80.2407 },
  { name: "Teynampet", lat: 13.0372, lon: 80.2465 },
  { name: "AG-DMS", lat: 13.0452, lon: 80.2482 },
  { name: "Thousand Lights", lat: 13.0585, lon: 80.2587 },
  { name: "LIC", lat: 13.0647, lon: 80.2663 },
  { name: "Government Estate", lat: 13.0697, lon: 80.2728 },
];

export type ModeCardId = "bus" | "metro" | "train" | "auto" | "taxi";
export const MODE_CARDS: { id: ModeCardId; label: string; sub: string }[] = [
  { id: "bus", label: "Bus", sub: "MTC · live tracking" },
  { id: "metro", label: "Metro", sub: "CMRL · QR tickets" },
  { id: "train", label: "Train", sub: "Suburban rail" },
  { id: "auto", label: "Auto", sub: "Namma Yatri" },
  { id: "taxi", label: "Taxi", sub: "Last-mile cabs" },
];

export type NearbyRouteRow = {
  code: string;
  to: string;
  kind: "live" | "scheduled";
  eta?: string;
  time?: string;
};
export type NearbyRouteGroup = { towards: string; routes: NearbyRouteRow[] };

export const NEARBY_ROUTES: NearbyRouteGroup[] = [
  {
    towards: "RAMAPURAM",
    routes: [
      { code: "S26", to: "To Valasaravakkam", kind: "live", eta: "15 MIN" },
      { code: "S20", to: "To Broadway", kind: "scheduled", time: "EXP · 5:25 PM" },
      { code: "88C", to: "To Kundrathur", kind: "scheduled", time: "5:40 PM" },
    ],
  },
  {
    towards: "PORUR",
    routes: [
      { code: "578", to: "To Sriperumbudur", kind: "live", eta: "22 MIN" },
      { code: "54P", to: "To Poonamallee", kind: "scheduled", time: "5:32 PM" },
    ],
  },
];

// Nearby map pins with real-world coordinates around Ramapuram.
export type MapPin = { name: string; lat: number; lon: number; active?: boolean };

const PRIORITY_BUS_STOPS: MapPin[] = [
  { name: "Ramapuram SRM University", lat: 13.032, lon: 80.1755, active: true },
  { name: "Minjur Bus Terminus", lat: 13.27683, lon: 80.25849, active: true },
  { name: "Ennore Depot", lat: 13.21863, lon: 80.32049, active: true },
  { name: "Kilambakkam Bus Terminus", lat: 12.87129, lon: 80.06884, active: true },
];

export const MAP_BUS_STOPS: MapPin[] = (() => {
  const seen = new Set<string>();
  const pins: MapPin[] = [];
  for (const p of PRIORITY_BUS_STOPS) {
    seen.add(p.name.toLowerCase());
    pins.push(p);
  }
  for (const s of ALL_MTC_BUS_STOPS.slice(0, 160)) {
    const key = s.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    pins.push({ name: s.name, lat: s.lat, lon: s.lon, active: s.routes.length >= 4 });
  }
  return pins;
})();

export function getNearbyRoutesForArea(
  areaLabel: string,
  nearbyStops: { name: string; category?: string }[] = [],
): NearbyRouteGroup[] {
  const cleanArea = areaLabel.replace(/\s*\(.*\)$/, "").trim() || "Chennai";
  const upperArea = cleanArea.toUpperCase();
  const secondaryStop =
    nearbyStops.find((s) => s.category === "bus" && !s.name.toLowerCase().includes(cleanArea.toLowerCase()))?.name ??
    (cleanArea.toLowerCase().includes("porur") ? "Guindy" : "CMBT Koyambedu");

  const lower = cleanArea.toLowerCase();
  if (lower.includes("ramapuram") || lower.includes("porur") || lower.includes("manapakkam")) {
    return NEARBY_ROUTES;
  }

  return [
    {
      towards: upperArea,
      routes: [
        { code: "21G", to: "To Broadway", kind: "live", eta: "6 MIN" },
        { code: "47A", to: `To ${cleanArea} Terminus`, kind: "live", eta: "14 MIN" },
        { code: "570", to: "To Kelambakkam", kind: "scheduled", time: "EXP · 10 MIN" },
      ],
    },
    {
      towards: secondaryStop.toUpperCase(),
      routes: [
        { code: "54", to: `To ${secondaryStop}`, kind: "live", eta: "9 MIN" },
        { code: "102", to: "To Siruseri IT Park", kind: "scheduled", time: "EXP · 18 MIN" },
      ],
    },
  ];
}

export const MAP_METRO_STATIONS: MapPin[] = [
  // Corridor 4 (Yellow Line — Poonamallee Bypass ↔ Vadapalani)
  { name: "Poonamallee Bypass", lat: 13.048, lon: 80.0818, active: true },
  { name: "Poonamallee Bus Stand", lat: 13.0485, lon: 80.0962, active: true },
  { name: "Poonamallee Government Hospital", lat: 13.0482, lon: 80.1045 },
  { name: "Karayanchavadi", lat: 13.0462, lon: 80.114 },
  { name: "Kumananchavadi", lat: 13.0445, lon: 80.1235 },
  { name: "Kattupakkam", lat: 13.0432, lon: 80.1325 },
  { name: "Iyyappanthangal", lat: 13.0402, lon: 80.1408 },
  { name: "Thelliyaragaram", lat: 13.038, lon: 80.1485 },
  { name: "Porur Bypass", lat: 13.0365, lon: 80.1535 },
  { name: "Porur Junction", lat: 13.0356, lon: 80.156, active: true },
  { name: "Alapakkam", lat: 13.0385, lon: 80.165 },
  { name: "Karambakkam", lat: 13.041, lon: 80.1725 },
  { name: "Valasaravakkam", lat: 13.0435, lon: 80.1805 },
  { name: "Alwarthirunagar", lat: 13.0458, lon: 80.189 },
  { name: "Virugambakkam South", lat: 13.0478, lon: 80.1975 },
  { name: "Saligramam", lat: 13.0492, lon: 80.2045 },
  // Corridor 1 & 2 (Blue & Green Lines)
  { name: "CMBT", lat: 13.0684, lon: 80.204 },
  { name: "Koyambedu", lat: 13.0732, lon: 80.1916 },
  { name: "Vadapalani", lat: 13.0509, lon: 80.212, active: true },
  { name: "Ashok Nagar", lat: 13.0354, lon: 80.211 },
  { name: "Ekkattuthangal", lat: 13.0171, lon: 80.2055 },
  { name: "Alandur", lat: 13.0043, lon: 80.2016, active: true },
  { name: "Guindy", lat: 13.0091, lon: 80.2131 },
  { name: "St. Thomas Mount", lat: 12.9949, lon: 80.1977 },
  { name: "Meenambakkam", lat: 12.9877, lon: 80.1764 },
  { name: "Airport", lat: 12.9809, lon: 80.1642 },
  { name: "Saidapet", lat: 13.0238, lon: 80.2283 },
  { name: "Nandanam", lat: 13.0315, lon: 80.2407 },
  { name: "Teynampet", lat: 13.0372, lon: 80.2465 },
  { name: "AG-DMS", lat: 13.0452, lon: 80.2482 },
  { name: "Thousand Lights", lat: 13.0585, lon: 80.2587 },
  { name: "Government Estate", lat: 13.0697, lon: 80.2728 },
  { name: "Central Metro", lat: 13.0815, lon: 80.2726, active: true },
  { name: "Egmore", lat: 13.0793, lon: 80.2614 },
  { name: "Anna Nagar Tower", lat: 13.0847, lon: 80.2089 },
];

export const MAP_RAILWAY_STATIONS: MapPin[] = SUBURBAN_STATIONS.map((s) => ({
  name: s.name,
  lat: s.lat,
  lon: s.lon,
  active: [
    "MSB", "MAS", "MS", "TBM", "CGL", "AVD", "AJJ", "TRL", "VLCY", "GDY", "STM", "MJR", "ENR", "GPD", "PON", "MBM",
  ].includes(s.code),
}));

const SUBURBAN_CORRIDOR_SEQUENCES: Record<string, string[]> = {
  "South Line (Beach – Tambaram – Chengalpattu)": [
    "Chennai Beach Jn.", "Chennai Fort", "Chennai Park", "Chennai Egmore", "Chennai Chetpat",
    "Nungambakkam", "Kodambakkam", "Mambalam", "Saidapet", "Guindy", "St. Thomas Mount",
    "Palavantangal", "Minambakkam", "Tirusulam", "Pallavaram", "Chromepet",
    "Tambaram Sanatorium", "Tambaram", "Perungalattur", "Vandalur", "Urappakkam",
    "Guduvancheri", "Potheri", "Kattangulatur", "Maraimalai Nagar Kamarajar",
    "Singaperumalkoil", "Paranur", "Chengalpattu Jn.",
  ],
  "North Line (Central – Gummidipoondi)": [
    "Chennai Central Suburban", "Basin Bridge Jn.", "Washermanpet", "Korukkupet",
    "Tondiarpet", "Voc Nagar", "Tiruvottiyur", "Wimco Nagar", "Kathivakkam",
    "Ennore", "Attippattu", "Attipattu Pudu Nagar", "Nandiyampakkam",
    "Minjur", "Anuppambattu", "Ponneri", "Kavarappettai", "Gummidipundi", "Elavur", "Arambakam",
  ],
  "West Line (Central – Arakkonam)": [
    "Chennai Central Suburban", "Basin Bridge Jn.", "Vyasarpadi Jeeva", "Perambur",
    "Perambur Loco Works", "Perambur Carriage Works", "Villivakkam", "Korattur",
    "Pattaravakkam", "Ambattur", "Tirumullaivayil", "Annanur", "Avadi",
    "Hindu College", "Pattabiram", "Nemilicherry Halt", "Tiruninravur",
    "Veppampattu", "Sevvapet Road", "Putlur Halt", "Tiruvallur", "Egattur",
    "Kadambattur", "Senji Panambakkam", "Manavur", "Tiruvalangadu", "Mosur",
    "Puliyamangalam", "Arakkonam Jn.",
  ],
  "MRTS (Beach – Velachery)": [
    "Chennai Beach Jn.", "Chennai Fort", "Chennai Park Town", "Chintadaripet",
    "Chepauk", "Tiruvallikeni", "Light House", "Mundakakanni Amman Koil",
    "Thirumayilai", "Mandaveli", "Greenways Road", "Kotturpuram",
    "Kasturba Nagar", "Indra Nagar", "Tiruvanmiyur", "Taramani", "Perungudi", "Velachery",
  ],
};

export function findSuburbanRoute(fromName: string, toName: string): {
  stations: { name: string; line: string; interchange?: boolean }[];
  interchange?: string;
} {
  if (!fromName || !toName || fromName === toName) {
    return { stations: [] };
  }
  const findLines = (name: string) =>
    Object.entries(SUBURBAN_CORRIDOR_SEQUENCES)
      .filter(([, seq]) => seq.includes(name))
      .map(([line, seq]) => ({ line, seq, idx: seq.indexOf(name) }));

  const fromLines = findLines(fromName);
  const toLines = findLines(toName);

  // Same corridor
  for (const fl of fromLines) {
    const tl = toLines.find((x) => x.line === fl.line);
    if (tl) {
      const step = fl.idx <= tl.idx ? 1 : -1;
      const stations: { name: string; line: string }[] = [];
      for (let i = fl.idx; step > 0 ? i <= tl.idx : i >= tl.idx; i += step) {
        stations.push({ name: fl.seq[i], line: fl.line });
      }
      return { stations };
    }
  }

  // Fallback via hub (Chennai Beach Jn. or Chennai Central Suburban)
  if (fromLines.length && toLines.length) {
    const fl = fromLines[0];
    const tl = toLines[0];
    const hub = fl.seq.includes("Chennai Beach Jn.") && tl.seq.includes("Chennai Beach Jn.")
      ? "Chennai Beach Jn."
      : fl.seq.includes("Chennai Central Suburban") && tl.seq.includes("Chennai Central Suburban")
        ? "Chennai Central Suburban"
        : null;
    if (hub) {
      const hubFrom = fl.seq.indexOf(hub);
      const hubTo = tl.seq.indexOf(hub);
      const leg1: { name: string; line: string; interchange?: boolean }[] = [];
      const s1 = fl.idx <= hubFrom ? 1 : -1;
      for (let i = fl.idx; s1 > 0 ? i <= hubFrom : i >= hubFrom; i += s1) {
        leg1.push({ name: fl.seq[i], line: fl.line, interchange: i === hubFrom });
      }
      const leg2: { name: string; line: string }[] = [];
      const s2 = hubTo <= tl.idx ? 1 : -1;
      for (let i = hubTo + s2; s2 > 0 ? i <= tl.idx : i >= tl.idx; i += s2) {
        leg2.push({ name: tl.seq[i], line: tl.line });
      }
      return { stations: [...leg1, ...leg2], interchange: hub };
    }
  }

  const fObj = SUBURBAN_STATIONS.find((s) => s.name === fromName);
  const tObj = SUBURBAN_STATIONS.find((s) => s.name === toName);
  return {
    stations: [
      { name: fromName, line: fObj?.line ?? "Suburban Rail" },
      { name: toName, line: tObj?.line ?? "Suburban Rail" },
    ],
  };
}

// ─── Travel passes ───────────────────────────────────────────────────────────

export type TravelPass = {
  id: string;
  name: string;
  operator: string;
  price: number;
  validity: string;
  note?: string;
  color: string;
  icon: "metro" | "bus" | "student" | "tourist";
  active?: boolean;
};

function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Official CMRL Chennai Metro fare slabs (20% off for digital App/QR tickets). */
export function calcMetroFare(fromName: string, toName: string): { standard: number; qrFare: number; km: number } {
  if (!fromName || !toName || fromName === toName) return { standard: 10, qrFare: 8, km: 1.5 };
  const p1 = MAP_METRO_STATIONS.find((s) => s.name === fromName);
  const p2 = MAP_METRO_STATIONS.find((s) => s.name === toName);
  const km = p1 && p2 ? Math.max(1.2, haversineKm(p1, p2) * 1.18) : 8.5;
  const standard = km <= 2 ? 10 : km <= 5 ? 20 : km <= 12 ? 30 : km <= 21 ? 40 : 50;
  const qrFare = Math.round(standard * 0.8); // 20% CMRL digital QR discount
  return { standard, qrFare, km: Number(km.toFixed(1)) };
}

export type BusServiceType = "Ordinary" | "Express" | "Deluxe" | "AC";

/** Official MTC Chennai stage-based bus fares by service type. */
export function calcBusFare(fromName: string, toName: string, service: BusServiceType): number {
  const p1 =
    ALL_MTC_BUS_STOPS.find((s) => s.name === fromName) ??
    MAP_BUS_STOPS.find((s) => s.name === fromName);
  const p2 =
    ALL_MTC_BUS_STOPS.find((s) => s.name === toName) ??
    MAP_BUS_STOPS.find((s) => s.name === toName);
  const km = p1 && p2 ? Math.max(1.5, haversineKm(p1, p2) * 1.2) : 8;
  const ratio = Math.min(1, km / 25);
  if (service === "Ordinary") return Math.round(5 + ratio * 19); // ₹5 – ₹24
  if (service === "Express") return Math.round(7 + ratio * 28); // ₹7 – ₹35
  if (service === "Deluxe") return Math.round(11 + ratio * 38); // ₹11 – ₹49
  return Math.round(15 + ratio * 65); // AC: ₹15 – ₹80
}

export type TrainClassType = "Second Class (II)" | "First Class (FC)";

/** Official Chennai Suburban Railway (UTS) distance-slab fares. */
export function calcTrainFare(fromName: string, toName: string, trainClass: TrainClassType): { fare: number; km: number } {
  const p1 = MAP_RAILWAY_STATIONS.find((s) => s.name === fromName);
  const p2 = MAP_RAILWAY_STATIONS.find((s) => s.name === toName);
  const km = p1 && p2 ? Math.max(2, haversineKm(p1, p2) * 1.15) : 12;
  if (trainClass === "Second Class (II)") {
    const fare = km <= 10 ? 5 : km <= 25 ? 10 : km <= 45 ? 15 : 20;
    return { fare, km: Number(km.toFixed(1)) };
  }
  const fare = km <= 10 ? 35 : km <= 25 ? 65 : km <= 45 ? 95 : 125;
  return { fare, km: Number(km.toFixed(1)) };
}

export const TRAVEL_PASSES: TravelPass[] = [
  {
    id: "bus-gold",
    name: "MTC Gold Pass (Non-AC)",
    operator: "MTC · Ordinary, Express & Deluxe",
    price: 1000,
    validity: "30 days · Unlimited Non-AC rides",
    note: "Official Chennai One MTC Pass",
    color: "#B07818",
    icon: "bus",
    active: true,
  },
  {
    id: "bus-diamond",
    name: "MTC Diamond Pass (All + AC)",
    operator: "MTC · All Buses incl. Electric AC",
    price: 2000,
    validity: "30 days · Unlimited AC & Non-AC",
    color: "#1A6FE0",
    icon: "bus",
  },
  {
    id: "metro-monthly",
    name: "CMRL Metro Monthly Pass",
    operator: "CMRL · Blue, Green & Yellow Lines",
    price: 2500,
    validity: "30 days · Unlimited Metro rides",
    color: "#1F3F66",
    icon: "metro",
  },
  {
    id: "student",
    name: "Student Concession Pass",
    operator: "MTC · School & College",
    price: 300,
    validity: "Full academic year",
    color: "#1E9E5A",
    icon: "student",
  },
  {
    id: "tourist",
    name: "CMRL Tourist Day Pass",
    operator: "CMRL · Unlimited Metro (1 Day)",
    price: 150,
    validity: "1 day · ₹50 refundable deposit",
    color: "#E8442E",
    icon: "tourist",
  },
];
