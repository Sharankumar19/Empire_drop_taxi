import "reflect-metadata";
import { Sequelize } from "sequelize-typescript";
import {
  Vehicle, City, Route, Driver, Booking, Review, BlogPost, Enquiry, Setting, AdminUser, BookingStatusHistory, PopularTrip, HeroBanner,
} from "../../models";

const sequelize = new Sequelize({
  dialect: (process.env.DB_DIALECT as "mysql") || "mysql",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || "empire_drop_taxi",
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  logging: false,
  models: [Vehicle, City, Route, Driver, Booking, Review, BlogPost, Enquiry, Setting, AdminUser, BookingStatusHistory, PopularTrip, HeroBanner],
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
});

let connected = false;
export async function connectSequelize() {
  if (connected) return sequelize;
  await sequelize.authenticate();
  if (process.env.DB_SYNC === "true") {
    await sequelize.sync({ alter: false });
  }
  connected = true;
  return sequelize;
}

export default sequelize;
