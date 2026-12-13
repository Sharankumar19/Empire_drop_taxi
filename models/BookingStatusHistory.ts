import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Booking } from "./Booking";

@Table({ tableName: "booking_status_history", timestamps: true })
export class BookingStatusHistory extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @ForeignKey(() => Booking)
  @AllowNull(false)
  @Column(DataType.UUID)
  bookingId!: string;

  @BelongsTo(() => Booking)
  booking?: Booking;

  @AllowNull(false)
  @Column(DataType.STRING)
  status!: string;

  @Column(DataType.TEXT)
  note?: string;
}
