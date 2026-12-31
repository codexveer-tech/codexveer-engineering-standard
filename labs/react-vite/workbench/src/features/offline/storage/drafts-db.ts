export interface OfflineDraft {
  id: string;
  title: string;
  updatedAt: string;
}

const DATABASE_NAME = 'codexveer-workbench-drafts';
const DATABASE_VERSION = 1;
const STORE_NAME = 'drafts';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local database.'));
    request.onblocked = () => reject(new Error('Close older workbench tabs to finish the database upgrade.'));
  });
}

export async function saveDraft(draft: OfflineDraft): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(draft);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Draft write failed.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Draft transaction was aborted.'));
    });
  } finally {
    database.close();
  }
}

export async function listDrafts(): Promise<OfflineDraft[]> {
  const database = await openDatabase();
  try {
    return await new Promise<OfflineDraft[]>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result as OfflineDraft[]);
      request.onerror = () => reject(request.error ?? new Error('Could not read local drafts.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Draft read transaction aborted.'));
    });
  } finally {
    database.close();
  }
}
