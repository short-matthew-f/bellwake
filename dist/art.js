const koiShape="M154 283C221 277 223 211 324 244C390 265 385 361 303 400Q281 407 281 381C307 298 273 284 209 291Q170 299 154 283Z"
function koi(){
return `<defs><clipPath id="skin"><path d="${koiShape}"/></clipPath>
<pattern id="scale" width="17" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><path d="M0 1Q8 15 17 1M-9 9Q0 23 9 9Q17 23 26 9" fill="none" stroke="#ffc175" stroke-width="1.3"/></pattern></defs>
<g stroke="#922e2c" stroke-width="1.5" fill="#f54b28">
<path d="M234 257Q296 207 369 244Q334 214 299 212Q333 201 343 210C299 179 245 224 234 257"/>
<path d="M170 284C133 281 122 209 45 238C102 228 92 274 131 278C104 271 47 291 6 252C60 340 144 279 170 284Z"/>
<path d="M165 285C126 285 119 238 73 237Q106 252 118 276Q64 280 33 276Q86 315 165 285" fill="#ff8c43" stroke="none"/>
${seq(7,i=>`<path d="M165 285Q80 ${274+i*6} 40 279M166 285Q${130-i*4} 283 95 245" stroke="#ffe194" fill="none" opacity=".6" stroke-width=".8"/>`)}
<path d="M283 319C269 332 232 312 219 357Q234 344 260 355Q285 361 300 337" fill="#f8662f"/>
<path d="${koiShape}" fill="#fff2ce" stroke="#ffce7b" stroke-width="3"/>
<g clip-path="url(#skin)" stroke="none">
<path fill="#f34926" d="M152 270Q203 311 219 259L234 202L365 231L386 400L290 413Q329 391 313 365C300 325 361 333 327 316Q312 285 288 301Q273 264 249 285Q242 270 231 276Q196 302 148 288Z"/>
<path fill="#c53026" d="M250 241Q298 227 310 264T353 283Q363 288 361 310Q343 345 370 345L400 243M334 364L351 347L336 387L304 398Z"/>
<path fill="#fff1cd" d="M243 238Q252 262 275 252Q267 278 292 274Q273 290 303 300L259 306L230 263M346 231Q315 274 346 286Q386 291 352 325Q384 334 394 302L375 235"/>
<path fill="#263148" d="M259 252Q246 274 265 262Q269 251 259 252M325 300Q319 314 338 321Q356 318 339 302ZM367 290L382 296L361 309Z"/>
<path d="M156 228L393 213L386 335Q343 310 325 347L147 303Z" opacity=".68" fill="url(#scale)"/>
<path fill="#fa502d" d="M298 337Q283 348 290 361Q299 375 308 356L307 344Z"/>
</g>
<path d="M309 332Q350 305 355 273Q366 328 334 343Z" fill="#ff7839"/>
${seq(7,i=>`<path fill="none" stroke="#ffcf83" d="M${311+i*4} ${332+i}Q${349+i} 312 354 288M284 336Q${273-i*2} ${360-i*4} 230 348"/>`)}
<path fill="none" stroke="#c75431" d="M314 339Q294 320 292 321M309 345Q326 362 345 365"/>
<circle cx="301" cy="371" r="8" fill="#ffbb51"/><circle cx="301" cy="371" r="5" fill="#081d2c"/><circle cx="299" cy="369" r="2" fill="white" stroke="none"/>
<path d="M282 389Q284 398 301 397" fill="none"/>
</g>
<g fill="none" stroke="#ffb452" stroke-width="1.6"><path d="M290 397C270 416 240 388 265 381M301 395Q298 429 339 411T397 383M165 282C104 293 123 215 28 224M159 288Q66 328 14 287"/></g>`}
function cover(color,paper) {
const r=dice(72)
return `<svg class="painting" viewBox="0 0 400 800" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#081329"/><stop offset=".28" stop-color="#103653"/><stop offset=".52" stop-color="#409a9e"/><stop offset=".56" stop-color="#175273"/><stop offset=".89" stop-color="#081828"/></linearGradient>
<linearGradient id="moon" x2=".2" y2="1"><stop stop-color="#fff9ce"/><stop offset=".56" stop-color="#ffdb80"/><stop offset="1" stop-color="#fa8b48"/></linearGradient>
<linearGradient id="shade" x2="0" y2="1"><stop stop-color="#061423" stop-opacity="0"/><stop offset=".7" stop-color="#061423" stop-opacity=".95"/><stop offset="1" stop-color="#061423"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#fff2ac"/><stop offset=".3" stop-color="#ffbd43" stop-opacity=".6"/><stop offset="1" stop-color="#ff9534" stop-opacity="0"/></radialGradient>
</defs><path fill="url(#sky)" d="M0 0H400V800H0Z"/>
${seq(170,i=>`<circle cx="${r()*400}" cy="${r()*390}" r="${r()*1.1+.2}" opacity="${r()*.7+.3}" fill="#ffe3a0"/>`)}
${seq(8,i=>`<path transform="translate(${r()*390} ${r()*240})" d="M0 -6L1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z" fill="#ffdd94"/>`)}
<circle cx="191" cy="347" r="130" fill="url(#moon)"/>
${seq(3,i=>`<circle cx="191" cy="347" r="${136+i*7}" stroke="#ffdc91" stroke-width="${i?.6:1.4}" opacity="${.7-i*.22}" fill="none"/>`)}
${seq(42,i=>`<ellipse cx="${r()*198+88}" cy="${278+r()*128}" rx="${r()*17}" ry="${r()*2+.4}" fill="#fffae0" opacity=".33"/>`)}
${seq(7,i=>`<path fill="${i<3?'#5a8290':'#335576'}" opacity=".84" transform="translate(${[0,400,0,400,0,400,0][i]} ${[327,329,346,297,215,167,193][i]}) scale(${(i%2?-1:1)*(i<3?1:.59)})" d="M-20 0H156L70 -4Q58 -17 34 -15Q23 -34 -24 -29ZM74 6H172L131 4H74Z"/>`)}
${seq(4,i=>`<path fill="${['#50848c','#24607a','#163d59','#112f4a'][i]}" d="M-10 ${360+i*16} ${seq(32,j=>'L'+(j*14)+' '+(390+18*i-Math.abs(j-14)*(2+i*.9)-r()*20))}V480H-10Z"/>`)}
${koi()}
${tower(43,328,.83)}${tower(83,375,.48)}${tower(371,388,.42)}
<path d="M0 365Q80 401 124 428L203 448L400 388V486H0" fill="#0d233b"/>
${seq(50,i=>`<path transform="translate(${i<25?r()*130:400-r()*90} ${410+r()*38})" fill="#ffa250" d="M0 0h${r()*5+1}v3H0Z"/>`)}
<path fill="#246582" d="M0 444H400V800H0Z"/>
${seq(110,i=>`<ellipse cx="${r()*400}" cy="${r()*57+444}" rx="${r()*22}" ry="${r()*1.8}" fill="${i%4?'#76bfbc':'#ffce7b'}"/>`)}
${surf(483,'#143e62','#83d9ce',.77,72)}
${surf(506,'#0c2e4b','#339ca8',1.32,141)}
<g transform="translate(191 475) scale(1.46)"><g class="bob">${boat(color,paper)}</g></g>
${surf(530,'#103c5c','#8ddad1',.79,121)}
${surf(558,'#0a2946','#368ca0',1.03,441)}
${surf(600,'#071e35','#1a5068',1.37,212)}
<path fill="url(#shade)" d="M0 532H400V800H0Z"/>
${seq(20,i=>`<g transform="translate(${(i%2?400:0)+(i%2?-1:1)*r()*117} ${324+r()*270})"><g class="ember" style="animation-delay:-${r()*9}s"><circle r="14" fill="url(#glow)"/><path d="M0 -5Q5 0 0 4Q-5 1 0 -5" fill="#ffe289"/></g></g>`)}
</svg>`}
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function dice(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
function cat(scarf='#f34124'){
return `<g stroke="#0c1726" stroke-linejoin="round">
<path d="M-9 15Q-38 29 -40 5Q-41 -6 -35 -5C-30 -5 -39 15 -25 13L-8 5M-15 -16Q-29 2 -22 18Q-2 24 15 17Q21 3 10 -18" fill="#0a1625" stroke-width="3"/>
<path d="M0 -11Q-6 4 1 17L12 17L10 -12" fill="#374355"/>
<g class="scarf"><path d="M-7 -13C-34 -26 -36 -9 -58 -23Q-51 -14 -45 -14Q-55 -13 -64 -18C-50 -1 -31 -18 -15 -6M-9 -14C-30 -8 -28 4 -52 1Q-33 14 -14 -6" stroke-width="1.6" fill="${scarf}"/></g>
<path d="M-21 -31L-20 -49L-8 -40Q0 -43 10 -40L22 -49L22 -30Q29 -9 2 -10Q-27 -8 -21 -31" fill="#0b1626" stroke-width="2"/>
<path d="M-18 -39L-18 -45L-11 -39M15 -39L20 -45L20 -37" fill="#cc6c55" stroke="none"/>
<path d="M-20 -34L-20 -49L-9 -40Q2 -42 10 -40L22 -49L22 -36" fill="none" stroke="#ffce82" stroke-width="1.25"/>
<g stroke="none" fill="#ffdc78"><ellipse cx="-5" cy="-26" rx="3.5" ry="4.7"/><ellipse cx="15" cy="-26" rx="3" ry="4.6"/><path d="M2 -23h5l-2 2z"/></g>
<path d="M-13 -23l-14 -2m14 4l-12 1m43 -3l11 -3m-11 5l11 1" stroke="#f1ad61" stroke-width=".8"/>
<path d="M-18 -17Q-2 -10 17 -16L15 -8Q-2 -5 -20 -10Z" stroke-width="1.8" fill="${scarf}"/>
<path d="M-15 -15Q1 -11 16 -15" stroke="#ff9c5b" fill="none"/>
<circle cx="7" cy="-7" r="4" fill="#ffbe46"/><path d="M7 -6v3" stroke-width="1.6"/>
</g>`}
function boat(color,paper='#fff3ca'){return `<g>
<path d="M-69 2L-10 -16L69 -3L18 24L-36 25Z" fill="#b26643" stroke="#0d2230" stroke-width="3"/>
<path d="M-52 11L-10 -16L44 9" fill="#efb775"/>
${cat(color)}
<path d="M-68 2L-2 11L68 -3L24 27L-34 25Z" stroke="#0b1c2b" stroke-width="3" fill="${paper}" stroke-linejoin="round"/>
<path d="M-68 2L-2 11L23 26L-28 23Z" fill="#e6a758"/><path d="M-34 25L-2 11L20 26Z" fill="#ffd88b"/>
<path d="M-66 3L-2 11L65 -2M-2 11L22 26" fill="none" stroke="#fff9df" stroke-width="2"/>
<path d="M-56 8L-35 21L24 24L55 5L24 20L-35 18Z" fill="#b45332"/>
<path d="M31 8l5 2 -5 5 -5 -2Z" fill="#df512e"/></g>`}
function tower(x,y,w){
return `<g transform="translate(${x} ${y}) scale(${w})">
<path fill="#10243a" d="M-2 4L0 -38L3 5V90H-2"/>${seq(3,i=>`<g transform="translate(0 ${i*23}) scale(${.8+i*.22} 1)">
<path d="M-16 1h32v34h-32Z" fill="#182c40"/>
<path d="M-13 14h26v7h-26Z" fill="#ff9353"/><path d="M-7 14v9m7 -9v9m7 -9v9" stroke="#212437" stroke-width="4"/>
<path fill="#0c1d34" d="M0 -11Q-23 9 -36 2L-30 10L-17 15H17L30 10L36 2Q22 9 0 -11"/>
<path d="M-34 4Q-20 7 0 -11Q22 8 35 3" stroke="#ffbe6b" stroke-width="1.4" fill="none"/></g>`)}
</g>`}
function surf(y,base,light,size,seed){
const r=dice(seed)
return `<g transform="translate(0 ${y}) scale(1 ${size})">${seq(11,i=>{
let x=-50+i*44,h=r()*36,b=r()*20-10;
return `<g transform="translate(${x} ${b})">
<path fill="${base}" d="M-54 19 Q-13 14 4 ${-h} Q22 ${-15-h} 28 ${4-h} Q14 ${-5-h} 20 ${13-h} T68 22V95H-54"/>
${seq(5,j=>`<path fill="none" stroke="${light}" stroke-width="${j%2?1:2}" opacity="${.7-j*.1}" d="M${-46+j*2} ${24+j*5} C-10 ${20+j*6} ${6+j} ${-h+j*1.6} 15 ${3-h+j} Q${3+j} ${18+j*3} 44 ${31+j*4}"/>`)}
<path fill="${light}" d="M-39 14Q-8 ${15-h} 5 ${-h-1}Q18 ${-h-13} 28 ${4-h}Q17 ${-h-5} 18 ${10-h}Q10 ${-h} 15 ${-h-2}Q7 ${-h} 1 ${9-h}L3 ${4-h}Z"/>
</g>`})}</g>`}
const paths={
shell:'M16 28Q-5 18 6 9Q11 2 20 5Q38 10 16 28ZM16 28L6 10M16 28L12 5M16 28L20 5M16 28L26 10M11 26L10 29H22L21 26',
gear:'M13 3H19L20 7L23 8L27 7L30 12L27 15V18L30 21L27 26L23 24L20 26L19 29H13L12 26L9 24L5 26L2 21L5 18V15L2 12L5 7L9 8L12 7Z M21 16a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
bell:'M13 6a3 3 0 1 1 6 0M4 23Q8 21 8 14C8 3 24 3 24 14Q24 21 28 23ZM9 18H23M13 26Q16 32 19 26M16 10V14',
yard:'M2 19L16 23L30 19L24 27H8ZM15 20V3Q7 13 5 17ZM18 6Q25 10 27 16L18 19ZM2 30Q6 28 10 30T18 30T26 30',
shrine:'M2 4Q16 9 30 4L28 9Q16 12 4 9ZM3 15H29M9 10L7 29H10L12 10M20 10L22 29H25L23 10M16 10V15M16 17V20M14 22L16 19L18 22Z',
book:'M3 5Q10 3 16 8Q22 3 29 5V26Q22 24 16 29Q10 24 3 26ZM16 8V29M7 10L12 12M7 15L12 17M21 13L23 9L25 13L23 17ZM20 21L26 19',
map:'M3 7L11 4L21 8L29 5V25L21 28L11 24L3 27ZM11 4V24M21 8V28M14 16L16 13L18 16L16 19Z',
spark:'M16 2Q18 14 29 16Q18 18 16 30Q14 18 3 16Q14 14 16 2ZM5 4V10M2 7H8M26 22V28M23 25H29',
heart:'M16 28L5 17C-4 6 10 0 16 10C22 0 36 6 27 17Z',
pause:'M10 6H13V26H10ZM19 6H22V26H19Z',
x:'M7 7L25 25M7 25L25 7',check:'M5 17L13 24L27 8',
sun:'M16 2V6M16 26V30M2 16H6M26 16H30M6 6L9 9M23 23L26 26M6 26L9 23M23 9L26 6M23 16a7 7 0 1 1 -14 0a7 7 0 1 1 14 0',
wave:'M3 16Q7 12 11 16T19 16T27 16M3 23Q7 19 11 23T19 23T27 23M3 10Q7 6 11 10T19 10T27 10',
bolt:'M19 2L5 19H14L12 30L27 12H17Z',
leaf:'M5 24Q3 5 28 4Q28 30 8 26M3 30L22 11M12 21V13M12 21H20',
moon:'M26 22A13 13 0 1 1 11 4Q6 26 26 22ZM22 3Q23 9 29 10Q23 11 22 17Q21 11 15 10Q21 9 22 3Z',
eye:'M2 16Q16 -3 30 16Q16 35 2 16ZM21 16a5 5 0 1 1 -10 0a5 5 0 1 1 10 0',
ring:'M28 16A12 12 0 1 1 16 4M18 16L24 9M20 8L24 3L25 8L30 9L25 13Z M12 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
lock:'M6 13H26V28H6ZM10 13V9a6 6 0 0 1 12 0V13M16 19V22',
crown:'M5 22L2 8L10 15L16 4L22 15L30 8L27 22ZM6 26H26M16 15V18',
flag:'M6 29V4Q12 1 18 5T29 5L26 12L29 18Q24 21 18 18T6 17',
fish:'M3 16Q11 1 24 14L30 9V23L24 18Q11 31 3 16ZM10 14V16M15 8Q20 16 15 24'
}
function icon(k,s=24){return `<svg width="${s}" height="${s}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
