import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "vehicles", timestamps: true })
export class Vehicle extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare name: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  declare slug: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare seats: number;

  @Default(2)
  @Column(DataType.INTEGER)
  declare bags: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare ac: boolean;

  @Column(DataType.STRING)
  declare image?: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  declare ratePerKm: number;

  @Default(250)
  @Column(DataType.INTEGER)
  declare minKmPerDay: number;

  @Default(300)
  @Column(DataType.INTEGER)
  declare driverBata: number;

  @Default(25)
  @Column(DataType.INTEGER)
  declare nightChargePercent: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;
}
