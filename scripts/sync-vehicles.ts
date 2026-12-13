import "./load-env";
import { connectSequelize } from "../lib/db/sequelize";
import { Vehicle } from "../models";
import { fleetVehicles } from "../lib/fleet";

// Slugs from the previous fleet. Deactivate instead of deleting so historical
// bookings keep a valid vehicle reference.
const legacyVehicleSlugs = ["hatchback", "suv-6", "muv-7", "tempo-traveller"];

async function main() {
  await connectSequelize();

  let created = 0;
  let updated = 0;

  for (const vehicle of fleetVehicles) {
    const existing = await Vehicle.findOne({ where: { slug: vehicle.slug } });
    if (existing) {
      await existing.update({ ...vehicle });
      updated += 1;
    } else {
      await Vehicle.create({ ...vehicle });
      created += 1;
    }
  }

  let retired = 0;
  for (const slug of legacyVehicleSlugs) {
    const [affected] = await Vehicle.update(
      { isActive: false },
      { where: { slug } }
    );
    retired += affected;
  }

  const active = await Vehicle.findAll({
    where: { isActive: true },
    raw: true,
    order: [["ratePerKm", "ASC"]],
  });

  console.log(
    `Vehicles synced: ${created} created, ${updated} updated, ${retired} legacy retired.`
  );
  for (const v of active) {
    console.log(
      `  ${v.slug.padEnd(16)} ₹${v.ratePerKm}/km  ${v.seats} seats  min ${v.minKmPerDay} km  bata ₹${v.driverBata}`
    );
  }

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
