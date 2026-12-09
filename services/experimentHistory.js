const DATABASE_NAME = 'vehguard-research';
const DATABASE_VERSION = 1;
const STORE_NAME = 'experiments';
const DOWNLOAD_CLEANUP_DELAY_MS = 30000;

export const MAX_SAVED_EXPERIMENTS = 8;

const openDatabase = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, {
        keyPath: 'id',
      });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const transaction = async (mode, operation) => {
  const db = await openDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const request = operation(tx.objectStore(STORE_NAME));

      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);

      tx.onabort = () => {
        reject(tx.error ?? new Error('Storage transaction aborted.'));
      };
    });
  } finally {
    db.close();
  }
};

export const downloadFile = (filename, body, type) => {
  const blob = new Blob(typeof body === 'string' ? [body] : body, { type });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, DOWNLOAD_CLEANUP_DELAY_MS);
};

// The count and write share one transaction: concurrent tabs
// cannot exceed the cap. Existing records are never automatically deleted.
export const saveExperiment = async (experiment) => {
  const db = await openDatabase();

  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      let limitReached = false;

      const count = store.count();

      count.onsuccess = () => {
        if (count.result >= MAX_SAVED_EXPERIMENTS) {
          limitReached = true;
          tx.abort();
          return;
        }

        store.add(experiment);
      };

      tx.oncomplete = () => resolve();

      tx.onabort = () => {
        const error = limitReached
          ? new Error(
              `Archive limit reached (${MAX_SAVED_EXPERIMENTS} experiments). ` +
                'Export this run now, then remove an archived run if you want ' +
                'to free space. Existing evidence was not deleted.',
            )
          : (tx.error ?? new Error('Storage transaction aborted.'));

        reject(error);
      };
    });
  } finally {
    db.close();
  }
};

// Read one record at a time, retaining only small summaries
// and aggregate rows. Legacy records still require an
// individual structured clone.
export const listExperiments = async () => {
  const db = await openDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const result = [];

      const request = tx.objectStore(STORE_NAME).openCursor();

      request.onsuccess = () => {
        const cursor = request.result;

        if (!cursor) {
          return;
        }

        const item = cursor.value;
        const trials = item.evidence.trials;

        const configurationCount = new Set(
          trials.map((trial) => trial.config.configurationId ?? 'legacy'),
        ).size;

        result.push({
          id: item.id,
          createdAt: item.createdAt,
          complete: item.complete,
          version: item.evidence.version,
          trialCount: trials.length,
          plannedTrials: item.evidence.plannedTrials,
          config: trials[0]?.config,
          configurationCount,
          rows: trials.flatMap((trial) => trial.rows),
        });

        cursor.continue();
      };

      tx.oncomplete = () => resolve(result);

      tx.onabort = () => {
        reject(tx.error ?? new Error('Archive read failed.'));
      };
    });
  } finally {
    db.close();
  }
};

export const exportExperiment = async (id) => {
  const item = await transaction('readonly', (store) => store.get(id));

  if (!item) {
    throw new Error('Experiment no longer exists. Refresh the archive.');
  }

  const { trials, ...metadata } = item.evidence;

  const parts = [JSON.stringify(metadata).slice(0, -1), ',"trials":['];

  trials.forEach((trial, index) => {
    if (index) {
      parts.push(',');
    }

    parts.push(JSON.stringify(trial));
  });

  parts.push(']}');

  downloadFile(`${id}.json`, parts, 'application/json');
};

export const deleteExperiment = (id) => {
  return transaction('readwrite', (store) => store.delete(id));
};

export const getExperimentEvidence = async (id) => {
  const item = await transaction('readonly', (store) => store.get(id));

  if (!item) {
    throw new Error('Experiment no longer exists.');
  }

  return item.evidence;
};
