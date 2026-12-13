import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull } from "sequelize-typescript";

@Table({ tableName: "reviews", timestamps: true })
export class Review extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  city!: string;

  @Default(5)
  @Column(DataType.INTEGER)
  rating!: number;

  @AllowNull(false)
  @Column(DataType.TEXT)
  text!: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isApproved!: boolean;
}
