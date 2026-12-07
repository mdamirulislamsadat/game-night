// Dares for a table of adults playing in front of family: bold and silly is
// good, but nothing sexual, crude, physically unsafe, or involving anyone's
// phone or private stuff. Games hand these out when a player is stuck (the
// dare earns a secret hint) and to the losing side at the end.
import { bagPick } from './fair.js';

export const DARES = [
  // sing
  { tag: 'sing', text: 'Sing “Happy Birthday” like an opera singer.' },
  { tag: 'sing', text: 'Sing one line of any Bangla song, with full emotion.' },
  { tag: 'sing', text: 'Hum a famous song. The table has to guess it.' },
  { tag: 'sing', text: 'Sing the next thing you say instead of speaking it.' },
  { tag: 'sing', text: 'Make up a ten-second jingle about the person on your right.' },
  { tag: 'sing', text: 'Sing the alphabet as slowly and dramatically as you can, up to G.' },
  // voices
  { tag: 'voice', text: 'Narrate the room like a nature documentary for 15 seconds.' },
  { tag: 'voice', text: 'Commentate what’s happening in the room like a cricket match.' },
  { tag: 'voice', text: 'Announce today’s breakfast like breaking news.' },
  { tag: 'voice', text: 'Say “Biryani” in five different emotions.' },
  { tag: 'voice', text: 'Do your best villain laugh. The table rates it out of 10.' },
  { tag: 'voice', text: 'Talk like a robot until it’s your turn again.' },
  { tag: 'voice', text: 'Give a weather report from inside a storm.' },
  { tag: 'voice', text: 'Say a tongue twister three times fast: “Red lorry, yellow lorry.”' },
  { tag: 'voice', text: 'Do an impression of a teacher taking attendance.' },
  // act
  { tag: 'act', text: 'Act out brushing your teeth like an action movie scene.' },
  { tag: 'act', text: 'Be a rickshaw puller bargaining hard over a fare.' },
  { tag: 'act', text: 'Do a slow-motion fight scene with an invisible enemy.' },
  { tag: 'act', text: 'Pretend you just won a cricket World Cup. Give the speech.' },
  { tag: 'act', text: 'Accept an award for “Best Liar of the Year”. Thank your family.' },
  { tag: 'act', text: 'Act like a cat that really wants food, until someone laughs.' },
  { tag: 'act', text: 'Do a three-sentence cooking show for an imaginary dish.' },
  { tag: 'act', text: 'Walk across the room like a fashion model.' },
  { tag: 'act', text: 'Be a statue for 15 seconds while everyone tries to make you laugh.' },
  // move
  { tag: 'move', text: 'Dance like a robot for 10 seconds.' },
  { tag: 'move', text: 'Do five jumping jacks while saying “I am innocent!”' },
  { tag: 'move', text: 'Balance a pillow on your head for 10 seconds.' },
  { tag: 'move', text: 'Show your best dance move. Everyone must copy it.' },
  { tag: 'move', text: 'Walk like a penguin to the door and back.' },
  // silly
  { tag: 'silly', text: 'Make three different animal sounds. The table picks the best.' },
  { tag: 'silly', text: 'Make the sound of a pressure cooker whistle.' },
  { tag: 'silly', text: 'Compliment everyone in the room in under 20 seconds.' },
  { tag: 'silly', text: 'Say your full name backwards.' },
  { tag: 'silly', text: 'Tell a joke. If nobody smiles, tell another one.' },
  { tag: 'silly', text: 'Speak only in questions until your next turn.' },
  { tag: 'silly', text: 'Name five fruits in five seconds.' },
  { tag: 'silly', text: 'Give a ten-second wedding speech for the person on your left.' },
  // spooky (BHOOTBARI and other dark games)
  { tag: 'spooky', text: 'Tell a ghost story in exactly three sentences.' },
  { tag: 'spooky', text: 'Make the scariest face you can and hold it for five seconds.' },
  { tag: 'spooky', text: 'Walk around the table like a zombie, moaning.' },
  { tag: 'spooky', text: 'Howl like a wolf at the ceiling.' },
  { tag: 'spooky', text: 'Whisper “it’s right behind you” to the person on your left.' },
  { tag: 'spooky', text: 'Do your best haunted-doll laugh.' },
  { tag: 'spooky', text: 'Be a ghost who doesn’t know they’re dead, asking for tea.' },
  { tag: 'spooky', text: 'Creak like an old door, opening very slowly.' },
];

// Draws without repeats until the deck runs out. `used` lives in the game state.
export function drawDare(used, rng, tags = null) {
  const deck = DARES.filter(d => !tags || tags.includes(d.tag)).map(d => d.text);
  return bagPick(deck, used, rng);
}
