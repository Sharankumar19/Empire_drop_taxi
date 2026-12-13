import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "vehicles", timestamps: true })
export class Vehicle extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  slug!: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  seats!: number;

  @Default(2)
  @Column(DataType.INTEGER)
  bags!: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  ac!: boolean;

  @Column(DataType.STRING)
  image?: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  ratePerKm!: number;

  @Default(250)
  @Column(DataType.INTEGER)
  minKmPerDay!: number;

  @Default(300)
  @Column(DataType.INTEGER)
  driverBata!: number;

  @Default(25)
  @Column(DataType.INTEGER)
  nightChargePercent!: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isActive!: boolean;
}
