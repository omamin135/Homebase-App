import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { SQLiteColumnBuilderBase, SQLiteTableExtraConfigValue } from 'drizzle-orm/sqlite-core';
import type { BuildColumns } from 'drizzle-orm/column-builder';

// Every table is defined with baseTable, so none can miss the required
// columns: `Id` first, then the table's own columns, then `CreateDate` and
// `ModifiedDate` last. TS properties are camelCase; database column names are
// PascalCase.
const idColumn = { id: text('Id').primaryKey() };
const auditColumns = {
  createDate: text('CreateDate').notNull(),
  modifiedDate: text('ModifiedDate').notNull(),
};

export function baseTable<
  TName extends string,
  TColumns extends Record<string, SQLiteColumnBuilderBase>,
>(
  name: TName,
  columns: TColumns,
  extraConfig?: (
    self: BuildColumns<TName, typeof idColumn & TColumns & typeof auditColumns, 'sqlite'>,
  ) => SQLiteTableExtraConfigValue[],
) {
  return sqliteTable(name, { ...idColumn, ...columns, ...auditColumns }, extraConfig);
}
