// The words the game knows. CHAINS are the rounds: every path shrinks one letter at a time
// from seven letters to three, each step a real word, so every round can always be finished.
// WORDS is the dictionary a move is checked against: the chain words, every other real word
// one letter away from them (so side paths work too), and common short words a player is
// likely to try. All words are plain lowercase English, three to eight letters.

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** Every round's guaranteed way down, longest word first. */
export const CHAINS = [
  ['STARING', 'STRING', 'STING', 'SING', 'SIN'],
  ['FRIENDS', 'FRIEND', 'FIEND', 'FIND', 'FIN'],
  ['PLANETS', 'PLANTS', 'PANTS', 'PANS', 'PAN'],
  ['SPRINTS', 'SPRINT', 'PRINT', 'PINT', 'PIN'],
  ['CASTLES', 'CASTLE', 'CASTE', 'CAST', 'CAT'],
  ['CRACKED', 'RACKED', 'RACED', 'RACE', 'ACE'],
  ['BRIDGES', 'BRIDGE', 'BRIDE', 'BIDE', 'BID'],
  ['STABLES', 'STABLE', 'TABLE', 'ABLE', 'ALE'],
  ['ORANGES', 'ORANGE', 'RANGE', 'RANG', 'RAN'],
  ['HAUNTED', 'AUNTED', 'ANTED', 'ANTE', 'ANT'],
  ['STREAMS', 'STREAM', 'STEAM', 'TEAM', 'TEA'],
  ['PIRATES', 'PIRATE', 'IRATE', 'RATE', 'RAT'],
  ['ESCAPES', 'ESCAPE', 'SCAPE', 'CAPE', 'CAP'],
  ['SPRINGS', 'SPRING', 'SPRIG', 'PRIG', 'RIG'],
  ['SCARRED', 'SCARED', 'CARED', 'CARD', 'CAR'],
  ['DRAGGED', 'RAGGED', 'RAGED', 'AGED', 'AGE'],
  ['STRANDS', 'STRAND', 'STAND', 'SAND', 'AND'],
  ['CHARGER', 'CHARGE', 'CHARE', 'HARE', 'ARE'],
  ['GRANTED', 'RANTED', 'ANTED', 'ANTE', 'ATE'],
];

/**
 * The riddle for each chain's target word, keyed by that word: the round's goal is to
 * shrink to the word the riddle means. The riddle, not the word, is what the player
 * sees, so every round is a small puzzle, not just a walk down a word ladder.
 */
export const TARGET_CLUES = {
  SIN: 'a small wrongdoing',
  FIN: "a fish's steering flap",
  PAN: 'a flat cooking pot',
  PIN: 'a tiny sharp fastener',
  CAT: 'a pet that purrs',
  ACE: 'the highest card',
  BID: 'an offer at an auction',
  ALE: 'a mug of beer',
  RAN: 'moved fast on foot',
  ANT: 'a tiny picnic guest',
  TEA: 'a hot drink in a cup',
  RAT: 'a rodent',
  CAP: "a bottle's lid",
  RIG: "a ship's ropes and sails",
  CAR: 'a vehicle',
  AGE: 'how old you are',
  AND: 'it joins two things together',
  ARE: 'you ___ invited',
  ATE: 'finished your dinner',
};

