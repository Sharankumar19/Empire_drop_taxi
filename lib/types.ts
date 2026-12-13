export interface VehicleSummary {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  seats: number;
  bags: number;
  ac: boolean;
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  nightChargePercent: number;
  image?: string;
}

export interface RouteSummary {
  slug: string;
  from: string;
  to: string;
  distanceKm: number;
  durationMin?: number;
  fixedFare?: number;
  image?: string;
}


export interface ReviewSummary {
  name: string;
  city: string;
  rating: number;
  text: string;
}

export interface PopularTripSummary {
  id?: string;
  fromCity: string;
  toCity: string;
  price: number;
  vehicleImage?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export interface HeroBannerSummary {
  id: string;
  title: string;
  subtitle?: string;
  desktopImage: string;
  mobileImage?: string;
  buttonText?: string;
  buttonLink?: string;
  displayOrder: number;
  isActive: boolean;
}

