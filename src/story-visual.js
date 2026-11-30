// A film-specific teaching graphic remains available when a still cannot load.
// Each family has a visual reference and a palette chosen for its story.
const visualFamilies = [
  ['reactor', /iron-man|technovore|heroes-united/, 'Reactor de arco', '#d78052', '#10242b'],
  ['gamma', /hulk/, 'Radiación gamma', '#9fd765', '#1a2b29'],
  ['storm', /thor|dark-world|ragnarok|love-thunder/, 'Los nueve reinos', '#81c7de', '#223046'],
  ['shield', /first-avenger|winter-soldier|civil-war|brave-new-world|captain-america/, 'El escudo', '#f29078', '#21364d'],
  ['orbit', /guardians/, 'Órbitas galácticas', '#f6aa64', '#332740'],
  ['quantum', /ant-man|quantumania/, 'Escala cuántica', '#ee7367', '#242e39'],
  ['portal', /strange|multiverse-madness/, 'Anillos místicos', '#ffb766', '#2a2535'],
  ['web', /spider|homecoming|far-from-home|no-way-home|brand-new-day|madame-web/, 'La red', '#f57f75', '#202b46'],
  ['claws', /wolverine|logan|black-panther|wakanda/, 'Garras', '#c5b5ef', '#252434'],
  ['star', /captain-marvel|the-marvels/, 'Energía cósmica', '#f7c77b', '#212d4b'],
  ['widow', /black-widow|avengers-confidential/, 'La viuda', '#f27a72', '#30212a'],
  ['rings', /shang-chi/, 'Los diez anillos', '#f2c578', '#292d3d'],
  ['celestial', /eternals/, 'Los Celestiales', '#e0be7b', '#153c3b'],
  ['four', /fantastic-four|silver-surfer/, 'Los Cuatro Fantásticos', '#8dcfe3', '#153c4d'],
  ['mutant', /x-men|^x2$|days-of-future-past|new-mutants|dark-phoenix/, 'El gen mutante', '#e4c775', '#2b3041'],
  ['mask', /deadpool/, 'La máscara', '#f48577', '#38262e'],
  ['symbiote', /venom/, 'El simbionte', '#b6d5d6', '#18292e'],
  ['fang', /morbius|blade/, 'Vampiros', '#dc8885', '#382332'],
  ['sonar', /daredevil|elektra/, 'Hell’s Kitchen', '#eb806f', '#34262c'],
  ['skull', /punisher/, 'La calavera', '#cec8af', '#292c30'],
  ['fire', /ghost-rider/, 'El fuego infernal', '#ffab64', '#39282a'],
  ['hunter', /kraven/, 'El cazador', '#d5ae75', '#303b31'],
  ['bog', /man-thing/, 'El pantano', '#a5bd82', '#283b34'],
  ['duck', /howard-duck/, 'Howard', '#dfb67d', '#293a3c'],
  ['bot', /big-hero-6/, 'Baymax', '#91d7d0', '#21333e'],
  ['gems', /infinity-war|endgame/, 'Las gemas del Infinito', '#dcb389', '#322b41'],
  ['bolt', /thunderbolts/, 'Thunderbolts', '#efb074', '#2f3434'],
  ['team', /avengers|age-of-ultron|frost-fight/, 'Los Avengers', '#c2cde1', '#2b3447'],
];

const drawCircle = (x, y, radius) => `<circle cx="${x}" cy="${y}" r="${radius}"/>`;
const drawPath = d => `<path d="${d}"/>`;
const repeatAround = (count, shape) => Array.from({length:count}, (_, i) =>
  `<g transform="rotate(${i * 360 / count})">${shape}</g>`).join('');
