export interface LocationRoute {
  /** Destination town or city. */
  to: string;
  /** Approximate one-way road distance in kilometres. */
  km: number;
  lat: number;
  lng: number;
  note: string;
}

export interface LocationFaq {
  q: string;
  a: string;
}



export interface ServiceLocation {
  slug: string;
  name: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lede: string;
  intro: string[];
  coverage: { title: string; body: string }[];
  pickupAreas: string[];
  routes: LocationRoute[];
  faqs: LocationFaq[];
  image: string;
  imageAlt: string;
  nearby: string[];
}

/**
 * Genuine service areas in the Cuddalore–Neyveli belt. Distances are
 * approximate one-way road distances, not straight-line measurements, and
 * are used only to set expectations. The booking flow calculates the fare
 * from the selected coordinates and the vehicle tariff.
 */
export const serviceLocations: ServiceLocation[] = [
  {
    slug: "cuddalore",
    name: "Cuddalore",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.748,
    lng: 79.7714,
    metaTitle: "Taxi Service in Cuddalore | One Way Drop Taxi | Empire",
    metaDescription:
      "Book a one-way drop taxi in Cuddalore for Chennai, Puducherry, Chidambaram and beyond. Clear fares, verified drivers and payment after the trip.",
    h1: "Taxi service in Cuddalore",
    lede:
      "One-way drops and outstation cabs from Cuddalore town, the port and the SIPCOT belt — with the fare shown before you book.",
    intro: [
      "Cuddalore sits where the Gadilam river meets the Bay of Bengal, with the old town, the port and the SIPCOT industrial belt spread across a long coastal stretch. Most trips we arrange here start with a simple need: a reliable car for a Chennai airport run, a family visit to Chidambaram, or a one-way drop to Puducherry without paying for the return leg.",
      "Empire Drop Taxi is a booking desk rather than a street-hail service. You choose the pickup address, the destination and the vehicle, and the fare is calculated from the road distance before you confirm. Drivers are verified, vehicles are air-conditioned, and the fare is settled directly with the driver after the trip.",
    ],
    coverage: [
      {
        title: "Cuddalore town and Old Town",
        body: "Pickups around Manjakuppam, Thirupapuliyur, Semmandalam, Kondur and the beach road. Share a landmark or a pinned location and the driver meets you there.",
      },
      {
        title: "Port and SIPCOT belt",
        body: "Early departures for the port area and the SIPCOT industrial estate, including return drops for shift changes and business travel to Chennai.",
      },
      {
        title: "Coastal and interior villages",
        body: "Cuddalore district pickups from Varakalpattu, Killai, Parangipettai and nearby villages, subject to road access and advance booking.",
      },
    ],
    pickupAreas: [
      "Manjakuppam",
      "Thirupapuliyur",
      "Semmandalam",
      "Cuddalore Old Town",
      "Cuddalore Port",
      "SIPCOT",
      "Kondur",
      "Varakalpattu",
    ],
    routes: [
      {
        to: "Puducherry",
        km: 25,
        lat: 11.9416,
        lng: 79.8083,
        note: "The shortest outstation run from Cuddalore; useful for JIPMER, the bus stand and White Town.",
      },
      {
        to: "Chidambaram",
        km: 44,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple visits, Annamalai University and railway station transfers.",
      },
      {
        to: "Neyveli",
        km: 30,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township and industrial pickups; a common early-morning business trip.",
      },
      {
        to: "Panruti",
        km: 25,
        lat: 11.7667,
        lng: 79.55,
        note: "Cashew belt travel, bus stand pickups and connections onward to Chennai.",
      },
      {
        to: "Villupuram",
        km: 60,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction transfers and onward trains to Chennai, Trichy and Madurai.",
      },
      {
        to: "Chennai",
        km: 180,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport, Central and Egmore drops; leave enough buffer for city traffic.",
      },
      {
        to: "Trichy",
        km: 190,
        lat: 10.7905,
        lng: 78.7047,
        note: "One-way drops for Trichy airport, the junction and temple visits.",
      },
    ],
    faqs: [
      {
        q: "How do I book a taxi in Cuddalore?",
        a: "Enter your Cuddalore pickup and destination on the booking page, choose the date and time, and compare the fare for each vehicle. You confirm with your name and mobile number and pay the driver after the trip.",
      },
      {
        q: "Do you run one-way drops from Cuddalore to Chennai?",
        a: "Yes. Cuddalore to Chennai is roughly 180 km by road, and you pay for that one direction rather than a return journey. The exact fare depends on the vehicle you choose and any night charge.",
      },
      {
        q: "Can I get a pickup from Cuddalore Port or SIPCOT?",
        a: "Yes. We arrange pickups across Cuddalore town, the port area and the SIPCOT belt. Add the street or a nearby landmark in the pickup field, or send a pinned location on WhatsApp.",
      },
      {
        q: "Are airport transfers available from Cuddalore?",
        a: "Yes. Chennai airport is about 180 km away and Puducherry airport about 25 km. Bookings are accepted 24x7, so early flights and late arrivals can be planned in advance.",
      },
    ],
    image: "/images/editorial/road.jpg",
    imageAlt: "A car travelling on a coastal highway in Tamil Nadu",
    nearby: ["neyveli", "panruti", "chidambaram", "kurinjipadi"],
  },
  {
    slug: "neyveli",
    name: "Neyveli",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.5333,
    lng: 79.4833,
    metaTitle: "Taxi Service in Neyveli | Drop Taxi & Outstation Cabs | Empire",
    metaDescription:
      "Book a taxi in Neyveli for Chennai, Puducherry, Cuddalore and Vriddhachalam. One-way outstation cabs with transparent fares and verified drivers.",
    h1: "Taxi service in Neyveli",
    lede:
      "Planned township pickups and one-way outstation drops for Neyveli — including early trains, Chennai flights and family trips.",
    intro: [
      "Neyveli is a planned township built around the lignite industry, with wide internal roads and clear block addresses. That makes pickups straightforward, but long-distance travel still needs planning: the nearest major railhead is at Vriddhachalam and the usual airport choices are Chennai and Puducherry.",
      "We arrange one-way drops and round trips from Neyveli Township and the surrounding blocks. Tell us your block, street or a nearby landmark, choose a vehicle, and see the distance-based fare before confirming. No advance payment is needed and the driver collects the fare after the trip.",
    ],
    coverage: [
      {
        title: "Neyveli Township",
        body: "Pickups from the residential blocks, guest houses and township landmarks. Block numbers and street names help the driver find you quickly.",
      },
      {
        title: "Neyveli and Kurinjipadi road",
        body: "Drops and pickups along the Kurinjipadi road, including Vadalur and nearby villages on the way to Cuddalore.",
      },
      {
        title: "Rail and airport connections",
        body: "Timed transfers to Vriddhachalam railway junction, Chennai airport and Puducherry airport, with buffers built around your departure.",
      },
    ],
    pickupAreas: [
      "Neyveli Township",
      "Block 1–26",
      "Neyveli bus stand",
      "Kurinjipadi road",
      "Vadalur",
      "Mandarakuppam",
      "Periyakuppam",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 30,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops along the Cuddalore road.",
      },
      {
        to: "Chidambaram",
        km: 28,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple, university and railway station transfers.",
      },
      {
        to: "Puducherry",
        km: 50,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER, White Town and Puducherry airport runs.",
      },
      {
        to: "Villupuram",
        km: 50,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction pickups and onward connections.",
      },
      {
        to: "Virudhachalam",
        km: 60,
        lat: 11.5167,
        lng: 79.3167,
        note: "The nearest major railhead for many Neyveli travellers.",
      },
      {
        to: "Chennai",
        km: 200,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops; plan extra time for peak-hour traffic.",
      },
      {
        to: "Trichy",
        km: 180,
        lat: 10.7905,
        lng: 78.7047,
        note: "One-way drops to Trichy airport and the junction.",
      },
    ],
    faqs: [
      {
        q: "Do you provide taxis from Neyveli to Chennai?",
        a: "Yes. Neyveli to Chennai is roughly 200 km by road. You can book a one-way drop for the airport or the city and pay only for the distance you travel.",
      },
      {
        q: "Can you pick up from Neyveli Township blocks?",
        a: "Yes. Add your block number, street or a nearby landmark in the pickup field. For gated or restricted areas, send the exact location on WhatsApp so the driver can plan entry.",
      },
      {
        q: "How far is Vriddhachalam railway station from Neyveli?",
        a: "It is about 60 km by road. Pre-booking is recommended for early-morning trains, and we build a buffer around your reporting time.",
      },
      {
        q: "Is a one-way fare cheaper than a round trip?",
        a: "For a single direction, a one-way drop normally costs less because the return leg is not billed. A round trip uses a daily minimum kilometre and driver allowance, so share your full itinerary before booking.",
      },
    ],
    image: "/images/editorial/drive.jpg",
    imageAlt: "A car on an open highway in Tamil Nadu",
    nearby: ["cuddalore", "kurinjipadi", "virudhachalam", "panruti"],
  },
  {
    slug: "panruti",
    name: "Panruti",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.7667,
    lng: 79.55,
    metaTitle: "Taxi Service in Panruti | One Way Cabs | Empire Drop Taxi",
    metaDescription:
      "One-way drop taxis from Panruti to Chennai, Puducherry, Cuddalore and Trichy. Book online with a clear distance-based fare and pay after the trip.",
    h1: "Taxi service in Panruti",
    lede:
      "A convenient pickup point between Cuddalore and the Chennai road, with one-way drops for work, family and temple travel.",
    intro: [
      "Panruti is known for its cashew trade and its position on the road network between Cuddalore, Villupuram and the Chennai highway. Travellers here often need a car that can leave early for Chennai or a quick drop to Puducherry without the cost of a full round trip.",
      "Empire Drop Taxi covers Panruti town and the surrounding villages with one-way outstation cabs. Choose your pickup point, destination and vehicle; the fare is calculated from the road distance and shown before you confirm. The driver is verified and payment is made after the trip.",
    ],
    coverage: [
      {
        title: "Panruti town",
        body: "Pickups near the bus stand, market area and residential streets, with landmark-based directions for the driver.",
      },
      {
        title: "Cashew belt and nearby villages",
        body: "Travel from Melpattampakkam, Annamalai Nagar and surrounding hamlets, subject to road access and advance booking.",
      },
      {
        title: "Highway connections",
        body: "Drops toward Chennai, Villupuram, Cuddalore and Chidambaram, with route planning around the busy junctions.",
      },
    ],
    pickupAreas: [
      "Panruti town",
      "Panruti bus stand",
      "Melpattampakkam",
      "Annamalai Nagar",
      "Cashew belt",
      "Villupuram road",
      "Cuddalore road",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 25,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops; a short one-way run.",
      },
      {
        to: "Neyveli",
        km: 25,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township pickups and industrial travel.",
      },
      {
        to: "Villupuram",
        km: 35,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction transfers and onward trains.",
      },
      {
        to: "Puducherry",
        km: 50,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER, White Town and the bus stand.",
      },
      {
        to: "Chidambaram",
        km: 45,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple and university visits.",
      },
      {
        to: "Chennai",
        km: 165,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops via the Chennai highway.",
      },
      {
        to: "Trichy",
        km: 145,
        lat: 10.7905,
        lng: 78.7047,
        note: "One-way drops to Trichy airport and the junction.",
      },
    ],
    faqs: [
      {
        q: "Do you cover Panruti to Chennai drops?",
        a: "Yes. Panruti to Chennai is roughly 165 km by road. Book a one-way drop for the airport or the city and pay for the distance you travel.",
      },
      {
        q: "Can I book a Panruti to Puducherry taxi?",
        a: "Yes. Puducherry is about 50 km from Panruti. It is a common one-way trip for hospital visits, the bus stand and White Town.",
      },
      {
        q: "Do you provide pickups from Panruti bus stand?",
        a: "Yes, as well as residential addresses across Panruti town. Add a landmark or send a pinned location on WhatsApp for an easier pickup.",
      },
      {
        q: "How is the fare calculated?",
        a: "The fare is based on the road distance, the vehicle rate and the driver allowance. Night pickups between 10 PM and 6 AM carry a night charge, and tolls, parking and interstate permits are extra at actuals.",
      },
    ],
    image: "/images/editorial/roadtrip.jpg",
    imageAlt: "A car on a scenic road in Tamil Nadu",
    nearby: ["cuddalore", "neyveli", "virudhachalam", "villupuram"],
  },
  {
    slug: "chidambaram",
    name: "Chidambaram",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.3993,
    lng: 79.6934,
    metaTitle: "Taxi Service in Chidambaram | Temple & Outstation Cabs | Empire",
    metaDescription:
      "Book a taxi in Chidambaram for temple visits, Annamalai University and one-way drops to Chennai, Puducherry and Cuddalore.",
    h1: "Taxi service in Chidambaram",
    lede:
      "Temple-town pickups, university transfers and one-way outstation drops, arranged around your darshan or train time.",
    intro: [
      "Chidambaram is built around the Thillai Nataraja Temple, and the town also brings students and families to Annamalai University. Visitors often arrive by train or bus and need a clean, pre-booked car for the next leg — to Cuddalore, Puducherry or Chennai.",
      "We arrange one-way drops and round trips from Chidambaram town, the temple surroundings and the railway station. Because the fare is calculated from distance rather than a fixed city package, short hops and long outstation runs are both quoted clearly before you confirm.",
    ],
    coverage: [
      {
        title: "Temple and town centre",
        body: "Pickups near the Nataraja Temple, the bus stand and the main market, with timing planned around temple crowds.",
      },
      {
        title: "Railway station",
        body: "Station pickups and drops tied to your train, including early-morning and late-night arrivals.",
      },
      {
        title: "Annamalai University",
        body: "Student arrivals, family visits and semester travel from the university campus and nearby hostels.",
      },
    ],
    pickupAreas: [
      "Chidambaram town",
      "Nataraja Temple",
      "Chidambaram railway station",
      "Annamalai University",
      "Bus stand",
      "Kattumannarkoil road",
      "Sirkazhi road",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 44,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops; a straightforward coastal run.",
      },
      {
        to: "Neyveli",
        km: 28,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township and industrial pickups.",
      },
      {
        to: "Puducherry",
        km: 65,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER, White Town and the airport.",
      },
      {
        to: "Mayiladuthurai",
        km: 40,
        lat: 11.1018,
        lng: 79.653,
        note: "Temple town and rail connections.",
      },
      {
        to: "Villupuram",
        km: 75,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction transfers and onward trains.",
      },
      {
        to: "Chennai",
        km: 230,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops; allow a full travel day.",
      },
      {
        to: "Trichy",
        km: 160,
        lat: 10.7905,
        lng: 78.7047,
        note: "Trichy airport, the junction and temple visits.",
      },
    ],
    faqs: [
      {
        q: "Do you offer taxi service to Chidambaram temple?",
        a: "Yes. We arrange drops and pickups around the Nataraja Temple and the town centre. Share your exact street or a nearby landmark so the driver can choose the easiest approach.",
      },
      {
        q: "Can I book a Chidambaram to Chennai one-way drop?",
        a: "Yes. Chidambaram to Chennai is roughly 230 km by road. The fare depends on the vehicle and any night charge, and you pay after the trip.",
      },
      {
        q: "Do you serve Annamalai University?",
        a: "Yes. We arrange pickups and drops for students and families at the university and nearby hostels. Early train and bus connections can be planned in advance.",
      },
      {
        q: "Are temple tour round trips available?",
        a: "Yes. A round trip includes a car and driver for the full itinerary, with a daily minimum kilometre and driver allowance. Share your temple and stop list for an accurate quote.",
      },
    ],
    image: "/images/editorial/road.jpg",
    imageAlt: "A car on a highway in Tamil Nadu",
    nearby: ["cuddalore", "bhuvanagiri", "neyveli", "puducherry"],
  },
  {
    slug: "virudhachalam",
    name: "Virudhachalam",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.5167,
    lng: 79.3167,
    metaTitle: "Taxi Service in Virudhachalam | One Way Drop Taxi | Empire",
    metaDescription:
      "Taxi service in Virudhachalam (Vriddhachalam) for railway station transfers and one-way drops to Chennai, Trichy, Salem and Cuddalore.",
    h1: "Taxi service in Virudhachalam",
    lede:
      "Rail-junction transfers and long-distance one-way drops from Virudhachalam, also spelled Vriddhachalam.",
    intro: [
      "Virudhachalam, often written Vriddhachalam, is an important rail junction for the Cuddalore district. Many travellers arrive here by train and continue by road to Neyveli, Cuddalore or the temple towns around the Vriddhagiriswarar Temple.",
      "Our drivers cover the town, the junction and the surrounding roads, with one-way drops as well as round trips. Because the booking is made in advance, you can share your train number and expected arrival time and have a car waiting rather than negotiating at the station.",
    ],
    coverage: [
      {
        title: "Virudhachalam junction",
        body: "Timed station pickups and drops, including late-night arrivals and early departures.",
      },
      {
        title: "Town and temple area",
        body: "Pickups near the Vriddhagiriswarar Temple, the bus stand and the main bazaar streets.",
      },
      {
        title: "Surrounding block villages",
        body: "Road transfers from nearby villages on the Cuddalore, Salem and Trichy sides, subject to advance booking.",
      },
    ],
    pickupAreas: [
      "Virudhachalam town",
      "Virudhachalam junction",
      "Vriddhagiriswarar Temple",
      "Bus stand",
      "Cuddalore road",
      "Salem road",
      "Trichy road",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 60,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops.",
      },
      {
        to: "Neyveli",
        km: 60,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township and industrial pickups.",
      },
      {
        to: "Villupuram",
        km: 45,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction and onward connections.",
      },
      {
        to: "Trichy",
        km: 130,
        lat: 10.7905,
        lng: 78.7047,
        note: "Airport and junction drops.",
      },
      {
        to: "Salem",
        km: 140,
        lat: 11.6643,
        lng: 78.146,
        note: "One-way drops via the Salem road.",
      },
      {
        to: "Chennai",
        km: 220,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops; plan for a full travel day.",
      },
      {
        to: "Puducherry",
        km: 85,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER and White Town transfers.",
      },
    ],
    faqs: [
      {
        q: "Do you pick up from Vriddhachalam railway junction?",
        a: "Yes. Share your train number and expected arrival time when booking. For delays, message the travel desk on WhatsApp so the driver can adjust.",
      },
      {
        q: "Can I book a one-way drop to Chennai?",
        a: "Yes. Virudhachalam to Chennai is roughly 220 km by road. The fare depends on the vehicle you choose and any night charge.",
      },
      {
        q: "Do you serve the Vriddhagiriswarar temple area?",
        a: "Yes. We arrange pickups and drops around the temple, the bus stand and the town centre. A nearby landmark helps the driver reach you.",
      },
      {
        q: "Are drops to Trichy and Salem available?",
        a: "Yes. Both are regular one-way routes from Virudhachalam. Add your destination and travel date to see the distance-based fare for each vehicle.",
      },
    ],
    image: "/images/editorial/roadtrip.jpg",
    imageAlt: "A car on a road through the Tamil Nadu countryside",
    nearby: ["neyveli", "panruti", "villupuram", "cuddalore"],
  },
  {
    slug: "kurinjipadi",
    name: "Kurinjipadi",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.5667,
    lng: 79.6167,
    metaTitle: "Taxi Service in Kurinjipadi | Neyveli & Cuddalore Cabs | Empire",
    metaDescription:
      "Book a taxi in Kurinjipadi and Vadalur for Neyveli, Cuddalore, Chidambaram and outstation drops. Clear fares and verified drivers.",
    h1: "Taxi service in Kurinjipadi",
    lede:
      "Short local transfers and outstation drops from Kurinjipadi, Vadalur and the villages between Cuddalore and Neyveli.",
    intro: [
      "Kurinjipadi sits between Cuddalore and Neyveli, with Vadalur and a string of villages close by. Local travel here is often short — a hospital visit, a station drop or a family function — but the same booking desk also handles longer one-way trips to Chennai and Trichy.",
      "Pickups are arranged at your address rather than a fixed stand. For short runs, the minimum kilometre and driver allowance are shown in the fare before you confirm; for outstation trips, the distance is calculated from your coordinates.",
    ],
    coverage: [
      {
        title: "Kurinjipadi town",
        body: "Pickups from the town centre, bus stand and residential streets, with landmark-based directions.",
      },
      {
        title: "Vadalur",
        body: "Drops and pickups for Vadalur, including the Sathya Gnana Sabhai area, on the way to Neyveli or Cuddalore.",
      },
      {
        title: "Neyveli and Cuddalore road",
        body: "Short transfers along the Neyveli road and the Cuddalore road, plus onward outstation bookings.",
      },
    ],
    pickupAreas: [
      "Kurinjipadi town",
      "Vadalur",
      "Neyveli road",
      "Cuddalore road",
      "Bus stand",
      "Block villages",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 15,
        lat: 11.748,
        lng: 79.7714,
        note: "A short local transfer to the town and port.",
      },
      {
        to: "Neyveli",
        km: 18,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township and industrial pickups.",
      },
      {
        to: "Panruti",
        km: 18,
        lat: 11.7667,
        lng: 79.55,
        note: "Bus stand and cashew belt travel.",
      },
      {
        to: "Chidambaram",
        km: 35,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple, university and station transfers.",
      },
      {
        to: "Vadalur",
        km: 6,
        lat: 11.5544,
        lng: 79.6019,
        note: "A short local drop; minimum fare applies.",
      },
      {
        to: "Puducherry",
        km: 45,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER and White Town transfers.",
      },
      {
        to: "Chennai",
        km: 195,
        lat: 13.0827,
        lng: 80.2707,
        note: "One-way airport and city drops.",
      },
    ],
    faqs: [
      {
        q: "Do you cover Kurinjipadi and Vadalur?",
        a: "Yes. We arrange pickups in Kurinjipadi town, Vadalur and nearby villages. Add a landmark or send a pinned location for the driver.",
      },
      {
        q: "How far is Neyveli from Kurinjipadi?",
        a: "It is roughly 18 km by road. It is a short transfer, so the minimum kilometre and driver allowance may determine the fare rather than the actual distance.",
      },
      {
        q: "Can I book a Cuddalore pickup from Kurinjipadi?",
        a: "Yes. Cuddalore is about 15 km away. The same booking flow can also handle an outstation trip onward from Cuddalore if you need one.",
      },
      {
        q: "Are outstation drops available?",
        a: "Yes. One-way drops across Tamil Nadu and to neighbouring states can be booked, with tolls, parking and interstate permits charged at actuals.",
      },
    ],
    image: "/images/editorial/drive.jpg",
    imageAlt: "A car on a road between towns in Tamil Nadu",
    nearby: ["cuddalore", "neyveli", "panruti", "chidambaram"],
  },
  {
    slug: "bhuvanagiri",
    name: "Bhuvanagiri",
    district: "Cuddalore district",
    state: "Tamil Nadu",
    lat: 11.4333,
    lng: 79.65,
    metaTitle: "Taxi Service in Bhuvanagiri | Cuddalore District Cabs | Empire",
    metaDescription:
      "Taxi service in Bhuvanagiri for Chidambaram, Cuddalore, Puducherry and one-way outstation drops. Book online or on WhatsApp.",
    h1: "Taxi service in Bhuvanagiri",
    lede:
      "Village and town pickups on the Cuddalore–Chidambaram road, with one-way drops for family functions, stations and airports.",
    intro: [
      "Bhuvanagiri lies on the road between Cuddalore and Chidambaram, close enough for a short temple or market run and connected enough for a direct drop to Chennai. For families here, a pre-booked car is often more practical than changing buses with luggage.",
      "We cover Bhuvanagiri town and the surrounding villages with both short transfers and long one-way drops. The booking flow shows the vehicle options and the estimated fare before you confirm, and the driver is paid after the trip.",
    ],
    coverage: [
      {
        title: "Bhuvanagiri town",
        body: "Pickups near the town centre, bus stop and fort area, with directions from a local landmark.",
      },
      {
        title: "Cuddalore–Chidambaram road",
        body: "Drops along the main road, including nearby villages and junctions toward both towns.",
      },
      {
        title: "Family and group travel",
        body: "Six- and seven-seater vehicles for family functions, plus larger vehicles subject to availability.",
      },
    ],
    pickupAreas: [
      "Bhuvanagiri town",
      "Fort area",
      "Bus stop",
      "Cuddalore road",
      "Chidambaram road",
      "Nearby villages",
    ],
    routes: [
      {
        to: "Chidambaram",
        km: 20,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple, university and railway station transfers.",
      },
      {
        to: "Cuddalore",
        km: 25,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops.",
      },
      {
        to: "Neyveli",
        km: 40,
        lat: 11.5333,
        lng: 79.4833,
        note: "Township and industrial pickups.",
      },
      {
        to: "Puducherry",
        km: 50,
        lat: 11.9416,
        lng: 79.8083,
        note: "JIPMER and White Town transfers.",
      },
      {
        to: "Villupuram",
        km: 45,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction and onward trains.",
      },
      {
        to: "Chennai",
        km: 195,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops.",
      },
    ],
    faqs: [
      {
        q: "Do you provide taxis in Bhuvanagiri?",
        a: "Yes. We arrange pickups in Bhuvanagiri town and nearby villages. Share a landmark or a pinned location so the driver can find the address.",
      },
      {
        q: "How far is Chidambaram from Bhuvanagiri?",
        a: "It is about 20 km by road. This is a short transfer, so the minimum kilometre and driver allowance may apply.",
      },
      {
        q: "Can I book a Bhuvanagiri to Chennai drop?",
        a: "Yes. The one-way road distance is roughly 195 km. You pay for the direction you travel, not a return journey.",
      },
      {
        q: "Do you serve family functions and group travel?",
        a: "Yes. Six- and seven-seater vehicles are available for family trips, and larger vehicles can be arranged subject to availability. Share the passenger count when booking.",
      },
    ],
    image: "/images/editorial/road.jpg",
    imageAlt: "A car on a rural highway in Tamil Nadu",
    nearby: ["chidambaram", "cuddalore", "puducherry", "villupuram"],
  },
  {
    slug: "villupuram",
    name: "Villupuram",
    district: "Villupuram district",
    state: "Tamil Nadu",
    lat: 11.9401,
    lng: 79.4861,
    metaTitle: "Taxi Service in Villupuram | Outstation & Airport Cabs | Empire",
    metaDescription:
      "Book a taxi in Villupuram for railway junction transfers and one-way drops to Chennai, Puducherry, Trichy and Madurai.",
    h1: "Taxi service in Villupuram",
    lede:
      "Rail-junction pickups and one-way outstation cabs from Villupuram, with clear fares for Chennai, Puducherry and the south.",
    intro: [
      "Villupuram is one of the busiest rail junctions in Tamil Nadu, with lines branching toward Chennai, Trichy, Puducherry and the southern districts. Many journeys begin or end with a road transfer here, often at an awkward hour.",
      "Empire Drop Taxi arranges timed station pickups and one-way drops from Villupuram town and the junction. Add your train details in the notes, choose a vehicle and see the distance-based fare before confirming; no advance payment is required.",
    ],
    coverage: [
      {
        title: "Villupuram junction",
        body: "Station pickups and drops at any hour, with train details used to time the driver's arrival.",
      },
      {
        title: "Town and bus stand",
        body: "Pickups from the town centre, bus stand and residential areas, including early departures.",
      },
      {
        title: "Puducherry and Cuddalore road",
        body: "Short transfers toward Puducherry and Cuddalore, plus onward outstation bookings.",
      },
    ],
    pickupAreas: [
      "Villupuram town",
      "Villupuram junction",
      "Bus stand",
      "NH32",
      "Puducherry road",
      "Cuddalore road",
      "Trichy road",
    ],
    routes: [
      {
        to: "Puducherry",
        km: 40,
        lat: 11.9416,
        lng: 79.8083,
        note: "A short interstate run to JIPMER and White Town.",
      },
      {
        to: "Cuddalore",
        km: 60,
        lat: 11.748,
        lng: 79.7714,
        note: "Town, port and SIPCOT drops.",
      },
      {
        to: "Chidambaram",
        km: 75,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple and university transfers.",
      },
      {
        to: "Chennai",
        km: 160,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops via the highway.",
      },
      {
        to: "Trichy",
        km: 160,
        lat: 10.7905,
        lng: 78.7047,
        note: "Airport and junction drops.",
      },
      {
        to: "Madurai",
        km: 300,
        lat: 9.9252,
        lng: 78.1198,
        note: "A long one-way drop; plan for a full travel day.",
      },
      {
        to: "Salem",
        km: 140,
        lat: 11.6643,
        lng: 78.146,
        note: "One-way drops via the Salem road.",
      },
    ],
    faqs: [
      {
        q: "Do you pick up from Villupuram railway junction?",
        a: "Yes. Add your train number and expected arrival time in the notes. For delays, message the travel desk on WhatsApp so the driver can adjust.",
      },
      {
        q: "Can I book Villupuram to Chennai airport?",
        a: "Yes. The road distance is roughly 160 km. Book in advance for early flights and allow extra time for city traffic on arrival.",
      },
      {
        q: "Do you cover Villupuram to Puducherry?",
        a: "Yes. Puducherry is about 40 km away. It is a short transfer, so the minimum kilometre and driver allowance may determine the fare.",
      },
      {
        q: "Are one-way drops to Trichy and Madurai available?",
        a: "Yes. Both are regular outstation routes from Villupuram. Add your destination and date to compare fares across vehicles.",
      },
    ],
    image: "/images/editorial/drive.jpg",
    imageAlt: "A car on a highway near Villupuram",
    nearby: ["puducherry", "cuddalore", "panruti", "chidambaram"],
  },
  {
    slug: "puducherry",
    name: "Puducherry",
    district: "Puducherry",
    state: "Puducherry",
    lat: 11.9416,
    lng: 79.8083,
    metaTitle: "Taxi Service in Puducherry | One Way Drops to Chennai | Empire",
    metaDescription:
      "Book a one-way taxi in Puducherry for Chennai, Cuddalore, Villupuram and Chidambaram. Verified drivers, clear fares and payment after the trip.",
    h1: "Taxi service in Puducherry",
    lede:
      "One-way drops and airport transfers from White Town, the heritage quarter, JIPMER and Auroville.",
    intro: [
      "Puducherry packs a lot into a small area: the grid of White Town, the Tamil quarter, JIPMER, the airport and Auroville a short drive inland. Visitors often arrive by bus or train and then need a comfortable car for the next leg to Chennai or the Cuddalore coast.",
      "We arrange one-way drops and round trips from addresses across Puducherry and Auroville. The fare is calculated from the actual road distance and your chosen vehicle, with any interstate permit charge shown separately and paid at actuals.",
    ],
    coverage: [
      {
        title: "White Town and heritage quarter",
        body: "Pickups from the beach road, heritage streets and guest houses, with narrow-lane access planned in advance.",
      },
      {
        title: "JIPMER and the airport",
        body: "Timed hospital and airport transfers, including early departures and late arrivals.",
      },
      {
        title: "Auroville and the outskirts",
        body: "Drops and pickups around Auroville, the ECR and the Tamil quarter, subject to the exact address.",
      },
    ],
    pickupAreas: [
      "White Town",
      "Heritage Town",
      "Beach Road",
      "JIPMER",
      "Puducherry airport",
      "Auroville",
      "Tamil quarter",
    ],
    routes: [
      {
        to: "Cuddalore",
        km: 25,
        lat: 11.748,
        lng: 79.7714,
        note: "A short coastal run to the town, port and SIPCOT.",
      },
      {
        to: "Villupuram",
        km: 40,
        lat: 11.9401,
        lng: 79.4861,
        note: "Rail junction transfers and onward trains.",
      },
      {
        to: "Chidambaram",
        km: 65,
        lat: 11.3993,
        lng: 79.6934,
        note: "Temple, university and station transfers.",
      },
      {
        to: "Chennai",
        km: 150,
        lat: 13.0827,
        lng: 80.2707,
        note: "Airport and city drops along the ECR or the highway.",
      },
      {
        to: "Trichy",
        km: 210,
        lat: 10.7905,
        lng: 78.7047,
        note: "Airport and junction drops.",
      },
      {
        to: "Madurai",
        km: 330,
        lat: 9.9252,
        lng: 78.1198,
        note: "A long one-way drop; plan for a full travel day.",
      },
    ],
    faqs: [
      {
        q: "Do you provide one-way taxis from Puducherry to Chennai?",
        a: "Yes. Puducherry to Chennai is roughly 150 km by road. You pay for the one-way trip, and the fare depends on the vehicle and any night charge.",
      },
      {
        q: "Can you pick up from White Town or Auroville?",
        a: "Yes. Add the guest house or street name, or send a pinned location on WhatsApp. White Town's narrow lanes may need a nearby meeting point.",
      },
      {
        q: "Are interstate permit charges included?",
        a: "No. Toll, parking and any interstate permit required for your route are extra and paid at actuals. They are separate from the vehicle fare.",
      },
      {
        q: "Do you serve JIPMER and Puducherry airport?",
        a: "Yes. Both are regular pickup and drop points. Book in advance for early flights or hospital appointments and allow a buffer for traffic.",
      },
    ],
    image: "/images/destinations/pondicherry.jpg",
    imageAlt: "The Puducherry coastline and town",
    nearby: ["villupuram", "cuddalore", "chidambaram", "bhuvanagiri"],
  },
];

export function getServiceLocation(slug: string) {
  return serviceLocations.find((location) => location.slug === slug);
}

/** Build a booking URL that prefills the pickup coordinates for this town. */
export function locationBookingHref(
  location: Pick<ServiceLocation, "name" | "lat" | "lng">,
  drop?: Pick<LocationRoute, "to" | "lat" | "lng">
) {
  const params = new URLSearchParams({
    pickup: location.name,
    plat: String(location.lat),
    plng: String(location.lng),
  });

  if (drop) {
    params.set("drop", drop.to);
    params.set("dlat", String(drop.lat));
    params.set("dlng", String(drop.lng));
  }

  return `/booking?${params.toString()}`;
}
