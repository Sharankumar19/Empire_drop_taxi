import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull } from "sequelize-typescript";

@Table({ tableName: "popular_trips", timestamps: true })
export class PopularTrip extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare fromCity: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare toCity: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  declare price: number;

  @Column(DataType.STRING)
  declare vehicleImage?: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @Default(0)
  @Column(DataType.INTEGER)
  declare displayOrder: number;
}
