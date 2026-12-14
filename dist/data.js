const waters=[
['Reed Bay','The Brass Widow','#1a6278','#0b2942','#74d5c6'],
['Peach Strait','The Gilt Serpent','#644363','#232344','#fda880'],
['Glass Garden','The Pale Choir','#225985','#142042','#9fddff'],
['Lantern Rift','The False Captain','#763847','#281d38','#ff975d'],
['Starless Sea','The Lantern Maw','#374174','#100f2c','#c0acff']]
const schools=[
['Dawn','sun','#ff9365','Scorched foes take 30% more damage','Every kill explodes'],
['Frost','wave','#7beaff','Slowed foes take 35% more damage','Chilled kills send out ice splinters'],
['Storm','bolt','#ffdb73','Lightning leaps twice more','Bell calls down eight thunderbolts'],
['Grove','leaf','#91edac','Heal 6 when you summon a spirit','Double all healing'],
['Dusk','moon','#c1a0ff','Crits charge the bell','Every third volley always crits'],
['Echo','bell','#fda7ca','Bell sends a second pulse','Ring anywhere to strike the whole sea']]
// Each rank counts toward its school, even on duplicate picks.
const cards=[
['Kindling','Shots burn for 45% more damage over 3s.','burn'],
['Red horizon','+26% shot damage.','power'],
['Meteor','Every 5s, a fireball hits for 5× damage.','meteor'],
['Sun dog','+40% damage to guardians and elites.','hunter'],
['Ash tide','Bell and dashes ignite foes for 120% damage.','ash'],
['Cold ink','Shots chill for 1.6s, slowing by 30%.','ice'],
['Ice needles','Shots can pass through one more foe.','pierce'],
['Winter star','An ice shard orbits you, chilling on hit.','orbit'],
['Snow globe','Bell freezes for 1.5s and chills for 4s.','freeze'],
['White water','Enemy shots fly 12% slower.','sleet'],
['Forked sky','Every third hit arcs for 85% shot damage.','arc'],
['Quick wick','+22% firing speed.','rate'],
['Ball lightning','Lightning strikes every 3s for 3× damage.','spark'],
['Blue flash','+35% lightning damage. Add a bolt on dashes.','volt'],
['Squall','+10% speed. Charge 15% faster in motion.','speed'],
['Lily pad','Gain 24 max life and heal 24 now.','life'],
['Moss tea','Heal 3 every 18 seconds.','regen'],
['Silk ribbon','+45% pickup reach and +12% spirit XP.','pull'],
['Lotus shell','Take 10% less damage.','armor'],
['Briar','Getting hit releases a 6× burst and heals 3.','thorn'],
['Cat’s eye','+13% chance to land a critical hit.','crit'],
['Velvet fang','+90% critical damage.','fang'],
['Ghost fleet','Fire one extra seeking shot at 60% power.','multi'],
['Black mirror','Every fifth volley repeats at 85% power.','mirror'],
['Nine lives','+8% dodge. Dodge fires a critical nova.','dodge'],
['Long chime','+25% ring radius and +30% bell damage.','radius'],
['Afterglow','+0.32s invulnerability after each ring.','safe'],
['Undertow','+60% dash damage and a wider strike.','net'],
['Wind song','Bell charges 20% faster.','charge'],
['High note','Each ring grants +45% fire speed for 3s.','haste']]
const duets=[
[0,1,'Steam','Chilling a burning foe triggers a blast.'],
[0,2,'Sunstrike','All lightning also ignites.'],
[0,3,'Wildfire','Burning kills heal 1, once per 1.75s.'],
[0,4,'Eclipse','Crits ignite for double burn damage.'],
[0,5,'Firework','Bells scatter 12 sparks.'],
[1,2,'Supercell','Lightning freezes its targets.'],
[1,3,'Rime','Heals freeze nearby enemies.'],
[1,4,'Shatter','Crits deal double damage to chilled foes.'],
[1,5,'Still pond','Dashes freeze nearby foes for 1.5s.'],
[2,3,'Live wire','Healing calls down lightning.'],
[2,4,'Night sky','Critical shots arc to another foe.'],
[2,5,'Thunderclap','Each ring calls down five bolts.'],
[3,4,'Moonfruit','Every 12 critical hits restore 3 life.'],
[3,5,'Lotus song','Ringing heals 2.'],
[4,5,'Midnight','Bell strikes are always critical.']]
const boats=[
['Minnow','The little red scarf','Balanced. Ring for 15% more damage and start with 12 extra life.','#f34426','#ffefbd',()=>true,''],
['Petrel','Daughter of lightning','Start with a second dart. Move 15% faster, with 20 less life.','#ffd55c','#7ddcfd',p=>p.kills>=350,'Defeat 350 spirits'],
['Lotus','The garden tender','Heal 1 per 6 kills. Start with an orbiting ice shard. Fire 15% slower.','#7fffb8','#9df1ac',p=>p.boss>=6,'Defeat 6 guardians'],
['Moth','The dusk collector','+30% critical chance. A critical shot deals 3× damage. 25 less life.','#c396ff','#dfa8ff',p=>p.wins>=2,'Win 2 voyages'],
['Weaver','The knot keeper','Double dash damage. Even the third dash refills your bell. Shots deal 20% less.','#fb9acf','#ffd7e7',p=>p.caught>=400,'Catch 400 spirits with dashes'],
['Koi','The wandering sun','Each ring summons a fire nova. +25% shell yield, but take 20% more damage.','#ff9d40','#ff7149',p=>p.wins>=12,'Win 12 voyages'],
['Origami','The lost fold','Melodies are 40% stronger.','#87f5f0','#ffccab',p=>p.isle?.secrets>0,'A song reflected in gold'],
['Comet','The little astronomer','Start with Ghost fleet. Summons strike five bolts.','#fff690','#be9aff',p=>p.isle?.finds?.length===6,'Find six keepsakes']]
const shrine=[
['Wick','sun','+5% to all damage',20,80],
['Paper','heart','+5 starting life',18,60],
['Chime','bell','+7% bell and dash damage',16,60],
['Current','wave','+2% firing speed',30,40],
['Pearl','shell','+4% shells earned',24,40],
['Fortune','moon','+1% critical chance',44,25],
['Compass','ring','+3% spirit XP',35,30],
['Incense','leaf','Heal 2 more at each crossing',36,25],
['Foresight','eye','+1 redraw per voyage',100,5],
['Seal','spark','+1 random starting charm',200,4]]
const milestones=[
['Drifter','runs','voyages finished',[1,5,20,50,100,200,500]],
['Salt wind','kills','spirits freed',[30,200,1000,5000,20000,50000,150000]],
['Choir','rings','bells rung',[10,75,300,1000,3000,10000,25000]],
['Fisher','caught','spirits caught in dashes',[5,25,100,400,1500,6000,20000]],
['Pilgrim','boss','guardians defeated',[1,5,15,60,150,400,1000]],
['Homecoming','wins','voyages won',[1,3,10,25,60,120,200]],
['Archivist','found','distinct charms',[3,8,15,20,25,28,30]],
['Harmony','pairs','duets discovered',[1,2,4,6,9,12,15]],
['Stargazer','days','daily wins',[1,3,7,15,30,60,100]],
['Unbroken','clean','unhurt guardian victories',[1,3,10,25,60,120,250]],
['Fleet','marks','different tide seals',[1,6,15,30,60,120,180]]]
const relics=[
['Full sail','wave','Standing still doubles fire speed.'],
['Deep pocket','shell','Earn 45% more shells.'],
['Turtle','heart','Once per sea, survive a lethal hit at 35% life.'],
['Ferryman','sun','+60% damage below half life.'],
['Crosswind','spark','Every fourth volley sprays 10 darts.'],
['Paper crane','leaf','Gain 50 max life. Heal 50.'],
['Iron knot','ring','Bell and dashes deal double damage.'],
['Clear sky','moon','Critical hits deal +150% damage.'],
['Storm glass','bolt','Every tenth hit calls three bolts.'],
['Blue hour','eye','A free charm at each new sea, including this one.'],
['Gold thread','bell','Ring to pull in every spirit and gain 15% charge.'],
['Windmill','yard','Every 3rd volley fires 3 extra darts.']]
const edicts=[
['Gale','Foes move 15% faster.'],
['Squall','Foes fire 25% more often.'],
['Hunger','Healing reduced by 35%.'],
['Brass','Guardians have 35% more life.'],
['Fog','20% less pickup reach.'],
['Fever','Elite spirits appear twice as often.'],
['Drought','Bell takes 20% longer to charge.'],
['Glass','Both sides deal 25% more damage.']]
const stories=[
'We used to hang a bell from every eave. In a storm, you could hear the whole island sing.',
'Then the water rose. Now there is one bell, one cat, and a boat folded from the very last map.',
'The widow was keeping a hundred names beneath her shell. They flew home like little sparks.',
'The Admiral gave up his anchor. A peach fell into the sea, still warm from a garden long gone.',
'The choir remembered the second verse. The shape of the island began to come back to me.',
'For all his fire, the King’s last word was snow.',
'We found the island in the bell. I was wrong about the map. There are five more folds.',
'The second boat has my mother’s handwriting on it.',
'Each time we cross, another lamp comes on in the village below.',
'At dawn the cat shook the water from her scarf. For a heartbeat I could see every boat she had ever sailed.',
'Today, a letter in a bottle. Three little pawprints in blue.',
'The mountains are showing through. Soon there will be trees.',
'Someone set a bowl of milk on the steps of the shrine. I have never seen her run so fast.',
'When the last roof rose from the water, she rang the bell once more. This time a thousand bells answered.']
const storyAt=[0,1,2,3,4,5,6,7,9,12,16,21,28,36]
const blank=()=>({v:1,tied:[],wishes:[0,0,0,0,0],runs:0,kills:0,rings:0,caught:0,boss:0,wins:0,clean:0,shells:0,days:0,day:'',ship:0,tide:1,up:shrine.map(()=>0),xp:boats.map(()=>0),seals:boats.map(()=>[]),seen:[],duets:[],awards:milestones.map(()=>0),history:[],story:0,sound:true,music:true,still:matchMedia('(prefers-reduced-motion: reduce)').matches,help:true})
const maxTide=p=>Math.min(30,Math.max(0,...p.seals.flat())+1)
const price=(i,n)=>Math.ceil(shrine[i][3]*(1+n*.52+n*n*.039))
const dayKey=()=>new Date().toISOString().slice(0,10)
const rank=x=>Math.min(50,Math.floor((Math.sqrt(1+4*x/35)-1)/2))
const rankXP=n=>35*n*(n+1)
function rules(t,seed=0){let a=[],i=seed+t*3;while(a.length<(seed?2:t<3?0:t<9?1:t<19?2:3)){a.push(i%8);i+=5}return a}
function goal(p,k){return k==='marks'?p.seals.flat().length:k==='pairs'?p.duets.length:k==='found'?p.seen.length:p[k]}
function earned(p,i){const [,k,,steps]=milestones[i];return goal(p,k)>=steps[p.awards[i]]}
function reward(p,i){return 20+25*p.awards[i]**2+10*i}
// A voyage draws ten short trials. Their rewards permanently level the corresponding knot.
const knots=[
['Silk','spark','Sail through the three stars','Every 10 pickups launch a nova. +15% nova damage per rank.'],
['Fisher','fish','Catch the golden fish','Chase wealth. Gain 3% shells per rank, plus 2 shells from lanterns.'],
['Reef','ring','Dash to the pearl','Dashes heal 2 and grant 0.12s immunity per rank.'],
['Glass','bell','Parry a red shot with the bell','Parries heal 2 life per rank and clear all red shots.'],
['Sailor','wave','Stay in the moving circle for 4s','Every 8s launch a homing shot with 2× power per rank.']]
const knotLv=n=>Math.min(10,Math.floor(Math.sqrt(n)))
const slots=()=>maxTide(p)>5?2:1

