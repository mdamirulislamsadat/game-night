# Design previews

**Created by S.A.D.A.T.** Previews of how the games will look and play, before they're built. They stay on your laptop only.

**Open them:** double-click `Open Design Preview.bat` in this folder. Your browser opens at http://localhost:3017/design/. Close the black window when you're done; that stops the preview server. If a preview window is already open from before, close it first so the new one starts with the latest version.

| Page | What it shows |
|---|---|
| `index.html` | The front page, and Lewis's narration in English and Bangla (pick your voice, Lewis-from-your-voice, or the computer copy) |
| `games/` | The eight games written out in full: what each was missing, how a round goes, what's on the table, how you win, what ends it, and a before-and-now check on nine things a party game needs. The plan the real games are built from |
| `patalpuri/` | THE TUNNEL: PATALPURI’s world, from all of Bengal’s folklore. Floor-tales and bosses, Party Leaders, companions, spirits and the dangerous ones, with sources |
| `board/` | SONARGAON’s new board in 3D (from `platform/web/three/sonar3d.js`): the island and the 40-square ring, in Bangla |
| `effects/` | Every move effect: eight 8-bit ones and eight Wired Ink circuit ones. Press a screen to play it |
| `styles/` | The Style Lab: three looks (Wired Ink, 8-Bit Tales, Bengal Folk) on the same four cards, the card anatomy and writing rules, card backs |
| `sonargaon/` | SONARGAON's new rules and a 12-step playable How to Play (Skip any step, Exit any time) |
| `bonraj/` | BONRAJ's card table: your fanned hand, your play mat, the wilds, rivals |
| `record/` | Record the Bengali narration in your own voice; takes save to `voice/takes/` |
| `characters/` | SHONAKTO's suspect wall |
| `voice/` | `lines.json` (every narrator line in Bangla with English subtitles, its character voice, and whether it is a big moment) and the clips, all from your own takes in `takes/`: `lines/` the finished lines (copies the games use live in platform/web/voice/), `demo/` one take in every character, `raw/` your raw takes, `lewis/` Lewis (comparison only), `old/` earlier versions. **Make My Narrator Voice.bat** makes clips for new or re-recorded lines and works with Smart App Control on |

The art, 3D and effects code these pages use lives in `../platform/web/art/` (cards, characters, 2D boards), `../platform/web/three/` (the 3D toy kit, the delta board, toy figures) and `../platform/web/motion/` (the move effects), so the games can reuse it.

Paintings are made on this laptop with the free FLUX.1-schnell model (in `C:/Users/sadat/.gametools/painter`). The prompts are in `styles/jobs*.json`.
