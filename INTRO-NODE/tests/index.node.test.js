import test, { mock } from 'node:test';
import assert from 'node:assert/strict';

const freshImport = async (relativePath) => {
  // Ensure a fresh module instance per test (avoids ESM module cache).
  const url = new URL(relativePath, import.meta.url);
  url.searchParams.set('t', `${Date.now()}-${Math.random()}`);
  return import(url.href);
};

test('newNote inserts data and returns it', async () => {
  const insertDB = mock.fn(async () => undefined);
  const getDB = mock.fn();
  const saveDB = mock.fn();

  mock.module('../src/db.js', () => ({
    insertDB,
    getDB,
    saveDB,
  }));

  const { newNote } = await freshImport('../src/notes.js');

  const now = 1234567890;
  const dateNow = mock.method(Date, 'now', () => now);

  const note = 'Test note';
  const tags = ['tag1', 'tag2'];
  const expected = { tags, content: note, id: now };

  const result = await newNote(note, tags);

  assert.deepEqual(result, expected);
  assert.equal(insertDB.mock.calls.length, 1);
  assert.deepEqual(insertDB.mock.calls[0].arguments, [expected]);

  dateNow.mock.restore();
  mock.reset();
});

test('getAllNotes returns all notes', async () => {
  const insertDB = mock.fn();
  const getDB = mock.fn(async () => ({ notes: ['note1', 'note2', 'note3'] }));
  const saveDB = mock.fn();

  mock.module('../src/db.js', () => ({
    insertDB,
    getDB,
    saveDB,
  }));

  const { getAllNotes } = await freshImport('../src/notes.js');

  const result = await getAllNotes();
  assert.deepEqual(result, ['note1', 'note2', 'note3']);

  mock.reset();
});

test('removeNote does nothing if id is not found', async () => {
  const insertDB = mock.fn();
  const getDB = mock.fn(async () => ({
    notes: [
      { id: 1, content: 'note 1' },
      { id: 2, content: 'note 2' },
      { id: 3, content: 'note 3' },
    ],
  }));
  const saveDB = mock.fn(async () => undefined);

  mock.module('../src/db.js', () => ({
    insertDB,
    getDB,
    saveDB,
  }));

  const { removeNote } = await freshImport('../src/notes.js');

  const result = await removeNote(4);
  assert.equal(result, undefined);
  assert.equal(saveDB.mock.calls.length, 0);

  mock.reset();
});

test('removeNote removes a note and persists the new list', async () => {
  const insertDB = mock.fn();
  const getDB = mock.fn(async () => ({
    notes: [
      { id: 1, content: 'note 1' },
      { id: 2, content: 'note 2' },
      { id: 3, content: 'note 3' },
    ],
  }));
  const saveDB = mock.fn(async () => undefined);

  mock.module('../src/db.js', () => ({
    insertDB,
    getDB,
    saveDB,
  }));

  const { removeNote } = await freshImport('../src/notes.js');

  const result = await removeNote(2);
  assert.equal(result, 2);
  assert.equal(saveDB.mock.calls.length, 1);
  assert.deepEqual(saveDB.mock.calls[0].arguments, [
    {
      notes: [
        { id: 1, content: 'note 1' },
        { id: 3, content: 'note 3' },
      ],
    },
  ]);

  mock.reset();
});

