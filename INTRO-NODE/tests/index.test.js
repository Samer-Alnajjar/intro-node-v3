import { jest } from '@jest/globals';

jest.unstable_mockModule('../src/db.js', () => ({
  insertDB: jest.fn(),
  getDB: jest.fn(),
  saveDB: jest.fn(),
}));

const { insertDB, getDB, saveDB } = await import('../src/db.js');
const { newNote, getAllNotes, removeNote } = await import('../src/notes.js');

beforeEach(() => {
  jest.restoreAllMocks(); // resets spies like Date.now
  jest.clearAllMocks();   // resets mock call history/implementations
});

test('newNote inserts data and returns it', async () => {
  // Arrange
  const now = 1234567890;
  jest.spyOn(Date, 'now').mockReturnValue(now);
  insertDB.mockResolvedValue(undefined);

  const note = 'Test note';
  const tags = ['tag1', 'tag2'];
  const expected = { tags, content: note, id: now };

  // Act
  const result = await newNote(note, tags);

  // Assert
  expect(insertDB).toHaveBeenCalledTimes(1);
  expect(insertDB).toHaveBeenCalledWith(expected);
  expect(result).toEqual(expected);
});

test('getAllNotes returns all notes', async () => {
  // Arrange
  const db = { notes: ['note1', 'note2', 'note3'] };
  getDB.mockResolvedValue(db);

  // Act
  const result = await getAllNotes();

  // Assert
  expect(result).toEqual(db.notes);
});

test('removeNote does nothing if id is not found', async () => {
  // Arrange
  const notes = [
    { id: 1, content: 'note 1' },
    { id: 2, content: 'note 2' },
    { id: 3, content: 'note 3' },
  ];
  getDB.mockResolvedValue({ notes });

  // Act
  const idToRemove = 4;
  const result = await removeNote(idToRemove);

  // Assert
  expect(saveDB).not.toHaveBeenCalled();
  expect(result).toBeUndefined();
});

test('removeNote removes a note and persists the new list', async () => {
  // Arrange
  const notes = [
    { id: 1, content: 'note 1' },
    { id: 2, content: 'note 2' },
    { id: 3, content: 'note 3' },
  ];
  getDB.mockResolvedValue({ notes });
  saveDB.mockResolvedValue(undefined);

  // Act
  const result = await removeNote(2);

  // Assert
  expect(saveDB).toHaveBeenCalledTimes(1);
  expect(saveDB).toHaveBeenCalledWith({
    notes: [
      { id: 1, content: 'note 1' },
      { id: 3, content: 'note 3' },
    ],
  });
  expect(result).toBe(2);
});
