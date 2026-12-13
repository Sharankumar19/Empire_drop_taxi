import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "cities", timestamps: true })
export class City extends Model {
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
  @Column(DataType.STRING)
  state!: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  lat!: number;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  lng!: number;

  @Column(DataType.TEXT)
  description?: string;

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
