import { connectSequelize } from "./sequelize";
import { Vehicle, City, Route, Review, BlogPost, PopularTrip, HeroBanner } from "@/models";
import { sortFleet } from "@/lib/fleet";
import { fallbackVehicles, fallbackCities, fallbackRoutes, fallbackReviews, fallbackPopularTrips, fallbackHeroBanners } from "@/lib/data/fallback";

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    await connectSequelize();
    return await fn();
  } catch {
    return fallback;
  }
}

export async function getVehicles() {
  return safe(async () => {
    const v = await Vehicle.findAll({ where: { isActive: true }, raw: true });
    return v.length ? sortFleet(v) : fallbackVehicles;
  }, fallbackVehicles);
}

export async function getCities() {
  return safe(async () => {
    const c = await City.findAll({ where: { isActive: true }, raw: true });
    return c.length ? c : fallbackCities;
  }, fallbackCities);
}

export async function getRoutes() {
  return safe(async () => {
    const r = await Route.findAll({ where: { isActive: true }, order: [["from", "ASC"], ["to", "ASC"]], raw: true });
    return r.length ? r : fallbackRoutes;
  }, fallbackRoutes);
}

export async function getAllRoutesForSeo() {
  return safe(async () => {
    return await Route.findAll({ order: [["from", "ASC"], ["to", "ASC"]], raw: true });
  }, []);
}

export async function getReviews() {
  return safe(async () => {
    const r = await Review.findAll({ where: { isApproved: true }, raw: true });
    return r.length ? r : fallbackReviews;
  }, fallbackReviews);
}

export async function getRouteBySlug(slug: string) {
  return safe(async () => {
    return await Route.findOne({ where: { slug }, raw: true });
  }, fallbackRoutes.find((r) => r.slug === slug) || null);
}

export async function getCityBySlug(slug: string) {
  return safe(async () => {
    return await City.findOne({ where: { slug }, raw: true });
  }, fallbackCities.find((c) => c.slug === slug) || null);
}

export async function getBlogPosts() {
  return safe(async () => {
    return await BlogPost.findAll({ where: { published: true }, order: [["createdAt", "DESC"]], raw: true });
  }, []);
}

export async function getPublicSeoSettings() {
  return safe(async () => {
    const rows = await (await import("@/models/Setting")).Setting.findAll({ raw: true });
    const map: Record<string, string> = {};
    for (const row of rows as any[]) map[String(row.key)] = String(row.value ?? "");
    return map;
  }, {} as Record<string, string>);
}

export async function getBlogBySlug(slug: string) {
  return safe(async () => {
    return await BlogPost.findOne({ where: { slug, published: true }, raw: true });
  }, null);
}

export async function getPopularTrips() {
  return safe(async () => {
    const trips = await PopularTrip.findAll({
      where: { isActive: true },
      order: [["displayOrder", "ASC"], ["createdAt", "DESC"]],
      raw: true,
    });
    return trips.length ? trips : fallbackPopularTrips;
  }, fallbackPopularTrips);
}

export async function getHeroBanners() {
  return safe(async () => {
    const banners = await HeroBanner.findAll({
      where: { isActive: true },
      order: [["displayOrder", "ASC"], ["createdAt", "DESC"]],
      raw: true,
    });
    return banners.length ? banners : fallbackHeroBanners;
  }, fallbackHeroBanners);
}
