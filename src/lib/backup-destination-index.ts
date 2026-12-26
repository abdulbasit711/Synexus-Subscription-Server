import type { Collection } from 'mongoose';

export const backupDestinationIndexKeys = { backupHost: 1, backupDatabase: 1 } as const;
export const backupDestinationCollation = { locale: 'en', strength: 2 };
export const backupDestinationIndexOptions = {
  name: 'unique_active_backup_destination', unique: true, collation: backupDestinationCollation,
  partialFilterExpression: { backupHost: { $type: 'string' }, backupDatabase: { $type: 'string' }, deletedAt: null }
};
export const backupDestinationConflict = 'This database name is already assigned to another client on this Atlas cluster. Choose a different database name.';

export async function ensureBackupDestinationIndex(collection: Collection) {
  // Establish the replacement constraint before retiring the old cluster-only rule.
  await collection.createIndex(backupDestinationIndexKeys, backupDestinationIndexOptions);
  const indexes = await collection.indexes();
  for (const index of indexes) {
    if (!index.unique || Object.keys(index.key).length !== 1 || index.key.backupHost !== 1 || !index.name) continue;
    try { await collection.dropIndex(index.name); }
    catch (error) {
      // Another instance may have migrated this same index concurrently.
      if ((error as { code?: number }).code !== 27) throw error;
    }
  }
}
