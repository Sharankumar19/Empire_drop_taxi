import "./load-env";
import bcrypt from "bcryptjs";
import { connectSequelize, getSequelize } from "../lib/db/sequelize";
import { City, Vehicle, Route, Review, AdminUser, Setting, BlogPost, PopularTrip } from "../models";
import { fleetVehicles } from "../lib/fleet";
import { site } from "../lib/site";

// Slugs from the previous fleet. They are deactivated rather than deleted so
// historical bookings keep a valid vehicle reference.
const legacyVehicleSlugs = ["hatchback", "suv-6", "muv-7", "tempo-traveller"];

const cities = [
  { name: "Chennai", slug: "chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { name: "Madurai", slug: "madurai", state: "Tamil Nadu", lat: 9.9252, lng: 78.1198 },
  { name: "Coimbatore", slug: "coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558 },
  { name: "Trichy", slug: "trichy", state: "Tamil Nadu", lat: 10.7905, lng: 78.7047 },
  { name: "Salem", slug: "salem", state: "Tamil Nadu", lat: 11.6643, lng: 78.146 },
  { name: "Tirunelveli", slug: "tirunelveli", state: "Tamil Nadu", lat: 8.7139, lng: 77.7567 },
  { name: "Erode", slug: "erode", state: "Tamil Nadu", lat: 11.341, lng: 77.7172 },
  { name: "Vellore", slug: "vellore", state: "Tamil Nadu", lat: 12.9165, lng: 79.1325 },
  { name: "Thanjavur", slug: "thanjavur", state: "Tamil Nadu", lat: 10.787, lng: 79.1378 },
  { name: "Kanyakumari", slug: "kanyakumari", state: "Tamil Nadu", lat: 8.0883, lng: 77.5385 },
  { name: "Pondicherry", slug: "pondicherry", state: "Puducherry", lat: 11.9416, lng: 79.8083 },
  { name: "Bangalore", slug: "bangalore", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { name: "Kochi", slug: "kochi", state: "Kerala", lat: 9.9312, lng: 76.2673 },
  { name: "Tirupati", slug: "tirupati", state: "Andhra Pradesh", lat: 13.6288, lng: 79.4192 },
  { name: "Ooty", slug: "ooty", state: "Tamil Nadu", lat: 11.4064, lng: 76.6932 },
  { name: "Kodaikanal", slug: "kodaikanal", state: "Tamil Nadu", lat: 10.2381, lng: 77.4892 },
  { name: "Rameswaram", slug: "rameswaram", state: "Tamil Nadu", lat: 9.2876, lng: 79.3129 },
  { name: "Tuticorin", slug: "tuticorin", state: "Tamil Nadu", lat: 8.7642, lng: 78.1348 },
  { name: "Nagercoil", slug: "nagercoil", state: "Tamil Nadu", lat: 8.1833, lng: 77.4119 },
  { name: "Dindigul", slug: "dindigul", state: "Tamil Nadu", lat: 10.3624, lng: 77.9695 },
  { name: "Karur", slug: "karur", state: "Tamil Nadu", lat: 10.9601, lng: 78.0766 },
  { name: "Namakkal", slug: "namakkal", state: "Tamil Nadu", lat: 11.2189, lng: 78.1674 },
  { name: "Hosur", slug: "hosur", state: "Tamil Nadu", lat: 12.7409, lng: 77.8253 },
  { name: "Cuddalore", slug: "cuddalore", state: "Tamil Nadu", lat: 11.748, lng: 79.7714 },
  { name: "Tiruppur", slug: "tiruppur", state: "Tamil Nadu", lat: 11.1085, lng: 77.3411 },
  { name: "Pollachi", slug: "pollachi", state: "Tamil Nadu", lat: 10.6582, lng: 77.008 },
];

const pairs = [
  ["chennai", "madurai", 460, 480],
  ["chennai", "coimbatore", 510, 520],
  ["chennai", "trichy", 330, 340],
  ["chennai", "salem", 340, 350],
  ["chennai", "vellore", 140, 150],
  ["chennai", "pondicherry", 150, 160],
  ["chennai", "bangalore", 350, 360],
  ["chennai", "tirupati", 135, 150],
  ["madurai", "coimbatore", 210, 230],
  ["madurai", "trichy", 130, 140],
  ["madurai", "tirunelveli", 160, 170],
  ["madurai", "kanyakumari", 240, 250],
  ["madurai", "rameswaram", 170, 180],
  ["coimbatore", "ooty", 85, 120],
  ["coimbatore", "salem", 160, 170],
  ["coimbatore", "erode", 100, 110],
  ["coimbatore", "pollachi", 40, 50],
  ["coimbatore", "tiruppur", 50, 60],
  ["coimbatore", "bangalore", 360, 370],
  ["coimbatore", "kochi", 190, 210],
  ["trichy", "thanjavur", 60, 70],
  ["trichy", "salem", 140, 150],
  ["vellore", "bangalore", 210, 220],
  ["pondicherry", "chennai", 150, 160],
  ["bangalore", "hosur", 40, 50],
  ["tirunelveli", "kanyakumari", 85, 95],
  ["tirunelveli", "tuticorin", 40, 50],
  ["madurai", "kodaikanal", 120, 150],
  ["coimbatore", "kodaikanal", 170, 200],
];

async function main() {
  await connectSequelize();
  const reset = process.argv.includes("--reset");
  if (reset) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Refusing to run --reset in production: it would drop every table. " +
          "Run the plain seed (pnpm db:seed:prod) instead.",
      );
    }
    await getSequelize().sync({ force: true });
  }

  for (const c of cities) {
    await City.findOrCreate({ where: { slug: c.slug }, defaults: { ...c, isActive: true } });
  }

  // Fleet pricing lives in lib/fleet.ts. Upsert the four current vehicles and
  // retire the old rows without deleting them.
  for (const vehicle of fleetVehicles) {
    await Vehicle.upsert({ ...vehicle });
  }
  for (const slug of legacyVehicleSlugs) {
    await Vehicle.update({ isActive: false }, { where: { slug } });
  }

  for (const [from, to, km, dur] of pairs) {
    const slug = `${from}-to-${to}`;
    const rslug = `${to}-to-${from}`;
    await Route.findOrCreate({ where: { slug }, defaults: { from, to, slug, distanceKm: km, durationMin: dur, faqs: [], content: `Comfortable one-way drop taxi from ${from} to ${to}.` } });
    await Route.findOrCreate({ where: { slug: rslug }, defaults: { from: to, to: from, slug: rslug, distanceKm: km, durationMin: dur, faqs: [], content: `Comfortable one-way drop taxi from ${to} to ${from}.` } });
  }

  const reviews = [
    { name: "Karthik R.", city: "Chennai", rating: 5, text: "Driver was on time, clean car, paid only one way. Great service!", isApproved: true },
    { name: "Priya S.", city: "Madurai", rating: 5, text: "Booked Chennai to Madurai drop. Fare was fair and no hidden charges.", isApproved: true },
    { name: "Arun M.", city: "Coimbatore", rating: 4, text: "Good experience, Innova Crysta was comfortable.", isApproved: true },
  ];
  for (const r of reviews) {
    await Review.findOrCreate({
      where: { name: r.name, text: r.text },
      defaults: r,
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim() || "admin@empiredroptaxi.in";
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const existingAdmin = await AdminUser.findOne({ where: { email: adminEmail } });

  if (!existingAdmin) {
    if (!adminPassword) {
      throw new Error(
        `No admin user exists for ${adminEmail}. Set ADMIN_PASSWORD in the environment ` +
          `(and optionally ADMIN_EMAIL) so the seed can create the first admin.`,
      );
    }
    if (adminPassword.length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
    }
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await AdminUser.create({ email: adminEmail, passwordHash, role: "admin" });
    console.log(`Created admin user ${adminEmail}.`);
  } else if (adminPassword) {
    // Explicitly requested password rotation.
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await existingAdmin.update({ passwordHash });
    console.log(`Updated password for existing admin ${adminEmail}.`);
  } else {
    console.log(`Admin user ${adminEmail} already exists; leaving it unchanged.`);
  }

  const settings = [
    { key: "phone", value: site.phoneDisplay || "" },
    { key: "whatsapp", value: site.whatsapp || "" },
    { key: "nightChargePercent", value: 25 },
    { key: "gstEnabled", value: false },
    { key: "tagline", value: site.tagline },
  ];
  for (const s of settings) {
    await Setting.upsert(s);
  }

  const posts = [
    { title: "Chennai to Bangalore taxi fare: complete guide", slug: "chennai-to-bangalore-taxi-fare", excerpt: "Everything you need to know about one-way drop taxi from Chennai to Bangalore.", content: "Chennai to Bangalore is ~350 km. One-way drop taxi saves you up to 50% versus round trip.", tags: ["chennai","bangalore","fare"], published: true },
  ];
  for (const bp of posts) await BlogPost.findOrCreate({ where: { slug: bp.slug }, defaults: bp });

  const popularTrips = [
    {
      fromCity: "Chennai",
      toCity: "Pondicherry",
      price: 2710,
      vehicleImage: "/images/fleet/swift-dzire.png",
      isActive: true,
      displayOrder: 1,
    },
  ];
  for (const trip of popularTrips) {
    await PopularTrip.findOrCreate({
      where: { fromCity: trip.fromCity, toCity: trip.toCity, price: trip.price },
      defaults: trip,
    });
  }

  console.log("Seed complete");
  await getSequelize().close();
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
