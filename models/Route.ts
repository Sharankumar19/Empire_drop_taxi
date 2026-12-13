import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "routes", timestamps: true })
export class Route extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  from!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  to!: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  slug!: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  distanceKm!: number;

  @Default(0)
  @Column(DataType.INTEGER)
  durationMin!: number;

  @Column(DataType.FLOAT)
  fixedFare?: number;

  @Column(DataType.TEXT)
  content?: string;

  @Default([])
  @Column(DataType.JSON)
  faqs!: { q: string; a: string }[];

  @Column(DataType.JSON)
  seo?: { title?: string; description?: string };

  @Default(true)
  @Column(DataType.BOOLEAN)
  isActive!: boolean;

  @Column(DataType.STRING)
  metaTitle?: string;

  @Column(DataType.TEXT)
  metaDescription?: string;

  @Column(DataType.STRING)
  canonicalUrl?: string;

  @Column(DataType.STRING)
  focusKeyword?: string;

  @Column(DataType.TEXT)
  seoContent?: string;

  @Column(DataType.STRING)
  ogImage?: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isIndexable!: boolean;

  @Default(true)
  @Column(DataType.BOOLEAN)
  seoSchemaEnabled!: boolean;
}
