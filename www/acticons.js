/* Hybridblock – Icons für Aktivitätsarten. Eigenes Set (Gemini-Entwurf, nachbearbeitet). */
'use strict';
const ACT_ICO = {
"joggen": "<circle cx='17.5' cy='4' r='2'/><path d='M7.5 11.5L13 8.5L16.5 11.5L19.5 10.5'/><path d='M13 8.5L10.5 14.5L7 19'/><path d='M10.5 14.5L15 16.5L17.5 21'/><line x1='2.5' y1='21.5' x2='21.5' y2='21.5' class='a'/>",
"trail": "<polygon points='2,19 8.5,8.5 13,15 16.5,10 22,19' class='a'/><line x1='2' y1='21.5' x2='22' y2='21.5'/>",
"laufband": "<rect x='3' y='15' width='18' height='4' rx='2' class='a'/><line x1='2' y1='21' x2='22' y2='21'/><line x1='18.5' y1='15' x2='16.5' y2='4.5'/><line x1='14.5' y1='4.5' x2='18.5' y2='4.5'/>",
"gehen": "<circle cx='13' cy='4' r='2'/><path d='M9 11L13 8.5L16.5 11.5'/><path d='M13 8.5L11.5 14.5L8.5 21'/><path d='M11.5 14.5L15 15.5L16.5 21'/><line x1='18.5' y1='11.5' x2='19.5' y2='21' class='a'/>",
"nordic": "<circle cx='12.5' cy='4' r='2'/><path d='M8.5 11.5L12.5 8.5L16 11.5'/><path d='M12.5 8.5L11 14.5L8 21'/><path d='M11 14.5L14.5 15.5L16 21'/><line x1='6' y1='10.5' x2='4.5' y2='21.5' class='a'/>",
"wandern": "<polygon points='2.5,20.5 10.5,6.5 15.5,14.5 18.5,10.5 22,20.5'/><rect x='13.5' y='6.5' width='5.5' height='7.5' rx='1.5' class='a'/><line x1='15' y1='6.5' x2='15' y2='5'/>",
"rad": "<circle cx='6' cy='16.5' r='4'/><circle cx='18' cy='16.5' r='4'/><polyline points='6,16.5 10.5,16.5 15.5,10 11,10 6,16.5'/><line x1='18' y1='16.5' x2='14.5' y2='7.5'/><line x1='12.5' y1='7.5' x2='16.5' y2='7.5' class='a'/>",
"mtb": "<circle cx='5.5' cy='17' r='4'/><circle cx='18.5' cy='17' r='4'/><polyline points='5.5,17 10.5,17 15,10.5 10.5,10.5 5.5,17'/><line x1='18.5' y1='17' x2='14.5' y2='7.5'/><polyline points='2,21.5 8,20.5 14,21.5 22,20.5' class='a'/>",
"ebike": "<circle cx='6' cy='17' r='3.8'/><circle cx='18' cy='17' r='3.8'/><polyline points='6,17 10.5,17 15,11 10.5,11 6,17'/><line x1='18' y1='17' x2='14.5' y2='8.5'/><polygon points='13,2 9.5,7.5 12.5,7.5 11,12.5 15,6.5 12,6.5' class='a'/>",
"indoorrad": "<circle cx='17.5' cy='16' r='4.5' class='a'/><line x1='3' y1='21' x2='21' y2='21'/><polyline points='6,21 9.5,13 17.5,16'/><line x1='8' y1='13' x2='11' y2='13'/><polyline points='14.5,16 13,6.5 10,6.5'/>",
"schwimmen": "<path d='M3 16.5C5.5 14.5 8.5 14.5 11 16.5C13.5 18.5 16.5 18.5 19 16.5C20 15.7 21 15.3 22 15.3' class='a'/><path d='M3 20.5C5.5 18.5 8.5 18.5 11 20.5C13.5 22.5 16.5 22.5 19 20.5C20 19.7 21 19.3 22 19.3'/><circle cx='17' cy='8.5' r='2'/><path d='M5 12.5L10.5 9.5L15 11.5'/>",
"freiwasser": "<path d='M2 13.5C4.5 11 7.5 11 10 13.5C12.5 16 15.5 16 18 13.5C19.5 12 20.8 12 22 13' class='a'/><path d='M2 17.5C4.5 15 7.5 15 10 17.5C12.5 20 15.5 20 18 17.5C19.5 16 20.8 16 22 17'/><path d='M2 21C4.5 19 7.5 19 10 21C12.5 22.5 15.5 22.5 18 21C19.5 19.8 20.8 19.8 22 20.5'/><circle cx='13' cy='7.5' r='2'/>",
"rudern": "<rect x='2' y='17.5' width='20' height='3' rx='1.5'/><circle cx='18.5' cy='14.5' r='3' class='a'/><line x1='5' y1='17.5' x2='7.5' y2='12'/><line x1='8' y1='14.5' x2='15.5' y2='14.5'/><line x1='11' y1='14.5' x2='8.5' y2='8.5'/>",
"rudernboot": "<path d='M2 15.5C7 18.5 17 18.5 22 15.5L19.5 19H4.5L2 15.5Z'/><line x1='12' y1='5' x2='12' y2='18' class='a'/><ellipse cx='12' cy='11.5' rx='3.5' ry='1.5'/><path d='M2 21.5C6 20 10 22 12 21.5C14 21 18 22 22 20.5'/>",
"kajak": "<path d='M2 14.5C7.5 17.5 16.5 17.5 22 14.5L19 18H5L2 14.5Z'/><line x1='4.5' y1='4.5' x2='19.5' y2='19.5' class='a'/><path d='M2 21.5C6.5 20 11.5 22 16 21C18.5 20.4 20.5 20.8 22 21.3'/>",
"langlauf": "<line x1='2' y1='20.5' x2='22' y2='16.5' class='a'/><circle cx='14.5' cy='4' r='1.8'/><path d='M10.5 11L14.5 8.5L17.5 11.5'/><path d='M14.5 8.5L12.5 14L9.5 19'/><line x1='6.5' y1='9' x2='4' y2='20'/>",
"ski": "<line x1='2.5' y1='17.5' x2='21.5' y2='21.5' class='a'/><path d='M19 21C20.5 21.3 21.5 20.5 21.5 19.5'/><circle cx='14' cy='4' r='1.8'/><path d='M10 10.5L14 8L17 10.5'/><path d='M14 8L11.5 14L9.5 19'/>",
"snowboard": "<path d='M2.5 17.5L19.5 21.5C20.8 21.8 22 21 21.8 19.8C21.6 18.8 20.6 18.2 19.5 18L3 14.5C1.9 14.3 1.5 15 1.7 16C1.8 16.8 2.1 17.3 2.5 17.5Z' class='a'/><circle cx='13' cy='4.5' r='1.8'/><path d='M9.5 10L13 8L16 10'/><path d='M13 8L11.5 13L9.5 16.5'/>",
"schneeschuh": "<ellipse cx='12' cy='12.5' rx='5.5' ry='8.5' transform='rotate(-25 12 12.5)' class='a'/><line x1='9.5' y1='10.5' x2='14.5' y2='14.5'/><line x1='14.5' y1='10.5' x2='9.5' y2='14.5'/>",
"inline": "<path d='M4 15.5H13.5L15.5 11H19.5V17.5H4V15.5Z'/><circle cx='7' cy='19.5' r='1.8' class='a'/><circle cx='12' cy='19.5' r='1.8'/><circle cx='17' cy='19.5' r='1.8'/>",
"eislauf": "<path d='M4 15H13.5L15.5 10.5H19.5V17H4V15Z'/><path d='M2.5 20.5H19.5C20.8 20.5 21.5 19.5 21.5 18.5' class='a'/><line x1='7.5' y1='17' x2='7.5' y2='20.5'/><line x1='16.5' y1='17' x2='16.5' y2='20.5'/>",
"airbike": "<circle cx='16' cy='14' r='5'/><path class='a' d='M16 9v10M11 14h10'/><polyline points='4,20 8,9 16,14'/><line x1='5.5' y1='9' x2='10' y2='9'/><polyline points='16,14 13,5 15.5,4'/>",
"skierg": "<line x1='18.5' y1='2' x2='18.5' y2='22'/><circle cx='18.5' cy='6.5' r='2.5' class='a'/><path d='M18.5 6.5L12 11.5L7 14.5'/><path d='M18.5 8.5L13.5 13.5L8.5 16.5'/><line x1='4.5' y1='14' x2='9.5' y2='17'/>",
"hyrox": "<polygon points='3,16.5 14.5,16.5 12.5,11.5 4.5,11.5' class='a'/><line x1='14.5' y1='16.5' x2='19.5' y2='7.5'/><line x1='17.5' y1='7.5' x2='21.5' y2='7.5'/><circle cx='5.5' cy='19.5' r='2'/><circle cx='12.5' cy='19.5' r='2'/><line x1='2' y1='21.5' x2='22' y2='21.5'/>",
"crosstrainer": "<ellipse cx='12' cy='16.5' rx='7.5' ry='3.5' class='a'/><line x1='17.5' y1='16.5' x2='15.5' y2='4.5'/><line x1='13.5' y1='4.5' x2='17.5' y2='4.5'/><line x1='7' y1='16.5' x2='11' y2='9.5'/>",
"stepper": "<rect x='3' y='17.5' width='7.5' height='3' rx='1.5' class='a'/><rect x='13.5' y='13.5' width='7.5' height='3' rx='1.5'/><line x1='18.5' y1='13.5' x2='17' y2='4.5'/><line x1='14.5' y1='4.5' x2='19.5' y2='4.5'/><line x1='2' y1='21.5' x2='22' y2='21.5'/>",
"treppen": "<polyline points='2,20.5 7,20.5 7,16 12,16 12,11.5 17,11.5 17,7 22,7' class='a'/><circle cx='9.5' cy='4' r='1.8'/><path d='M6.5 10.5L9.5 8L12.5 10.5'/><path d='M9.5 8L8.5 12.5L7 15.5'/>",
"seil": "<circle cx='12' cy='9.5' r='1.8'/><line x1='12' y1='11.5' x2='12' y2='16.5'/><polyline points='9.5,20.5 12,16.5 14.5,20.5'/><polyline points='6.5,17.5 12,13 17.5,17.5'/><path class='a' d='M6.5 17.5C3.5 3 20.5 3 17.5 17.5'/>",
"hiit": "<circle cx='12' cy='13.5' r='8.5'/><line x1='12' y1='2' x2='12' y2='5'/><line x1='9.5' y1='2' x2='14.5' y2='2'/><polygon points='12.8,9 9.2,14 11.8,14 11.2,18 14.8,13 12.2,13' class='a'/>",
"zirkel": "<path d='M12 3.5A8.5 8.5 0 1 1 3.5 12'/><polyline points='3.5,8.5 3.5,12 7,12'/><circle cx='12' cy='3.5' r='2' class='a'/><circle cx='19.3' cy='16.2' r='2'/><circle cx='4.7' cy='16.2' r='2'/>",
"kurs": "<circle cx='7.5' cy='5.5' r='2'/><circle cx='16.5' cy='5.5' r='2'/><path d='M3.5 13L7.5 10L11.5 13'/><path d='M12.5 13L16.5 10L20.5 13'/><path d='M7.5 10L5.5 20.5' class='a'/><path d='M16.5 10L18.5 20.5'/>",
"tanzen": "<circle cx='12' cy='4' r='2'/><path d='M7.5 11.5L12 8.5L16.5 11.5'/><path d='M12 8.5L11 14.5L7.5 19.5'/><path d='M11 14.5L15 15.5L17.5 21' class='a'/><path d='M6 13.5C8 15 10 15 12 13.5C14 12 16 12 18 13.5'/>",
"fussball": "<circle cx='12' cy='12' r='9.5'/><polygon points='12,8.5 15.3,10.9 14,14.8 10,14.8 8.7,10.9' class='a'/><line x1='12' y1='2.5' x2='12' y2='8.5'/><line x1='15.3' y1='10.9' x2='21' y2='9'/><line x1='14' y1='14.8' x2='17.5' y2='19.8'/><line x1='10' y1='14.8' x2='6.5' y2='19.8'/><line x1='8.7' y1='10.9' x2='3' y2='9'/>",
"basketball": "<circle cx='12' cy='12' r='9.5' class='a'/><line x1='12' y1='2.5' x2='12' y2='21.5'/><line x1='2.5' y1='12' x2='21.5' y2='12'/><path d='M5 5C9.5 8.5 9.5 15.5 5 19'/><path d='M19 5C14.5 8.5 14.5 15.5 19 19'/>",
"handball": "<circle cx='12' cy='12' r='9.5'/><path d='M5.5 4C10.5 7 10.5 17 5.5 20' class='a'/><path d='M18.5 4C13.5 7 13.5 17 18.5 20'/><line x1='2.5' y1='12' x2='21.5' y2='12'/>",
"volleyball": "<circle cx='12' cy='12' r='9.5'/><path d='M12 2.5C16.5 7.5 16.5 16.5 12 21.5' class='a'/><path d='M3.2 7.5C8.5 9 14.5 12.5 18.8 18.5'/><path d='M20.8 7.5C15.5 9 9.5 12.5 5.2 18.5'/>",
"tennis": "<ellipse cx='14' cy='10' rx='6.5' ry='7.5' transform='rotate(-35 14 10)' class='a'/><line x1='9.2' y1='14.8' x2='3' y2='21'/><line x1='11.2' y1='5.2' x2='16.8' y2='14.8'/><line x1='9.8' y1='10.5' x2='18.2' y2='9.5'/>",
"padel": "<rect x='8' y='2' width='11' height='13.5' rx='5.5' class='a'/><line x1='13.5' y1='15.5' x2='13.5' y2='21.5'/><circle cx='11.5' cy='6.5' r='0.9'/><circle cx='15.5' cy='6.5' r='0.9'/><circle cx='11.5' cy='10.5' r='0.9'/><circle cx='15.5' cy='10.5' r='0.9'/>",
"badminton": "<polygon points='12,2.5 16.5,14.5 7.5,14.5' class='a'/><ellipse cx='12' cy='15' rx='4.5' ry='1.5'/><line x1='12' y1='16.5' x2='12' y2='21.5'/><line x1='9.5' y1='21.5' x2='14.5' y2='21.5'/>",
"tischtennis": "<circle cx='13' cy='9.5' r='6.5' class='a'/><line x1='10.5' y1='15.5' x2='7.5' y2='21.5'/><line x1='8' y1='19' x2='11' y2='20.5'/>",
"squash": "<ellipse cx='15' cy='9' rx='3.8' ry='6.2' transform='rotate(45 15 9)'/><line x1='10.6' y1='13.4' x2='4' y2='20'/><circle class='a' cx='6' cy='7' r='2'/>",
"kampfsport": "<circle cx='10.5' cy='4.5' r='2'/><path d='M6.5 11.5L10.5 9L14 11'/><path d='M10.5 9L9 14.5L5.5 20.5'/><path d='M10.5 13L18.5 9.5L21 8.5' class='a'/>",
"boxen": "<path d='M6.5 14.5V9.5C6.5 6.2 9.2 4 12.5 4C16.2 4 19 6.5 19 10V13.5C19 15.2 17.5 16.5 15.5 16.5H8.5C7.2 16.5 6.5 15.6 6.5 14.5Z' class='a'/><rect x='8' y='16.5' width='8' height='4' rx='1.5'/><path d='M6.5 10.5H11.5V13.5'/>",
"klettern": "<rect x='7' y='3' width='10' height='18' rx='5' transform='rotate(20 12 12)'/><line class='a' x1='14' y1='8.5' x2='14' y2='15' transform='rotate(20 12 12)'/>",
"kraft": "<line x1='2' y1='12' x2='22' y2='12' class='a'/><rect x='5' y='7' width='2.5' height='10' rx='1'/><rect x='2.5' y='9' width='2.5' height='6' rx='0.8'/><rect x='16.5' y='7' width='2.5' height='10' rx='1'/><rect x='19' y='9' width='2.5' height='6' rx='0.8'/>",
"mobility": "<circle cx='12' cy='5' r='2'/><path d='M4 18.5L9.5 13L12 14.5L14.5 13L20 18.5' class='a'/><line x1='12' y1='7' x2='12' y2='14.5'/><line x1='7' y1='21' x2='17' y2='21'/>",
"sonst": "<circle cx='12' cy='12' r='8.5'/><circle cx='8' cy='12' r='1.2' class='a'/><circle cx='12' cy='12' r='1.2'/><circle cx='16' cy='12' r='1.2'/>"
};
function actIco(t) {
  const id = t && t.id;
  const p = ACT_ICO[id] || ACT_ICO.sonst;
  return (
    '<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    p +
    '</svg><span class="sr-only">' +
    esc((t && t.short) || '') +
    '</span>'
  );
}
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.badge.act{display:inline-flex;align-items:center;justify-content:center}.badge.act .aico{width:60%;height:60%;min-width:18px;min-height:18px}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
  document.head.appendChild(st);
})();