const WORD_LIST = `
staring string sting sing sin taring ting tin
friends friend fiend find fin fiends fried fend fen
planets plants pants pans pan planes plane plant pant plans plat ants
sprints sprint print pint pin prints pit
castles castle caste cast cat castes casts case
cracked racked raced race ace raked rake ake aced rae
bridges bridge ridge ride rid ridges rides brides bride bide bid ide
stables stable table able ale tables stales stale tale sable sale
oranges orange range rang ran ranges rangs orang rage age rag
haunted aunted anted ante ant hunted
travels travel ravel rave ave ravels
pirate irate rate rat stream steam team tea
petals petal peal pea grapes grape rape rap
singer singe fridge switch witch with wit
dance ance olive live lie bread read red
cream ream ram wheat heat eat plate late ate
chair hair air story tory toy stage stag tag
beans bean ban stairs stair star tar
ghost host hot trout rout rot snail nail nil
crops crop cop boots boot bot iphone phone hone one
scuba cuba cub alien lien globe lobe lob
seeds seed see roots root leaves leave eave
heels heel eel train rain sparks spark park par
sand and fire ire flame lame lam stone tone ton
bowl owl coat oat shoes shoe hoe gold old
farm arm town own lion ion bear ear crow row
goat oat snow now hail ail page age hero her
neon eon iran oman man iodine odine dine din
raft aft waves wave cave whale hale
the and for are but not you all any can had her was one our out
day get has him his how man new now old see two way who did its let put say she too use
cat dog pig cow hen fox bat rat bee ant owl egg ice sun sky sea air ear eye arm leg toe
top bed box cup car bus key pen bag hat cap map bar bell book ball bat car cow cup dog
egg fan gun hat hen jam jar jet job kid leg lip log mad mat mop net nut oak pan pen pie
pig pot rag rat red rib rod rug run sad sea set sew six sky sob son tap tea ten tie tin
toy tub van war web wet win yes yet zip zoo
able acid aged ago air also area army art ask ate away baby back bad bag ball band bank
bar base bath bear beat bed been beer bell belt bend best bill bird bite blow blue boat
body bold bolt bone book boot born boss both bowl bulk burn bus busy but buy by cab cake
call calm came camp can cap car card care cart case cash cast cat cave cell cent chap
char chat chef chin chip city clap clay club coat code coin cold come cook cool cope copy
core corn cost cozy crab crew crop crow cry cup cure curl cut dad damp dare dark data date
dawn dead deal dear debt deep deer demo dent desk dial dice died diet dig dim dine dirt
dish dive dock does dog doll dome done door dose dot down drag draw drew drop drum dry duck
due dull dump dust duty each earl earn ease east easy eat echo edge edit eel egg else end
even ever evil exam exit face fact fade fail fair fall fame fan far farm fast fate fear feat
feed feel feet fell felt fern few file fill film find fine fire firm first fish fit five fix
flag flat flaw flea fled flee flex flip flow fly foam foil fold folk fond font food fool foot
ford fore fork form fort foul four fowl free frog from fuel full fun fund gain game gap gas
gate gave gear gem gene gent germ gift girl give glad glam glass glee glow glue goal goat
goes gold golf gone good gore gown grab gram gray grid grim grin grip grit grow grub gulf
gum gun gut guy gym habit hail hair half hall halo halt hand hang hard harm harp hat hate
have hawk hay head heal heap hear heat held hell helm help herb herd here hero hers hide
high hill hint hire his hit hobby hold hole holy home hone honk hood hook hope horn hose
host hour house huge hull hunt hurt hut ice icon idea idle inch into iron item jazz jeans
jerk jet job join joke joy jump june junk just keen keep kept key kick kid kill kind king
kiss kite knee knew knit knot know lab lack lady laid lake lamb lamp land lane lap large
last late laugh law lawn lay lead leaf leak lean leap left leg lend lens lent less let lid
lie life lift like limb lime line link lion lip list lit live load loan lock log lone long
look loom loop lord lose loss lost lot loud love low luck lump lunch lung lure lush made
maid mail main make male mall malt man many map march mare mark mart mask mass mast mat
math maze me meal mean meat meet melt memo men mend menu mere mess met mice mick mid mild
mile milk mill mind mine mint miss mist mix mode mold mole mom monk mood moon moor more
morn most moth move much mud mug mule mull murk muse mush must mute mutt myth nail name
nap navy near neat neck need nest net news next nice nick nine node none noon norm nose
note noun null numb nut oak oar oat oath obey oboe odd off oil old on once one only onto
open opt oral orbit orchard order organ other ought ounce our out oven over owe owl own
pace pack page pain pair pale palm pan pane pant park part pass past path patio patrol
pave paw pay peace peak pear peat peek peel peer peg pen perch perk pest pet phase phone
photo pick pie pig pile pine pink pint pipe pit pity place plain plan plant plate play plea
plot plug plum plus pocket poem poet point pole poll pond pool poor pope pork port pose post
pot pour pout pray prep prey price pride prime print prior prize probe prod proof prop prose
proud prove prowl proxy prune psalm pub puck puff pull pulp pulse pump punch pupil pure
purse push put quack quail quake qualm quart queen queer quell quest quick quiet quilt quit
quite quota quote rabbit race rack radar radio rage raid rail rain raise rally ramp ranch
range rank rant rap rare rash rat rate rave raw ray reach react read ready real realm reap
rear reason rebel recall recent recipe reckon record red redo reed reel refer reform refuse
regard region regret regular rehearse reign rein relax relay release relief rely remain
remark remedy remind remote remove rent repair repeat replace reply report rescue research
resist resort respect respond rest result resume retain retire return reveal review reward
rhyme rhythm ribbon rice rich ride ridge rifle right rigid ring rinse riot ripe rise risk
river road roam roar roast robe rock rocket rocky rod role roll roof room root rope rose
rough round route row royal rub rude rug ruin rule rumble run rural rush rust rut sad safe
saga sage said sail saint salad sale salt same sand sane sang sank sap sat save say scale
scan scar scare scene scent school science score scorn scout scrap scream screen screw
script scrub sea seal seam search season seat second secret sector secure see seed seek seem
seen seep self sell send sense sent sept series serve set settle seven several severe sew
shade shake shall shame shape share sharp shave she shed sheep sheet shelf shell shift shine
ship shirt shock shoe shoot shop shore short shot should shout show shut shy sick side sigh
sight sign silk silly silver simple since sing single sink sir sit site six size skate ski
skill skin skirt sky slam slap slash slate slave sleep slice slide slight slim slip slope
slow slug small smart smash smell smile smoke smooth snack snake snap snare snarl sneak
sneer sneeze snip snob snow so soap sob social sock soda soft soil solar sold sole solid
solo solve some son song soon sore sort soul sound soup sour south space spare spark speak
spear special speed spell spend sphere spill spin spine spirit split spoil spoke spoon sport
spot spray spread spring spur spy square squash stable stack staff stage stain stair stake
stale stand star stare start state station stay steady steak steal steam steel steep steer
stem step stern stick still sting stir stock stomach stone stood stool stop store storm story
stove straight strain strange strap straw stray streak stream street stress stretch strict
strike string strip stroke strong struggle strut stuck student studio study stuff style
subject submit such sudden suffer sugar suit suite sum summer sun super supply support
sure surf surge surprise surround survey survive suspect sustain swallow swear sweat sweep
sweet swell swift swim swing switch sword symbol symptom system table tackle tail take tale
talk tall tank tap tape target task taste tax tea teach team tear tech tell temp ten tend
tent term test text than thank that the their them then there these they thick thief thin
thing think third this those though thought thousand threat three throat through throw thumb
thus tick tide tidy tie tight tile till time tin tiny tip tire title to toast today toe
together toilet token told tomato tomorrow ton tone tongue tonight too tool tooth top topic
total touch tough tour toward towel tower town toy trace track trade trail train trait tramp
travel tray tread treat tree trend trial tribe trick tried trim trio trip troop truck true
trunk trust truth try tube tuck tuesday tune turn tutor twice twin two type ugly ultimate
unable uncertain uncle under union unit unite unity until up upon upper upset urban urge us
use used useful user usual utility vacant vacuum vague valid valley value van vary vast
vegetable vehicle vendor venture verbal verdict verse very vessel veteran via victim victory
video view village vine vintage vinyl violin virtual virus visible vision visit visual vital
vivid voice volume vote voyage wage waist wait wake walk wall want war warm warn wash waste
watch water wave way weak wealth weapon wear weather web wedding week weep weigh weird welcome
well west wet whale what wheel when where which while white who whole whose why wide wife wild
will win wind window wine wing winner winter wipe wire wisdom wise wish with within without
witness wolf woman wonder wood wool word work world worry worth would wound wrap wrist write
wrong yard year yell yellow yes yet yield you young your youth zero zone zoom
streams pirates escapes escape scape cape springs spring sprig prig rig scarred scared cared
dragged ragged raged strands strand charger charge chare granted ranted hare
`;

export const WORDS = new Set(WORD_LIST.split(/\s+/).filter(Boolean));

/** Every word one letter can be taken from `word` to leave, as { index, word } pairs. */
export function validMoves(word) {
  const moves = [];
  for (let index = 0; index < word.length; index += 1) {
    const next = word.slice(0, index) + word.slice(index + 1);
    if (WORDS.has(next.toLowerCase())) moves.push({ index, word: next });
  }
  return moves;
}
