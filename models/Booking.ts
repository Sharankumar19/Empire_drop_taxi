import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Vehicle } from "./Vehicle";
import { Driver } from "./Driver";

@Table({ tableName: "bookings", timestamps: true })
export class Booking extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  declare bookingId: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare customerName: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare phone: string;

  @Column(DataType.STRING)
  declare email?: string;

  @Default("one-way")
  @Column(DataType.ENUM("one-way", "round-trip", "airport", "local"))
  declare tripType: string;

  @AllowNull(false)
  @Column(DataType.JSON)
  declare pickup: { name: string; lat: number; lng: number };

  @AllowNull(false)
  @Column(DataType.JSON)
  declare drop: { name: string; lat: number; lng: number };

  @AllowNull(false)
  @Column(DataType.DATE)
  declare pickupDateTime: Date;

  @Column(DataType.DATE)
  declare returnDate?: Date;

  @Default(0)
  @Column(DataType.FLOAT)
  declare distanceKm: number;

  @Default(0)
  @Column(DataType.INTEGER)
  declare durationMin: number;

  @ForeignKey(() => Vehicle)
  @Column(DataType.UUID)
  declare vehicleId?: string;

  @BelongsTo(() => Vehicle)
  declare vehicle?: Vehicle;

  @Column(DataType.JSON)
  declare fareBreakup: { base: number; bata: number; night: number; toll: number; total: number; days?: number };

  @Default("pending")
  @Column(DataType.ENUM("pending", "confirmed", "assigned", "ongoing", "completed", "cancelled"))
  declare status: string;

  @ForeignKey(() => Driver)
  @Column(DataType.UUID)
  declare driverId?: string;

  @BelongsTo(() => Driver)
  declare driver?: Driver;

  @Column(DataType.TEXT)
  declare notes?: string;

  @Default("web")
  @Column(DataType.STRING)
  declare source: string;
}
