import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Vehicle } from "./Vehicle";

@Table({ tableName: "drivers", timestamps: true })
export class Driver extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  phone!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  licenseNo!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  vehicleNo!: string;

  @ForeignKey(() => Vehicle)
  @Column(DataType.UUID)
  vehicleId?: string;

  @BelongsTo(() => Vehicle)
  vehicle?: Vehicle;

  @Default("available")
  @Column(DataType.ENUM("available", "busy", "offline"))
  status!: string;
}
