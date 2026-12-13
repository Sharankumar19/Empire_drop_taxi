import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Vehicle } from "./Vehicle";
import { Driver } from "./Driver";

@Table({ tableName: "bookings", timestamps: true })
export class Booking extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  bookingId!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  customerName!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  phone!: string;

  @Column(DataType.STRING)
  email?: string;

  @Default("one-way")
  @Column(DataType.ENUM("one-way", "round-trip", "airport", "local"))
  tripType!: string;

  @AllowNull(false)
  @Column(DataType.JSON)
  pickup!: { name: string; lat: number; lng: number };

  @AllowNull(false)
  @Column(DataType.JSON)
  drop!: { name: string; lat: number; lng: number };

  @AllowNull(false)
  @Column(DataType.DATE)
  pickupDateTime!: Date;

  @Column(DataType.DATE)
  returnDate?: Date;

  @Default(0)
  @Column(DataType.FLOAT)
  distanceKm!: number;

  @Default(0)
  @Column(DataType.INTEGER)
  durationMin!: number;

  @ForeignKey(() => Vehicle)
  @Column(DataType.UUID)
  vehicleId?: string;

  @BelongsTo(() => Vehicle)
  vehicle?: Vehicle;

  @Column(DataType.JSON)
  fareBreakup!: { base: number; bata: number; night: number; toll: number; total: number; days?: number };

  @Default("pending")
  @Column(DataType.ENUM("pending", "confirmed", "assigned", "ongoing", "completed", "cancelled"))
  status!: string;

  @ForeignKey(() => Driver)
  @Column(DataType.UUID)
  driverId?: string;

  @BelongsTo(() => Driver)
  driver?: Driver;

  @Column(DataType.TEXT)
  notes?: string;

  @Default("web")
  @Column(DataType.STRING)
  source!: string;
}
