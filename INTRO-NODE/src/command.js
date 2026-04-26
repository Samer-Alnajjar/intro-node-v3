import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { newNote, getAllNotes, findNotes, removeNote, removeAllNotes } from './notes.js';
import {listNotes} from '../../src/utils.js'
import { start } from './server.js';

const argv = yargs(hideBin(process.argv))
// angle brackets <> means it is a must have parameter
.command('new <note>', 'create a new note', yargs => {
  return yargs.positional('note', {
    describe: 'The content of the note you want to create',
    type: 'string'
  })
}, async (argv) => {
  const tags = argv.tags ? argv.tags.split(',') : []
  const note = await newNote(argv.note, tags)
  console.log(`Creating a new note with content:`);
  console.log(note);
})
.option('tags', {
  alias: 't',
  type: 'string',
  description: 'tags to add to the note'
})
.command('all', 'get all notes', () => {}, async (argv) => {
  const notes = await getAllNotes();
  console.log(`Getting all the notes`);
  listNotes(notes);
})
.command('find <filter>', 'get matching notes', yargs => {
  return yargs.positional('filter', {
    describe: 'The search term to filter notes by, will be applied to note.content',
    type: 'string'
  })
}, async (argv) => {
  const note = await findNotes(argv.filter)
  if(note) {
    console.log(`Retreving notes:`);
    console.log(note);
  } else {
    console.log(`Could not find note !!`);
  }
})
.command('remove <id>', 'remove a note by id', yargs => {
  return yargs.positional('id', {
    type: 'number',
    description: 'The id of the note you want to remove'
  })
}, async (argv) => {
  const removedNoteID = await removeNote(argv.id)

  if(removedNoteID) {
    console.log(`removing note ${removedNoteID}`);
  } else {
    console.log(`Could not find the note id ${argv.id}`);
  }
})
// square prackets [] means it is an optional parameter
.command('web [port]', 'launch website to see notes', yargs => {
  return yargs
    .positional('port', {
      describe: 'port to bind on',
      default: 5000,
      type: 'number'
    })
}, async (argv) => {
  const notes = await getAllNotes()
  start(notes, argv.port)
})
.command('clean', 'remove all notes', () => {}, async (argv) => {
  await removeAllNotes()
  console.log(`All notes have been removed`);
})
.demandCommand(1)
.parse()

// console.log(argv);

// if (argv.ships > 3 && argv.distance < 53.5) {
//   console.log('Plunder more riffiwobbles!')
// } else {
//   console.log('Retreat from the xupptumblers!')
// }
