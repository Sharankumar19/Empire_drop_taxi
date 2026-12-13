import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull } from "sequelize-typescript";

@Table({ tableName: "reviews", timestamps: true })
export class Review extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare name: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  declare city: string;

  @Default(5)
  @Column(DataType.INTEGER)
  declare rating: number;

  @AllowNull(false)
  @Column(DataType.TEXT)
  declare text: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isApproved: boolean;
}
