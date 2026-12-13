import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "routes", timestamps: true })
export class Route extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare from: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare to: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  declare slug: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  declare distanceKm: number;

  @Default(0)
  @Column(DataType.INTEGER)
  declare durationMin: number;

  @Column(DataType.FLOAT)
  declare fixedFare?: number;

  @Column(DataType.TEXT)
  declare content?: string;

  @Default([])
  @Column(DataType.JSON)
  declare faqs: { q: string; a: string }[];

  @Column(DataType.JSON)
  declare seo?: { title?: string; description?: string };

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @Column(DataType.STRING)
  declare metaTitle?: string;

  @Column(DataType.TEXT)
  declare metaDescription?: string;

  @Column(DataType.STRING)
  declare canonicalUrl?: string;

  @Column(DataType.STRING)
  declare focusKeyword?: string;

  @Column(DataType.TEXT)
  declare seoContent?: string;

  @Column(DataType.STRING)
  declare ogImage?: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isIndexable: boolean;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare seoSchemaEnabled: boolean;
}