// Progress counts successful moments, regardless of whether the voyage was won.
const spirits=[
  {name:'Sun Koi',icon:'fish',color:'#ffca68',key:'calls',need:0,
   partner:'Launch a fan of seven seeking darts.',
   gift:'A great koi hunts across the sea for 6s. It swallows shots and bites through crowds.'},
  {name:'Thunder Drum',icon:'bolt',color:'#82ebff',key:'calls',need:3,goal:'Summon a spirit 3 times',
   partner:'Five lightning strikes split between your foes.',
   gift:'Each dash strikes lightning. Your third starts a storm that chains between foes for 5s.'},
  {name:'Moon Twins',icon:'moon',color:'#dfb4ff',key:'swift',need:12,goal:'Complete 12 trios within 3s each',
   partner:'Repeat the landing blast twice across the whole sea.',
   gift:'Dashes fire seeking darts. Two shadow boats sail alongside you and copy your volleys for 8s.'},
  {name:'Blossom',icon:'leaf',color:'#ffa7bf',key:'reflect',need:75,goal:'Reflect 75 shots with parries',
   partner:'Restore 4 life and erase all red shots.',
   gift:'Grow a garden of orbiting petals for 7s. They block shots and burst on impact. Heal 5 on summon.'},
  {name:'Star Whale',icon:'spark',color:'#bbbcff',key:'stars',need:3,goal:'Find the three far shores',
   partner:'Call a shower of twelve stars.',gift:'An ancient whale swims across the sky for 8s, raining stars and pushing shots aside.'}
]
function spiritProgress(p,i,run=null){
  const k=spirits[i].key
  if(k==='stars')return new Set([...(p.isle?.visits||[]),...(run?.v?.visits||[])]).size
  return (p.songs?.[k]||0)+(run?.music?.[k]||0)
}
function unlocked(p,i){return Number.isInteger(i)&&spirits[i]&&spiritProgress(p,i)>=spirits[i].need}

function canPartner(profile,i){
  return unlocked(profile,i)&&!!profile.songs?.masters?.includes(i)
}
