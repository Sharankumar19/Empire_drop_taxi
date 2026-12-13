import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, ForeignKey, BelongsTo } from "sequelize-typescript";
import { Vehicle } from "./Vehicle";

@Table({ tableName: "drivers", timestamps: true })
export class Driver extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare phone: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare licenseNo: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare vehicleNo: string;

  @ForeignKey(() => Vehicle)
  @Column(DataType.UUID)
  declare vehicleId?: string;

  @BelongsTo(() => Vehicle)
  declare vehicle?: Vehicle;

  @Default("available")
  @Column(DataType.ENUM("available", "busy", "offline"))
  declare status: string;
}
