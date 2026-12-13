import { Table, Column, Model, DataType, PrimaryKey, Default, AllowNull, Unique } from "sequelize-typescript";

@Table({ tableName: "settings", timestamps: true })
export class Setting extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Unique
  @Column(DataType.STRING)
  declare key: string;

  @Column(DataType.JSON)
  declare value?: unknown;
}