const insignia = {
  reactor: drawCircle(0,0,72) + drawCircle(0,0,59) + repeatAround(10, '<path d="M-10-46 L-7-58 H7 L10-46 Z"/>') + drawPath('M-42-24H42L0 43Z'),
  gamma: drawCircle(0,0,11) + repeatAround(3, drawPath('M-8-20 L-25-62 Q0-73 25-62 L8-20Z')),
  storm: drawPath('M19-82L-53 5H-10L-30 76L59-21H11Z'),
  shield: [74,56,38].map(r => drawCircle(0,0,r)).join('') + drawPath('M0-29L7-9L29-9L11 5L18 25L0 12L-18 25L-11 5L-29-9L-7-9Z'),
  orbit: drawCircle(0,0,25) + '<g transform="rotate(-25)"><ellipse rx="83" ry="23"/><ellipse rx="58" ry="13"/><circle cx="69" cy="13" r="6"/></g>' + drawCircle(19,-62,9),
  quantum: repeatAround(3, '<ellipse rx="78" ry="22"/>') + drawCircle(0,0,7),
  portal: drawCircle(0,0,69) + drawCircle(0,0,57) + repeatAround(3, drawPath('M0-60L52 30H-52Z')) + repeatAround(24,drawPath('M0-73L6-82')),
  web: repeatAround(8, drawPath('M0 0L0-86 M0-21Q6-13 15-15M0-42Q14-30 30-30M0-66Q24-49 47-47')),
  claws: drawPath('M-50 70Q-56 5-9-77Q-36-10-50 70ZM-17 74Q-20 6 25-72Q0-10-17 74ZM13 78Q21 18 62-56Q36 5 13 78Z'),
  star: repeatAround(8,drawPath('M0-78L8-16L0-23L-8-16Z')) + drawCircle(0,0,16),
  widow: drawCircle(0,0,71) + drawPath('M-39-47H39L10 0L39 47H-39L-10 0Z'),
  rings: repeatAround(10, drawCircle(0,-56,14)),
  celestial: drawPath('M0-76L52-45L59 20L25 62H-25L-59 20L-52-45Z') + [-27,0,27].map(x=>drawCircle(x,-17,7)+drawCircle(x,6,7)).join(''),
  four: drawCircle(0,0,71) + drawPath('M22 51V-48L-43 18H43'),
  mutant: drawCircle(0,0,71) + drawCircle(0,0,61) + drawPath('M-44-44L44 44M44-44L-44 44'),
  mask: drawCircle(0,0,70) + drawPath('M0-70V70M-53-19Q-26-40-11-9Q-22 13-44 6ZM53-19Q26-40 11-9Q22 13 44 6Z'),
  symbiote: drawPath('M-69-38Q-31-21-7-6Q-21 21-42 1Q-62-13-69-38ZM69-38Q31-21 7-6Q21 21 42 1Q62-13 69-38ZM-48 24Q-17 60 35 27Q3 72-48 24Z'),
  fang: drawPath('M-66-34Q0-9 66-34L43 44L24-8Q0 2-24-8L-43 44Z'),
  sonar: [15,34,53,72].map(r=>drawCircle(0,0,r)).join('') + drawPath('M-83 5H-37L-23-13L-3 30L15-42L30 5H84'),
  skull: drawPath('M-52-3Q-67-69-8-72Q49-81 57-28L50 12L29 24L21 67H14V37H5V73H-7V37H-15V63H-22L-28 25L-49 16ZM-37-14L-9-5L-30 1ZM36-14L9-5L30 1ZM-6 19L0 10L6 19'),
  fire: drawPath('M4 73Q-70 44-46-13Q-42 10-28 15Q-33-42 4-79Q-4-23 28-19Q35-37 31-49Q87 10 44 55Q25 70 4 73ZM4 51Q-18 36 3 5Q3 27 18 28Q26 42 4 51Z'),
  hunter: drawPath('M-65-40L-36-66L0-46L36-66L65-40L53 23L0 74L-53 23ZM-42-21L-14-7L-30-3ZM42-21L14-7L30-3ZM-15 18H15L0 31Z'),
  bog: drawPath('M-75 63Q-26 3-38-64M-36 58Q7-10 3-75M0 62Q25 7 53-52M34 61Q49 32 77 21M-81 70Q-18 57 78 71') + drawCircle(-7,0,6)+drawCircle(20,-3,6),
  duck: drawPath('M-61 22Q-69-24-40-49Q-14-69 15-40Q33-24 33-8Q54-3 72 13Q54 30 30 27Q-4 57-47 40Z') + drawCircle(14,-19,4),
  bot: '<rect x="-70" y="-52" width="140" height="104" rx="49"/>'+drawCircle(-28,-7,5)+drawCircle(28,-7,5)+drawPath('M-23-7H23'),
  gems: repeatAround(6,drawPath('M0-73L11-53L0-35L-11-53Z'))+drawCircle(0,0,20),
  bolt: drawPath('M-26-63H46L12-11H47L-36 69L-12 11H-51Z'),
  team: drawCircle(0,0,72)+repeatAround(5,drawCircle(0,-47,8))+repeatAround(5,drawPath('M0-39L0-15'))+drawCircle(0,0,14),
};

const visualEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

const visualStyle = `<style>
  .story-diagram{display:flex;position:relative;isolation:isolate;overflow:hidden;width:100%;height:100%;min-height:200px;align-items:center;justify-content:center;background:radial-gradient(ellipse at 78% 22%,var(--sv-base),#101922 95%);color:#f1f3ed;font-family:system-ui,sans-serif;container-type:inline-size;box-sizing:border-box}
  .story-diagram *{box-sizing:border-box}.story-diagram:before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,transparent 0 31px,#fff1 32px),repeating-linear-gradient(90deg,transparent 0 31px,#fff1 32px);opacity:.32}
  .story-diagram__plate{position:absolute;inset:4%;width:92%;height:92%;z-index:-1;color:var(--sv-ink);opacity:.37}
  .story-diagram__sheet{width:100%;padding:8%;display:grid;align-content:center;gap:clamp(10px,2.4cqw,22px);text-align:left}
  .story-diagram__type{font:600 clamp(9px,2.1cqw,14px)/1.3 system-ui,sans-serif;letter-spacing:.13em;text-transform:uppercase;color:var(--sv-ink);margin:0;max-width:70%}
  .story-diagram__callout{font:650 clamp(20px,5.8cqw,44px)/1.06 system-ui,sans-serif;letter-spacing:-.04em;margin:0;max-width:69%;text-wrap:balance}
  .story-diagram__cast{display:flex;flex-wrap:wrap;gap:4px 15px;max-width:74%;font:500 clamp(10px,2.7cqw,16px)/1.45 system-ui,sans-serif;color:#d0d5d9}
  .story-diagram__cast span{position:relative;padding-left:12px}.story-diagram__cast span:before{position:absolute;content:'';left:0;top:.55em;width:5px;height:5px;border-radius:100%;background:var(--sv-ink)}
  .story-diagram__beat{font:500 clamp(13px,3.4cqw,24px)/1.4 system-ui,sans-serif;max-width:82%;text-wrap:pretty;margin:0;border-left:2px solid var(--sv-ink);padding-left:.7em}
  .story-diagram__era{display:flex;gap:13px;align-items:center;color:#d1dcdb;font:500 clamp(10px,2.5cqw,16px)/1.35 system-ui,sans-serif}
  .story-diagram__era:before{content:'';height:1px;width:clamp(12px,8cqw,60px);background:var(--sv-ink)}
</style>`;

export function storyVisual(movie, chapter = 0) {
  const [motif, , motifName, ink, base] = visualFamilies.find(([, expression]) => expression.test(movie.id)) ?? visualFamilies.at(-1);
  const scene = Number(chapter);
  const characters = movie.characters ?? [];
  const header = scene === 1 ? 'Momento decisivo' : scene === 2 ? 'Cronología de la película' : 'Personajes de la historia';
  const description = scene === 1
    ? `<p class="story-diagram__beat">${visualEscape(movie.moments?.[1] || movie.tagline)}</p>`
    : scene === 2
      ? `<p class="story-diagram__callout">${visualEscape(movie.era)}</p><span class="story-diagram__era">${visualEscape(movie.saga)} · Estreno ${visualEscape(movie.year)}</span>`
      : `<p class="story-diagram__callout">${visualEscape(characters[0] || movie.title)}</p><div class="story-diagram__cast">${characters.slice(1,4).map(name=>`<span>${visualEscape(name)}</span>`).join('')}</div>`;
  return `${visualStyle}<div class="story-diagram" style="--sv-ink:${ink};--sv-base:${base}"><svg class="story-diagram__plate" viewBox="0 0 360 240" preserveAspectRatio="xMaxYMid slice" role="img" aria-label="${visualEscape(motifName)}"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" transform="translate(298 90) scale(1.04)">${insignia[motif]}</g></svg><div class="story-diagram__sheet"><p class="story-diagram__type">${header}</p>${description}</div></div>`;
}
