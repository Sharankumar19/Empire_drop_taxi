import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "cities", timestamps: true })
export class City extends Model {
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
  @Column(DataType.STRING)
  declare state: string;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  declare lat: number;

  @AllowNull(false)
  @Column(DataType.FLOAT)
  declare lng: number;

  @Column(DataType.TEXT)
  declare description?: string;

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
