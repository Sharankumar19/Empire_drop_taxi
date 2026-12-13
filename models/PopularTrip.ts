import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull } from "sequelize-typescript";

@Table({ tableName: "popular_trips", timestamps: true })
export class PopularTrip extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  fromCity!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  toCity!: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  price!: number;

  @Column(DataType.STRING)
  vehicleImage?: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isActive!: boolean;

  @Default(0)
  @Column(DataType.INTEGER)
  displayOrder!: number;
}
