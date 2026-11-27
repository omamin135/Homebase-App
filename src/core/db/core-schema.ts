import { text } from 'drizzle-orm/sqlite-core';
import { baseTable } from './base-columns';

// Small key/value store for app-level settings (e.g. schema version for backups).
export const coreSetting = baseTable('Core_Setting', {
  settingKey: text('SettingKey').notNull().unique(),
  settingValue: text('SettingValue'),
});
