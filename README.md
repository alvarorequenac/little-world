# Somewhere, in a Little World

*Somewhere to go when the world gets a little too loud.*

A small pixel-art game for the browser: a café that stays open late, a village with things tucked into it, nine cats, three dogs, some ducks and pandas, and no hurry at all. Plain HTML, CSS and JavaScript, with nothing to install or build. After the first visit it works with no internet. In English and Spanish: the switch is on the title screen and in Settings.

## What is here now

- **The Midnight Café.** Regulars come in, order, and tell you a little more each time. Coffee is made by hand: pull the shot, pour the milk, swirl the foam. Twelve recipes, ten cups, and furniture to rearrange. Beside the window is a small oven with glass shelves: twelve pastries to bake, serve, or eat yourself. Visitors sometimes ask for one with their coffee.
- **The Little Village.** A bookshop, a flower shop, a library, a curio stall, a pond with an island, and an alley with a lamp that has gone out. Eight neighbours with their own days and their own stories.
- **Things to find.** Six poems in pieces, letters, notes, bookmarks, books to read, a museum of sixteen curiosities, and one place that is not on the map.
- **Days that differ.** Weather, four seasons, small events, and new things lying about each morning. It saves by itself.
- **The Forgotten Island.** A green rowing boat at the south edge of the pond goes there. The island takes a new shape each day: a different coast, trees and scatter of shells. There is a bamboo grove, a warm spring, and fishing with no hook and no hurry. Eight fish to meet and six shells to find.
- **Company.** Kiba and Hugo (cats) and Florencia, Luna and Canela (dogs) live in the village. Dogs, ducks, pandas, red pandas and cats can all be befriended, named and asked home, and all but the cats can come along on walks. The journal's Animals page can change the coat of Kiba, Hugo, the dogs, and any other adopted animal that is not a cat.

**Not built yet:** the Moon Garden. Nothing in the game points to it, so nobody will meet a locked door.

## Playing

| | Keyboard | Touch |
|---|---|---|
| Walk | WASD or arrows (Shift to hurry) | Drag anywhere, or tap where to go |
| Look closer, talk, carry on | E or Space | Tap the thing, or the round button |
| Journal | J (also I, M, C) | The book |
| Pause | P or Esc | The two bars |

## Running it on your computer

Double-click `index.html`. That is enough to play and to save.

To try it exactly as it will be online, including offline play, run this in the folder and open the address it prints:

```
node tests/serve.js
```

## Changing or adding words

The English is in `src/`, mostly in `data-text.js` and `data-people.js`. The Spanish is in `src/data-es.js`, one line for each piece of text. If you change the English, change the left side of that line to match. `node tools/strings.js` lists anything without a translation.

## Adding your own music

The game composes its own music as it plays. To use a recording for any place, put the file in `art/audio/` and name it in `content/music.js`. It will be kept for offline play too. Only use music you have the right to share.

## Putting it on GitHub Pages

1. Create a repository on GitHub and upload **the contents of this folder**, so that `index.html` sits at the top level.
2. In the repository, open **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then the `main` branch and the `/ (root)` folder. Save.
4. After a minute or two the page shows the address.

For offline play, open the address once with a connection and wait for the title screen and a few seconds more. After that it opens without one. On a phone, "Add to Home Screen" gives it an icon and a full screen.

Saves live in the browser they were made in. Clearing site data, or using a private window, forgets them. Some iPhones also clear sites that have not been opened for a while, unless they were added to the Home Screen.

### Publishing a new version

Run `node tools/stamp.js` after changing any file, then publish. It marks `sw.js`, which is how devices learn that something is new. A device that already has the game may show the old version once more, fetch the new one quietly, and open it the next time. Saved games carry over, because the save lives in the browser, under the same address. **Changing the address of the site would leave the saves behind.**

## How it is put together

| Folder | What is in it |
|---|---|
| `content/` | The music list |
| `src/data-*.js` | Words, people, recipes, cards, maps |
| `src/` | One file for each part of the game; `main.js` ties them together |
| `art/` | The finished drawings |
| `tools/art/` | The Python that draws them. `python tools/art/build.py` redraws everything (needs Pillow and numpy). |
| `tests/` | `node tests/run.js` plays the game in Chrome and checks it (Node 22 or later) |
| `sw.js` | Offline play. If you add a new file to the game, add its name to the list there. |
| `tests/old-saves.json` | Games saved by the first published version. The checks open them to be sure nothing is ever lost. |

## Sources for the Little Mind Museum

The cards most likely to be told wrongly were checked against these. The rest are well-established findings written from general knowledge.

- Brain size and neuron counts: [Azevedo et al., 2009](https://pubmed.ncbi.nlm.nih.gov/19226510/)
- Naming a feeling: [Lieberman et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17576282/)
- Human tears: [Gračanin, Bylsma and Vingerhoets, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6402489)
- Hearing your own name: [cocktail party effect](https://en.wikipedia.org/wiki/Cocktail_party_effect), and a [later replication](https://pmc.ncbi.nlm.nih.gov/articles/PMC8908911)
- Yawning and empathy, which is still unsettled: [Massen and Gallup, 2017](https://dare.uva.nl/id/dc53ddf8-3f2b-415a-bd16-49f5b5a587bf)

The drawings, stories, poems and music were all made for this game.
