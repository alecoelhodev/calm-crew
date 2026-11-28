// Throwaway storage for the R1-03 gate. Kept apart from the app database (R1-05) and deleted with this page.
const DB_NAME = 'calmcrew-audio-check';

export interface StoredTrack {
  id: string;
  title: string;
  source: 'tono' | 'archivo';
  blob: Blob;
}

export interface LogEntry {
  at: number;
  message: string;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function open(): Promise<IDBDatabase> {
  const req = indexedDB.open(DB_NAME, 1);
  req.onupgradeneeded = () => {
    req.result.createObjectStore('tracks', { keyPath: 'id' });
    req.result.createObjectStore('log', { autoIncrement: true });
  };
  return request(req);
}

async function withStore<T>(
  name: 'tracks' | 'log',
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await request(run(db.transaction(name, mode).objectStore(name)));
  } finally {
    db.close();
  }
}

export const audioCheckStore = {
  putTrack: (track: StoredTrack) => withStore('tracks', 'readwrite', (s) => s.put(track)),
  listTracks: () => withStore<StoredTrack[]>('tracks', 'readonly', (s) => s.getAll()),
  clearTracks: () => withStore('tracks', 'readwrite', (s) => s.clear()),
  addLog: (entry: LogEntry) => withStore('log', 'readwrite', (s) => s.add(entry)),
  listLog: () => withStore<LogEntry[]>('log', 'readonly', (s) => s.getAll()),
  clearLog: () => withStore('log', 'readwrite', (s) => s.clear()),
};
