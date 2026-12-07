// The secret-chat rules every game with chatChannels must keep. Games' own
// tests call this at every phase of every simulated game.
//   - a phone is in one chat at most: the team chat OR the ghost chat, never both
//   - the ghost chat is exactly the dead; a living player never sees it
//   - the team chat is exactly the living members of the hidden team (once
//     there are two of them); a dead teammate loses it, an outsider never gets it
//   - when the game is over, nobody has any chat
import assert from 'node:assert/strict';

export function checkChannels(G, match, onTeam) {
  const g = match.game;
  const ids = match.players.map(p => p.id);
  const dead = ids.filter(id => !g.alive.includes(id));
  assert.deepEqual(G.chatChannels(match, 'stranger'), [], 'someone outside the game got a chat');

  const members = {};
  for (const id of ids) {
    const chats = G.chatChannels(match, id);
    if (g.phase === 'over') {
      assert.deepEqual(chats, [], 'chat must close when the game ends');
      continue;
    }
    assert.ok(chats.length <= 1, `${id} is in two chats at once: ${chats.map(c => c.id)}`);
    for (const c of chats) {
      if (c.id === 'ghosts') assert.ok(dead.includes(id), `${id} is alive but got the ghost chat`);
      else {
        assert.ok(!dead.includes(id), `${id} is dead but kept the ${c.id} chat`);
        assert.ok(onTeam(id), `${id} is not on the team but got the ${c.id} chat`);
      }
      (members[c.id] ??= []).push(id);
    }
  }
  if (g.phase === 'over') return;

  assert.deepEqual(members.ghosts ?? [], dead, 'every dead player, and only them, is in the ghost chat');
  const teamChats = Object.keys(members).filter(id => id !== 'ghosts');
  assert.ok(teamChats.length <= 1, `more than one team chat: ${teamChats}`);
  const livingTeam = ids.filter(id => !dead.includes(id) && onTeam(id));
  assert.deepEqual(teamChats.length ? members[teamChats[0]] : [], livingTeam.length >= 2 ? livingTeam : [],
    'the team chat holds exactly the living teammates');
}
