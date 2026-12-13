import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "blog_posts", timestamps: true })
export class BlogPost extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare title: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  declare slug: string;

  @Default("")
  @Column(DataType.TEXT)
  declare excerpt: string;

  @Default("")
  @Column(DataType.TEXT)
  declare content: string;

  @Column(DataType.STRING)
  declare cover?: string;

  @Default([])
  @Column(DataType.JSON)
  declare tags: string[];

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare published: boolean;

  @Column(DataType.JSON)
  declare seo?: { title?: string; description?: string };
}
