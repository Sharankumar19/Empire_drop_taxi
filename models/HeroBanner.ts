import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull } from "sequelize-typescript";

@Table({ tableName: "hero_banners", timestamps: true })
export class HeroBanner extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare title: string;

  @Column(DataType.TEXT)
  declare subtitle?: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare desktopImage: string;

  @Column(DataType.STRING)
  declare mobileImage?: string;

  @Default("Book Now")
  @Column(DataType.STRING)
  declare buttonText?: string;

  @Default("/booking")
  @Column(DataType.STRING)
  declare buttonLink?: string;

  @Default(0)
  @Column(DataType.INTEGER)
  declare displayOrder: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;
}
