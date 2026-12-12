import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { cardService } from './cardService';

// Photos live in the database (so backups include them), but an <Image> needs a
// file. Each photo is written once to the cache, named by its Id. Photos are
// never edited (a retake gets a new Id), so a cached file is never stale, and
// the system may clear the cache at any time: it is simply written again.
const folder = new Directory(Paths.cache, 'card-images');
const pending = new Map<string, Promise<string | null>>();

async function writeCached(imageId: string): Promise<string | null> {
  const file = new File(folder, `${imageId}.jpg`);
  if (file.exists) return file.uri;
  const bytes = await cardService.getImageBytes(imageId);
  if (!bytes) return null;
  if (!folder.exists) folder.create({ intermediates: true });
  file.create({ overwrite: true });
  file.writeSync(bytes);
  return file.uri;
}

function cachedUri(imageId: string): Promise<string | null> {
  let promise = pending.get(imageId);
  if (!promise) {
    promise = writeCached(imageId).finally(() => pending.delete(imageId));
    pending.set(imageId, promise);
  }
  return promise;
}

type ImageState = { uri: string | null; error: boolean };

/** A file URI for a stored card photo, or null while it loads or when there is none. */
export function useCardImageUri(imageId: string | null): ImageState {
  const [state, setState] = useState<{ id: string | null } & ImageState>({ id: null, uri: null, error: false });

  useEffect(() => {
    if (imageId === null) return;
    let live = true;
    cachedUri(imageId).then(
      (uri) => live && setState({ id: imageId, uri, error: false }),
      () => live && setState({ id: imageId, uri: null, error: true }),
    );
    return () => {
      live = false;
    };
  }, [imageId]);

  // A result for a different photo (the Id just changed) is not shown.
  if (imageId === null || state.id !== imageId) return { uri: null, error: false };
  return { uri: state.uri, error: state.error };
}
