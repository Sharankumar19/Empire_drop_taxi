import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "blog_posts", timestamps: true })
export class BlogPost extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  title!: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  slug!: string;

  @Default("")
  @Column(DataType.TEXT)
  excerpt!: string;

  @Default("")
  @Column(DataType.TEXT)
  content!: string;

  @Column(DataType.STRING)
  cover?: string;

  @Default([])
  @Column(DataType.JSON)
  tags!: string[];

  @Default(true)
  @Column(DataType.BOOLEAN)
  published!: boolean;

  @Column(DataType.JSON)
  seo?: { title?: string; description?: string };
}
