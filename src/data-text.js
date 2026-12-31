/* Every written thing in the world that is not a conversation. All of it is original. */
(function (LW) {
'use strict';

/* Six poems, each torn into four pieces. The player finds the pieces and puts them in order. */
LW.POEMS = {
  lamps: { title: 'The Lamplighter Goes Home', lines: [
    'At dusk he walks the crooked street\nand leaves a small gold word on every pole.',
    'The houses read them, one by one,\nand answer with a window or a coal.',
    'By midnight there is nothing left to say.\nThe last flame leans. He cups it with his hand.',
    'Then he goes home by dark, the way\nthe tide goes home, and does not need the land.'] },
  rain: { title: 'Instructions for Rain', lines: [
    'First, let it in. Not through the roof;\nthrough the part of you that listens.',
    'Second, put on the kettle. Rain is a guest\nwho likes to hear that it has been expected.',
    'Third, forgive the afternoon its unfinished list.\nNothing you meant to do is going anywhere.',
    'Last, when it stops, go out and look:\nthe whole street wearing the sky like a borrowed coat.'] },
  cat: { title: 'What the Black Cat Knows', lines: [
    'She knows which stair complains, and which one keeps\nyour secret when you come down late for bread.',
    'She knows the hour the house itself goes soft,\nand fits her small engine against your side.',
    'She has been told the names of all the stars\nand thinks the one above the stove is best.',
    'Ask what she knows of love. She shuts her eyes,\nwhich is, in her language, the entire reply.'] },
  library: { title: 'Marginalia', lines: [
    'Someone before me loved this line.\nThe pencil shook a little at the end.',
    'I never learned the hand it came from,\nonly that it stopped here, and was moved.',
    'So I have put a mark beside the mark,\na lit window across the road from yours.',
    'Reader, whoever you turn out to be:\nthere is still room. The margin is wide.'] },
  sea: { title: 'Postcard, Unposted', lines: [
    'The sea is doing its one enormous trick again,\nleaving, and then not leaving.',
    'Tonight it is the colour of the inside of a shell,\nor of a thing you almost said.',
    'I have kept you a place on the wall beside me.\nThe stone is warm. It holds the day a while.',
    'No message. Only this: that it was beautiful,\nand that I turned to tell someone.'] },
  moon: { title: 'Small Hours', lines: [
    'There is a room inside the night\nthat only the sleepless ever see furnished.',
    'It has one chair, a clock with patient hands,\nand a moon someone forgot to switch off.',
    'If you are there now, sit. You have not failed\nat anything. The dark is only resting its eyes.',
    'Morning is already on the road to you,\ncarrying its shoes so as not to wake the birds.'] },
};

/* Books: an excerpt you can sit down and read. */
LW.BOOKS = {
  cartog: { t: 'The Cartographer\u2019s Apology', by: 'E. M. Thistlewood', icon: 'book2', p: ['For thirty years I drew the coast wrong on purpose.', 'Only by a little: one cove, left out. Captains would have crowded it. Painters would have come with their umbrellas. And so I drew a plain grey line where the best morning of my life had been, and I told the Admiralty it was cliffs.', 'I am old now, and I should like to correct the record. There is a cove. The water is green to a depth of four men. I will not say where. I only wanted somebody to know that the map is not the whole of it. The map is never the whole of it.'] },
  moth: { t: 'A Moth\u2019s Guide to the Moon', by: 'Anonymous, probably a moth', icon: 'book3', p: ['Chapter One: That Is Not the Moon.', 'Chapter Two: That Is Not the Moon Either.', 'Chapter Three: On Being Mistaken, and How Warm It Was.', 'Chapter Four: A friend writes to ask whether it was worth it. I have singed two feet and lost most of a Tuesday. But I will say this for lamps: somebody lit them. Nobody lit the moon. When you fly at a lamp you are flying, however foolishly, toward someone who stayed up.'] },
  orchard: { t: 'The Orchard Keeper\u2019s Daughter', by: 'Lisbet Arrowood', icon: 'book0', p: ['Every apple in the lower field had been given a name, and it was her job to tell them when they were ready.', '\u201cHow do you know?\u201d asked the boy from the mill, who counted everything.', '\u201cYou hold it,\u201d she said, \u201cand you do not pull. You only lift a little, as if you were asking. If it wants to come, it comes.\u201d', 'He thought about that for eleven years. Then he came up the hill with his hat in his hands, and did not pull.'] },
  ghosts: { t: 'Polite Ghosts of the Northern Railway', by: 'Capt. Osric Bellweather', icon: 'book7', p: ['The ghost at Platform Two raises his hat. He has raised it to every train since the winter of the long snow, and the drivers raise theirs back.', 'I asked the stationmaster if it troubled him. \u201cSir,\u201d he said, \u201cthe living passengers do not say good evening to me at all.\u201d', 'I have amended my notes. Under the heading Nature of the Disturbance I have written: none. Under the heading Recommended Action: say good evening.'] },
  weather: { t: 'An Almanac of Indoor Weather', by: 'Prudence Okonjo-Fell', icon: 'book6', p: ['SUNDAY, LATE. A low drift of melancholy from the direction of the laundry. Clears with toast.', 'TUESDAY. Bright intervals. Somebody sang on the stairs.', 'THURSDAY. Heavy silence over the kitchen table, moving slowly east. Do not attempt to push it. Sit near it with a lamp. By nine it will usually say what it came to say.', 'GENERAL OUTLOOK: changeable. It has always been changeable. This is not a fault in the house.'] },
  letters: { t: 'Letters to a Lighthouse', by: 'Tobias Wren-Hale', icon: 'book4', p: ['Dear Lighthouse, I realise you are a building.', 'Dear Lighthouse, thank you for not replying. It has made it much easier to be honest.', 'Dear Lighthouse, last night I was a long way out and quite sure of nothing, and there you were, saying the only word you know, over and over, with your whole body. Here. Here. Here.', 'Dear Lighthouse, I think it may be the best word. I am going to try saying it to people.'] },
  tea: { t: 'The Slow Kettle', by: 'Ines Marrowby', icon: 'book1', p: ['My grandmother owned the slowest kettle in the county and would not hear of replacing it.', '\u201cIt takes exactly as long,\u201d she used to say, \u201cas it takes a person to stop pretending.\u201d', 'Guests would arrive entirely well, thank you, quite busy, couldn\u2019t stay. Then the kettle would begin its long low thinking. And somewhere around the tenth minute they would put down their gloves and say: actually.'] },
  foxes: { t: 'Seven Foxes, One Coat', by: 'M. Alder & Sons', icon: 'book5', p: ['The eldest fox wore it to market. The second wore it to be brave. The third wore it to a funeral and gave it back smelling of rain.', 'The fourth fox lost it, and cried, and found it. The fifth took it up at the hem. The sixth fox said it had never suited her, and slept in it for a week.', 'By the time it reached the seventh fox it was more darning than coat. She put it on. It was the warmest thing in the world. There were six foxes in it already.'] },
};

LW.LETTERS = {
  keeper: { t: 'The Keeper\u2019s Letter', b: 'If you are reading this, the door knew you. It sticks for everyone else.\n\nThe caf\u00e9 is yours now, for as long as you like it, and it will keep for as long as you are away. Nothing here goes stale. Nobody is counting.\n\nThe black cat is called Inkwell. She was here before me, and has opinions about the armchair.\n\nMake the coffee slowly. Leave a lamp on. People will come in out of the rain, and mostly what they want is for someone to be glad they did.\n\n\u2014 the one who kept the lamp before you' },
  soldier: { t: 'Found in a coat lining', b: 'I have been trying to describe the light here and I have given up. It is like being forgiven by an orange.\n\nI ate one today, on a wall, with my boots off. I saved you the peel. It does not travel well but I am sending it anyway, because I wanted you to have the end of something nice.' },
  baker: { t: 'Pinned behind the oven', b: 'To whoever takes the early shift after me:\n\nThe third shelf runs hot. The back door wants a kick, low and to the left. At ten to five the street is completely blue and there is no one in it but you and the bread.\n\nYou will complain about the hour. Then one day you will have a morning off, and wake at ten to five, and miss it.' },
  astronomer: { t: 'From an observatory, undated', b: 'You asked if it makes me feel small.\n\nIt did at first. Then one night I realised that all that light had come all that way, for longer than there have been eyes, and had ended up in mine. It could have landed on a roof.\n\nI do not feel small any more. I feel met.' },
  apology: { t: 'Slipped under a door', b: 'I was wrong about the curtains.\n\nI was also wrong about the other thing, but I find I can only write about the curtains. They look very well. You were right about the green. You were right about the green all along, and I am outside, and it is raining, and I have brought soup.' },
  gardener: { t: 'In a seed packet', b: 'These may not be what the label says. I mixed the envelopes in the wind.\n\nPlant them anyway. I have come to believe that not knowing is half the reason to put anything in the ground.' },
  traveller: { t: 'Left on a train seat', b: 'To the person who sits here next:\n\nLook left after the second tunnel. It only lasts four seconds. There is a white horse, and a blue gate, and a hill behind them like a shoulder.\n\nI have made this journey for nine years and have never once managed to tell anybody in time.' },
};

LW.NOTES = {
  midnight: { t: 'Note in a recipe tin', b: 'For the nights when nothing on the board will do: a dark shot, a little foam, chocolate from the high shelf, and one spoon of the purple jar.\n\nI never wrote it on the menu. I only called it The Midnight.' },
  hedge: { t: 'Note tied to a branch', b: 'The petals are not falling from any tree I can find.\n\nThey only lie on the little path between the library and the flower shop. As if someone walked that way with their arms full.' },
  fountain: { t: 'Chalked under a bench', b: 'Something at the bottom of the fountain is not a coin.\n\nIt winks when you make a wish. It has been winking at me for a month and I have run out of pennies.' },
  cats: { t: 'Household memorandum', b: 'RE: THE CATS\n\n1. We do not own them.\n2. Slowly is the only speed.\n3. A cat who shuts both eyes at you has paid you a compliment. Return it.' },
  piano: { t: 'Under a piano lid', b: 'It has been out of tune since the flood and I have forbidden anyone to fix it. Middle C sounds like a door opening in a house you used to live in.' },
  alley: { t: 'Written on a matchbox', b: 'The lamp in the alley went out the night the curator left. The door is still there, behind the ivy.\n\nIt was never locked. It was only ever shy.' },
};

/* Pages of a diary locked with a small key. */
LW.PAGES = [
  { t: 'Diary, first page', b: 'I have taken the caf\u00e9. Everybody says it is a poor corner for trade: the street bends away from it. But I stood inside this morning with the rain coming down all the windows at once, and it was like standing inside a violin.' },
  { t: 'Diary, second page', b: 'A black cat has walked in and gone straight to the armchair, like someone returning to a book. I asked what she was called. She looked at the ink on my fingers.' },
  { t: 'Diary, third page', b: 'Slow winter. Eleven customers this week. One of them sat for three hours with a letter and did not open it. I kept her cup full and said nothing. When she left she said it was the kindest conversation she had had all year.' },
  { t: 'Diary, fourth page', b: 'There is a place past the hedge where the land simply stops and the evening goes on without it. I have put a bench there. I have not told anyone. Some things you do not hide; you just let them be found.' },
  { t: 'Diary, fifth page', b: 'My knees have begun to talk about the stairs. I think it is nearly someone else\u2019s turn. I am not sad. I have noticed that a lamp is not used up by lighting another one.' },
  { t: 'Diary, last page', b: 'I have left the key where wishes go. I have left the bench where the land stops, in case anyone should ever need to sit and say nothing at all. And I have left the lamp on.' },
];

LW.MARKS = {
  burg: { t: 'Burgundy ribbon', b: '\u201cStop here. Tomorrow will still be on the next page.\u201d', icon: 'mark0' },
  fern: { t: 'Pressed fern', b: 'So flat and so green, as if it had only just decided to hold still.', icon: 'mark1' },
  night: { t: 'Midnight ticket', b: 'Admit one. The rest has been worn away by a thumb.', icon: 'mark2' },
  lav: { t: 'Lavender card', b: 'It still smells of the summer somebody closed the book on.', icon: 'mark3' },
  amber: { t: 'Autumn strip', b: 'On the back, in pencil: \u201cthe good part starts here.\u201d', icon: 'mark4' },
  rose: { t: 'Silk rose tag', b: 'Cut from the hem of a dress that danced, by the look of it.', icon: 'mark5' },
  sea: { t: 'Tide table', b: 'Folded to the day with the lowest water. A time is circled twice.', icon: 'mark6' },
  oak: { t: 'Shaving of oak', b: 'Thin enough to read through. Someone was making a cradle, or a boat.', icon: 'mark7' },
};

LW.COLLECT = {
  leaf: { t: 'Copper leaf', b: 'It let go beautifully.', s: [2], w: 5 }, acorn: { t: 'Acorn', b: 'An oak, folded up very small.', s: [2, 1], w: 4 },
  pinecone: { t: 'Pinecone', b: 'It opens when the weather is dry and shuts when it rains. So do you.', s: [3, 2], w: 4 }, feather: { t: 'Night-blue feather', b: 'Nobody has seen the bird.', s: [0, 1, 2, 3], w: 3 },
  button: { t: 'Lost button', b: 'Somewhere a coat is waiting.', s: [0, 1, 2, 3], w: 3 }, stone: { t: 'Wishing stone', b: 'A white line goes all the way round.', s: [0, 1, 2, 3], w: 3 },
  mushroom: { t: 'Violet cap', b: 'It hums, very slightly, after dark.', s: [2, 1], w: 3 }, stardust: { t: 'Fallen star', b: 'Still warm. Please do not put it in the sugar bowl.', s: [], w: 0 },
  rose: { t: 'Rambling rose', b: 'It climbed over somebody\u2019s wall to be picked.', s: [0, 1], w: 3, flower: 1 }, lavender: { t: 'Lavender', b: 'Sleep, on a stalk.', s: [1, 0, 2], w: 4, flower: 1 },
  daisy: { t: 'Daisy', b: 'It loves you. It does not know any other answer.', s: [0, 1, 2], w: 5, flower: 1 }, bluebell: { t: 'Bluebell', b: 'Rings if you are the right size.', s: [0], w: 5, flower: 1 },
  marigold: { t: 'Marigold', b: 'A small, stubborn sun.', s: [1, 2], w: 4, flower: 1 }, tulip: { t: 'Dusty tulip', b: 'It bows a little lower every evening.', s: [0, 3], w: 4, flower: 1 },
  /* from the Forgotten Island; "isle" is how often the tide leaves one */
  scallop: { t: 'Peach scallop', b: 'A small fan, for a small and very elegant person.', s: [], w: 0, isle: 6 }, moonsnail: { t: 'Moon snail', b: 'Go in at the door and keep turning left.', s: [], w: 0, isle: 5 },
  auger: { t: 'Rose spire', b: 'A staircase, and nobody at the top.', s: [], w: 0, isle: 5 }, urchin: { t: 'Lavender urchin', b: 'Five petals, dotted on by someone patient.', s: [], w: 0, isle: 4 },
  abalone: { t: 'Storm shell', b: 'Plain on the outside. Turn it over.', s: [], w: 0, isle: 3 }, seaglass: { t: 'Sea glass', b: 'Once a bottle, and furious about it. The sea talked it round.', s: [], w: 0, isle: 5 },
};
/* Fish of the Forgotten Island. Met, admired, and let go. */
LW.FISH = {
  minnow: { t: 'Small Hello', b: 'It is mostly eyes, and all of them are pleased to see you.', w: 6 }, sardine: { t: 'Pinstripe', b: 'Late for a meeting of nine thousand.', w: 5 },
  blushfin: { t: 'Blushfin', b: 'Goes pinker the longer you look. Look away, out of kindness.', w: 4, part: ['morning', 'evening', 'night'] }, ribbon: { t: 'Ribbon Carp', b: 'Someone tied the sea up as a present, and this is the end of the bow.', w: 4, part: ['morning', 'day', 'evening'] },
  teafish: { t: 'Tea Fish', b: 'The colour of the second cup. Comes up when it rains.', w: 4, wet: 1 }, clockfish: { t: 'Clockfish', b: 'It has never once been on time, and has never once minded.', w: 2 },
  lanternfish: { t: 'Lanternfish', b: 'It left a light on for you, down there.', w: 4, part: ['evening', 'night'] }, moonfish: { t: 'Moonfish', b: 'Round, pale, and gone by morning.', w: 2, part: ['night'] },
};
/* what the tide has pushed up the beach, one a day */
LW.FLOTSAM = [
  'A crate, half full of sand. Stencilled on the lid: THIS WAY UP. It is not.', 'One left boot, with a crab in it. The crab has hung a bit of weed over the door.', 'A tea tin, dented, still tight. You prise up the lid, and out comes somebody else\u2019s kitchen.',
  'A crate of straw, packed as if around something precious. The something has got up and left.', 'A ship\u2019s biscuit barrel. Whoever sank had their priorities in order.', 'A drawer. Just the drawer. It must have come away in the middle of an argument.',
  'A birdcage with its door tied carefully open.', 'A sign that says NO FISHING. It has come a very long way to say it.', 'A sewing box, all the threads run together into one colour nobody has named.',
];
LW.KEEP = { /* things that live in the satchel */
  biscuit: { t: 'Biscuits for good company', b: 'Dogs approve. So do ducks.' }, bamboo: { t: 'Bamboo shoot', b: 'Pandas, red ones and otherwise, will hear you out.' },
  treat: { t: 'Fish treat', b: 'Cats become very honest around these.' }, penny: { t: 'Moon pennies', b: 'What people leave under the saucer.' }, glasses: { t: 'Wire spectacles', b: 'The left arm has been mended with thread.' },
  letterwren: { t: 'Wren\u2019s envelope', b: 'Addressed to Theo. It has been opened and resealed a great many times.', icon: 'letter' }, candle: { t: 'Beeswax candle', b: 'It would fit a lantern very well.' },
  sheet: { t: 'Loose sheet of music', b: 'Eight bars, and a pencilled question mark.' }, bottle: { t: 'Bottled message', b: 'The cork is sealed with blue wax.' }, key: { t: 'Tiny brass key', b: 'Cold from the fountain. Too small for a door.' }, childmap: { t: 'Nell\u2019s map', b: 'Not to scale. There is a dragon where the library should be, and three petals beside a gap in the hedge.' },
};

/* what the little oven can make; "after" is how many different kinds you have baked before this one comes to mind */
LW.PASTRY = {
  croissant: { t: 'Butter croissant', b: 'Twenty-seven layers, and every one of them had a nice morning.' },
  cookie: { t: 'Chocolate chip cookie', b: 'Still soft in the middle, like most people.' },
  concha: { t: 'Rose concha', b: 'A sweet bun wearing a small pink shell.' },
  roll: { t: 'Cinnamon roll', b: 'Begin at the outside. The good news is in the middle.' },
  muffin: { t: 'Blueberry muffin', b: 'Has a hat, and knows it.' },
  brownie: { t: 'Fudge brownie', b: 'A very small, very serious square.' },
  churro: { t: 'Sugared churros', b: 'They leave evidence.' },
  macaron: { t: 'Rose macaron', b: 'Two small clouds, holding hands.' },
  shortcake: { t: 'Strawberry shortcake', b: 'It is somebody\u2019s birthday somewhere.', after: 2 },
  lemontart: { t: 'Lemon tart', b: 'Sunshine, with an opinion.', after: 3 },
  cheesecake: { t: 'Berry cheesecake', b: 'Takes all night to set. So do some conversations.', after: 4 },
  carrotcake: { t: 'Carrot cake', b: 'A vegetable, dressed for a party.', after: 5 },
};
LW.CUPS = {
  plain: { t: 'The house cup', b: 'Heavy, honest, slightly chipped.' }, burgundy: { t: 'Burgundy and gold', b: 'For when the evening is wearing a good coat.' }, moon: { t: 'Moonrise', b: 'Fills up as you drink.' }, cat: { t: 'The cat cup', b: 'It watches you add sugar.' },
  stars: { t: 'Constellation', b: 'A map of a sky nobody recognises.' }, stripe: { t: 'Garden stripe', b: 'Smells faintly of tomatoes.' }, flower: { t: 'Hedgerow', b: 'Painted by someone who was not in a hurry.' }, wave: { t: 'High tide', b: 'Caspian swears you can hear it.' }, shell: { t: 'Low tide', b: 'Hold it to your ear before you pour.' }, kintsugi: { t: 'The mended cup', b: 'Broken once, and put back together with gold.' },
};

LW.JARS = { chocolate: 'Dark chocolate', vanilla: 'Vanilla', cinnamon: 'Cinnamon', honey: 'Honey', lavender: 'Lavender', rose: 'Rose petal', ginger: 'Ginger', pumpkin: 'Pumpkin', peach: 'Peach' };
LW.JAR_ICON = { lavender: 'lavjar', rose: 'rosejar' };
/* milk: 0 none, 1 a little (foamy), 2 plenty */
LW.RECIPES = {
  espresso: { t: 'Espresso', milk: 0, add: [], b: 'Small, dark, and to the point.' },
  cappuccino: { t: 'Cappuccino', milk: 1, add: [], b: 'Mostly cloud.' },
  latte: { t: 'Latte', milk: 2, add: [], b: 'A long, soft sentence.' },
  mocha: { t: 'Mocha', milk: 2, add: ['chocolate'], b: 'Dessert, pretending to be an errand.' },
  vanilla: { t: 'Vanilla Latte', milk: 2, add: ['vanilla'], b: 'Tastes the way old paper smells.' },
  honey: { t: 'Honey Cinnamon Latte', milk: 2, add: ['honey', 'cinnamon'], b: 'For throats that have been brave all day.' },
  lavmoon: { t: 'Lavender Moon', milk: 2, add: ['lavender', 'vanilla'], b: 'Dusk, with a saucer.' },
  roserain: { t: 'Rose in the Rain', milk: 1, add: ['rose', 'vanilla'], season: 0, b: 'Spring special. It blushes.' },
  longlight: { t: 'The Long Light', milk: 1, add: ['peach', 'honey'], season: 1, b: 'Summer special. Nine in the evening and still golden.' },
  ember: { t: 'Pumpkin Ember', milk: 2, add: ['pumpkin', 'cinnamon'], season: 2, b: 'Autumn special. A small bonfire, held in both hands.' },
  snowed: { t: 'Snowed-In Gingerbread', milk: 2, add: ['ginger', 'cinnamon'], season: 3, b: 'Winter special. The roads are closed. What a pity.' },
  midnight: { t: 'The Midnight', milk: 1, add: ['chocolate', 'lavender'], secret: 1, b: 'Never on the menu.' },
};
LW.ART = { heart: 'A heart', fern: 'A fern', moon: 'A crescent moon', cat: 'A cat, more or less', star: 'A star' };

LW.DECOR = {
  rug_burg: { t: 'Burgundy rug', slot: 'rug', own: 1 }, rug_moon: { t: 'Moonlit rug', slot: 'rug', cost: 24 }, rug_moss: { t: 'Moss-green rug', slot: 'rug', cost: 24 },
  cafe: { t: 'Burgundy damask', slot: 'wall', own: 1, icon: 'pic_sea' }, cafe_green: { t: 'Forest damask', slot: 'wall', cost: 30 }, cafe_night: { t: 'Midnight damask', slot: 'wall', cost: 30 },
  pic_sea: { t: 'Seascape at dusk', slot: 'picA', own: 1 }, pic_moon: { t: 'The little moon', slot: 'picA', cost: 14 }, pic_cat: { t: 'Portrait of a cat', slot: 'picA', cost: 14 }, pic_fern: { t: 'Botanical fern', slot: 'picA', cost: 14 },
  fern: { t: 'Fern', slot: 'plantA', own: 1 }, monstera: { t: 'Monstera', slot: 'plantA', cost: 16 }, bucket1: { t: 'Bluebells and lavender', slot: 'plantA', cost: 12 },
  ficus: { t: 'Little ficus', slot: 'plantB', cost: 20 }, globe: { t: 'Old globe', slot: 'plantB', cost: 22 },
  floorlamp: { t: 'Reading lamp', slot: 'lamp', cost: 20 },
  armchair: { t: 'Burgundy armchairs', slot: 'chairs', own: 1 }, armchair_g: { t: 'Midnight armchairs', slot: 'chairs', cost: 28 },
  basket: { t: 'Cat basket', slot: 'bed', cost: 12 }, cattree: { t: 'Cat tower', slot: 'cat', quest: 1 },
  garland_ivy: { t: 'Ivy garland', slot: 'garland', cost: 10 }, garland_lights: { t: 'Fairy lights', slot: 'garland', cost: 16 }, garland_leaves: { t: 'Autumn garland', slot: 'garland', cost: 10 }, garland_paper: { t: 'Paper bunting', slot: 'garland', cost: 10 },
};
LW.SLOTS = { rug: 'Rug', wall: 'Wallpaper', picA: 'Picture', plantA: 'Plant by the counter', plantB: 'Corner', lamp: 'Lamp', chairs: 'Armchairs', bed: 'Basket', cat: 'Cat tower', garland: 'Over the windows' };

LW.CATS = {
  inkwell: { name: 'Inkwell', coat: 'black', breed: 'Bombay', trait: 'Dignified. Reads over your shoulder.', home: ['cafe'], pet: ['Inkwell permits it.', 'She leans in by exactly one inch.', 'She shuts both eyes. In cat, that is a love letter.'], start: 2 },
  marmalade: { name: 'Marmalade', coat: 'orange', breed: 'Ginger tabby', trait: 'Has never once been fed. Ask him.', home: ['village', 'flowers'], pet: ['He falls over sideways, on purpose.', 'His purr rattles a nearby window.', 'He checks your pocket. Then the other pocket.'] },
  semolina: { name: 'Semolina', coat: 'white', breed: 'Turkish Angora', trait: 'Aloof. Secretly counts the days since she saw you.', home: ['village', 'overlook'], pet: ['She looks away, and does not move away.', 'One white hair is now on your sleeve for ever.', 'She allows herself a single, very small chirp.'] },
  quilt: { name: 'Quilt', coat: 'calico', breed: 'Calico', trait: 'Village gossip. Knows whose door is whose.', home: ['village', 'bookshop'], pet: ['She tells you all about it.', 'Mrrp. Mrrp? Mrrp!', 'She walks twice round your ankles to tie the knot.'] },
  fog: { name: 'Fog', coat: 'grey', breed: 'Russian Blue', trait: 'Shy. Arrives the way weather does.', home: ['village', 'library'], pet: ['He was about to leave. He doesn\u2019t.', 'He holds perfectly still, listening to your hand.', 'He bumps his forehead on your wrist, then pretends he tripped.'] },
  professor: { name: 'Professor Biscuit', coat: 'tuxedo', breed: 'Tuxedo', trait: 'Dressed for a lecture. Asleep on the notes.', home: ['library', 'bookshop'], pet: ['He considers this well argued.', 'He turns over a page with his foot.', 'He gives you a distinction.'] },
  saffron: { name: 'Saffron', coat: 'siamese', breed: 'Siamese', trait: 'Dramatic. Every closed door is a tragedy.', home: ['village', 'flowers'], pet: ['She sings one long, sad, satisfied note.', 'She swoons.', 'She will be telling people about this.'] },
  kiba: { name: 'Kiba', coat: 'tabby', breed: 'Tabby', trait: 'Small lion. Large opinions. Excellent company.', home: ['village'], near: 1, start: 2, pet: ['Kiba leans on your hand with the whole of one lion.', 'Kiba purrs before you have quite got there.', 'A slow blink. You have been approved, again.'] },
  hugo: { name: 'Hugo', coat: 'cream', breed: 'Domestic, distinguished', trait: 'Shares a name with the night postman. Neither will discuss it.', home: ['village'], near: 1, start: 2, pet: ['Hugo rolls over, and trusts you with the consequences.', 'Hugo hums like a kettle with good news.', 'Hugo puts one paw on your shoe. You live here now.'] },
};
LW.CAT_COATS = ['tabby', 'cream', 'black', 'orange', 'white', 'calico', 'grey', 'tuxedo', 'siamese'];

/* Everyone else on four legs, or two flat ones. "home" is where they are met. */
LW.FRIENDS = {
  florencia: { kind: 'dog', name: 'Florencia', coat: 'golden', home: 'village', start: 2, trait: 'Greets everyone as if they were back from sea.', pet: ['Florencia\u2019s whole back half is wagging.', 'Florencia sits on your foot, so that you cannot leave without discussing it.', 'You have found The Spot. One leg is keeping time.'] },
  luna: { kind: 'dog', name: 'Luna', coat: 'black', home: 'village', start: 2, trait: 'Quiet, and always there a moment before you thought to look.', pet: ['Luna rests a chin on your knee and sighs like someone much older.', 'Luna looks at you the way people look at the moon.', 'Two eyes shut. The tail says the rest.'] },
  canela: { kind: 'dog', name: 'Canela', coat: 'cinnamon', home: 'village', start: 2, trait: 'Smells faintly of toast. Has a plan, and you are in it.', pet: ['Canela brings you a stick. It is the best stick. You may hold it.', 'Canela spins round once, for joy, and once more in case you missed it.', 'Warm as something just out of the oven.'] },
  crouton: { kind: 'duck', name: 'Crouton', coat: 'mallard', home: 'village', trait: 'Walks like someone with an appointment.', pet: ['One dignified quack.', 'The feathers are softer than they look. So is the duck.', 'The tail waggles, and is then denied.'] },
  puddle: { kind: 'duck', name: 'Puddle', coat: 'white', home: 'village', trait: 'Disappointed by every day on which it does not rain.', pet: ['Quack. In a good way.', 'Puddle shakes, and now you are both slightly damp.', 'Puddle pretends to be asleep, with one eye on you.'] },
  dumpling: { kind: 'panda', name: 'Dumpling', coat: 'ink', home: 'island', trait: 'Has been having lunch since the spring before last.', pet: ['It is like patting a very calm cloud.', 'Dumpling moves over, to make room. There was plenty of room.', 'A crunch, a pause, and one heavy paw on your hand.'] },
  moss: { kind: 'panda', name: 'Moss', coat: 'brown', home: 'island', trait: 'Tends to fall off things, and to be surprised each time.', pet: ['Moss rolls slowly on to one side, and keeps rolling.', 'A deep, contented huff.', 'Moss offers you the chewed end. It is meant well.'] },
  ember: { kind: 'redpanda', name: 'Ember', coat: 'rust', home: 'island', trait: 'Stands up very tall to frighten you. Comes up to your knee.', pet: ['Ember forgets to be frightening.', 'The tail wraps round your wrist, once, like a bracelet.', 'A very small chirp, instantly regretted.'] },
  persimmon: { kind: 'redpanda', name: 'Persimmon', coat: 'honey', home: 'island', trait: 'Naps in the exact middle of the path.', pet: ['Persimmon yawns at you, with great affection.', 'Both paws in the air. You may proceed.', 'Persimmon tucks in tail, nose and worries, in that order.'] },
};
LW.FRIEND_COATS = { dog: ['golden', 'black', 'cinnamon', 'white', 'grey', 'patched', 'tricolor'], duck: ['mallard', 'white', 'brown'], panda: ['ink', 'brown'], redpanda: ['rust', 'honey'] };
LW.KINDS = { dog: 'Dog', duck: 'Duck', panda: 'Panda', redpanda: 'Red panda' };
LW.ADOPT = {
  dog: 'You had barely finished asking. The answer is yes, and yes, and round your legs, and yes.', duck: 'A long look at you. A long look at the pond. Then a firm little step in your direction.',
  panda: 'The chewing stops. This has not happened before. Then a large warm weight leans slowly against your side, which is a signature.', redpanda: 'Up on two feet, arms wide, as tall as possible. Then all of it folds itself round your ankle.',
};

/* The Little Mind Museum. Checked against published research; see README for sources. */
LW.CARDS = [
  { k: 'Dreams', t: 'The Bed That Holds You Still', b: 'During your most vivid dreams, your brainstem quietly switches off most of your muscles. You can run through a forest all night and never kick the blankets. The eyes are let off, and go on looking around.' },
  { k: 'Dreams', t: 'Many Theatres a Night', b: 'Most sleepers pass through four to six cycles of sleep before morning, and dreams can happen in every one. You forget nearly all of them. Somewhere in you, a whole company performs to an empty house, and takes its bow.' },
  { k: 'Memory', t: 'Memories Are Made of Clay', b: 'Remembering is not like opening a drawer. Each time, your mind rebuilds the scene from pieces, and can press in new ones without telling you. This is why two honest people can remember one evening differently.' },
  { k: 'Memory', t: 'The Palace of Loci', b: 'Memory champions rarely have unusual brains. Most use a trick more than two thousand years old: imagine walking through a place you know well, and leave each thing you must remember in a different room.' },
  { k: 'Emotions', t: 'A Tear With No Dust In It', b: 'Many animals make tears to wash their eyes, and many cry out in distress. But as far as anyone has reliably recorded, weeping from feeling belongs to humans alone. Nobody is completely certain what it is for. It does tend to bring people closer.' },
  { k: 'Emotions', t: 'A Name for the Weather', b: 'In brain-imaging studies, people who put a word to the feeling in a picture (\u201cangry\u201d, \u201cafraid\u201d) showed a quieter alarm response in the amygdala than when they only looked. To say what it is does not make it vanish. It may turn the lights on.' },
  { k: 'Sleep', t: 'The Half-Sleeping Dolphin', b: 'A dolphin sleeps with one half of its brain at a time, so that the other half can keep it swimming up to breathe. It often keeps one eye open as well. Humans do something faintly similar on the first night in a strange bed.' },
  { k: 'Sleep', t: 'What Coffee Actually Does', b: 'All day, a molecule called adenosine gathers in your brain and makes you sleepier. Caffeine fits into the same locks without turning them, so the message cannot get through. Coffee does not give you energy. It hides the note that says you are tired.' },
  { k: 'Perception', t: 'The Hole in Everything', b: 'Each of your eyes has a blind spot, where the optic nerve leaves and there is nothing to see with. You have never noticed a gap, because your brain paints it in with whatever is nearby. Part of every view you have loved was a guess.' },
  { k: 'Perception', t: 'A Colour That Isn\u2019t There', b: 'There is no single wavelength of light for magenta. It is missing from the rainbow. When your eye receives red and blue light together with hardly any green, your brain makes up a colour to join the two ends. Every pink sunset is partly your own work.' },
  { k: 'Attention', t: 'The Gorilla You Didn\u2019t See', b: 'In a famous experiment, people counted basketball passes in a film while somebody in a gorilla suit strolled through the middle and thumped their chest. About half of the viewers never saw it. We do not see what is in front of us. We see what we are looking for.' },
  { k: 'Attention', t: 'Your Name Across the Room', b: 'Asked to follow one voice and ignore another, people miss nearly everything the second voice says. But about one listener in three still catches their own name in it. Some small part of you is always at the door, waiting to be called.' },
  { k: 'The Brain', t: 'A Small, Hungry Lantern', b: 'Your brain is roughly two per cent of your weight, and uses about a fifth of your resting energy. It holds around 86 billion nerve cells. It runs on less power than an old-fashioned light bulb, and it is reading this.' },
  { k: 'The Brain', t: 'Streets Inside the Cabbie', b: 'London taxi drivers must learn some twenty-five thousand streets by heart. Researchers who followed trainees for years found that, in those who qualified, a region important for finding the way had grown. What you walk through often enough begins to live in you.' },
  { k: 'Human behaviour', t: 'The Yawn That Travels', b: 'Yawns are catching. Seeing one, hearing one, or even reading about one can set you off. Chimpanzees and dogs catch them too. Scientists still argue about whether it has anything to do with empathy. (Did you?)' },
  { k: 'Human behaviour', t: 'The Shortest Road Is a Smell', b: 'Most senses pass through a relay station deep in the brain before they reach the rest of it. Smell has a more direct road to the regions that handle emotion and memory. It is why a stranger\u2019s scarf can hand you back a whole house, stairs and all.' },
];
})(window.LW = window.LW || {});
