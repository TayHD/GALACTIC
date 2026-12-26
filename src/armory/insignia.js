import {machineBadge} from './machineBadge.js';
import {chassis} from './machines.js';
// Compact, hand-drawn indexing symbols for the variant list.
// No thumbnails or reference images are loaded by the app.
import {baseColor} from './catalog.js';

export function badge(spec) {
  if(spec.machine) return machineBadge(spec,chassis[spec.machine].vehicle);
  const h=spec.helmet;
  const accent=spec.pattern==='plain'?'#adb6bf':spec.color;
  const base=baseColor(spec.base);
  const apparatus=['p2','hybrid'].includes(h);
  const pilot=['pilot','driver','gunner','spec'].includes(h);
  const winter=['marine','desert','snow'].includes(h);
  const lens=h==='katarn'?'#13cfff':h==='purge'?'#ee3021':h==='flight'?'#cc7922':'#111820';
  const arc=spec.optic==='finder';
  const para=h==='air'||h==='purge';
  const scout=['arf','scout','barc'].includes(h);
  const fin=arc||['p1','hybrid','pilot','scuba'].includes(h);
  const marking=['rank','arc','veteran','legion','shock','attack','division','air','commando','star','wolf'].includes(spec.pattern);
  const colors=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  return `<svg class="badge" viewBox="0 0 56 54" aria-hidden="true">
    ${arc?colors('M5 27V3H2V0H11V4H7V27Z','#c8cfd6'):''}
    <path fill="${base}" stroke="#77818a" stroke-width=".65" d="M9 24Q9 5 28 5T47 24H49V41L37 49H19L7 41V24Z"/>
    ${pilot?colors('M8 27Q7 5 28 5T48 27H43Q28 20 13 27L13 38H7V25Z',accent):''}
    ${fin?colors('M25 2H31V14H25Z',base):''}
    ${marking?colors('M25 5H31V24H25ZM25 40H31V49H25Z',accent):''}
    ${winter?colors('M5 37Q9 21 10 16H46L51 37L29 51Z',h==='marine'?accent:base):''}
    ${para?colors('M6 29L50 29L50 35H6ZM6 37H50V42H6Z','#909ba5'):''}
    ${colors('M11 22H45V26L37 28L33 29L30 41H26L23 29L19 28L11 26Z',lens)}
    ${para||scout||winter||h==='flight'?colors('M12 22H44L42 31H14Z',lens):''}
    ${scout||spec.optic==='visor'?colors('M5 21L18 16H38L51 21L47 25L28 21L9 25Z',accent):''}
    ${spec.optic==='binocs'||spec.optic==='scope'?colors('M6 10H50V20H6Z','#7d858f')+colors('M11 13H25V17H11ZM31 13H45V17H31Z','#121b22'):''}
    ${winter?colors('M11 35L28 28L45 35L42 49L28 53L14 49Z',base):colors('M12 46L28 36L44 46L28 39Z','#3e464d')}
    ${apparatus||pilot?'<circle fill="#22282f" cx="20" cy="46" r="4"/><circle fill="#22282f" cx="36" cy="46" r="4"/>':''}
    ${para||scout?colors('M23 49V39L28 32L33 39V49Z','#22282f'):''}
    ${colors('M28 5Q47 5 47 23H49V41L37 49H28Z','#151c2836')}
    </svg>`;
}
