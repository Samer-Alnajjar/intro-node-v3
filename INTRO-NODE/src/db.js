import fs from 'fs/promises';

const DB_PATH = new URL('../db.json', import.meta.url);

export const getDB = async () => {
  try {
    const db = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(db);
  } catch (error) {
    throw new Error('Issue while reading data from DB', { cause: error });
  }
}

export const saveDB = async(db) => {
  try {
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    return db;
  } catch (error) {
    throw new Error('Issue while saving data to DB', { cause: error });
  }
}

export const insertDB = async(note) => {
  try {
    const db = await getDB();
    db.notes.push(note);
    await saveDB(db);
    return note;
  } catch (error) {
    throw new Error('Issue while inserting note into DB', { cause: error });
  }
}
