/* Hybridblock – einheitliches Icon-Set (UI, Kategorien). 24er Raster, Strich 1.75, Akzent class='a'. */
'use strict';
const UI_ICO = {
"home": "<path d='M4 10.5L10.7 4.4a2 2 0 0 1 2.6 0L20 10.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'/><line x1='9.5' y1='16.5' x2='14.5' y2='16.5' class='a'/>",
"training": "<line x1='8' y1='12' x2='16' y2='12' class='a'/><rect x='5' y='6' width='3' height='12' rx='1.5'/><rect x='16' y='6' width='3' height='12' rx='1.5'/><path d='M5 9H3.5A1.5 1.5 0 0 0 2 10.5v3A1.5 1.5 0 0 0 3.5 15H5'/><path d='M19 9h1.5A1.5 1.5 0 0 1 22 10.5v3a1.5 1.5 0 0 1-1.5 1.5H19'/>",
"food": "<g transform='translate(24 0) scale(-1 1)'><path d='M12 7.5c-1.6-1.2-3.4-1.4-4.9-.8C4.6 7.6 3.5 10.4 4 13.4c.6 3.6 2.9 6.8 5.2 7.4.9.2 1.8 0 2.8-.5 1 .5 1.9.7 2.8.5 1.6-.4 3.2-2.1 4.3-4.3a2.6 2.6 0 0 1-1.1-4.6 2.6 2.6 0 0 1 .9-3.4c-1.5-1.4-3.8-1.8-6.9-1z'/><path d='M12 7.5c0-1.8-.4-3.2-1.3-4.2' class='a'/></g>",
"progress": "<circle cx='4' cy='17' r='1.5'/><circle cx='9.5' cy='12' r='1.5'/><circle cx='14' cy='14.5' r='1.5'/><circle cx='20' cy='6.5' r='1.75' class='a'/><line x1='5.1' y1='16' x2='8.4' y2='13'/><line x1='10.8' y1='12.7' x2='12.7' y2='13.8'/><line x1='14.9' y1='13.3' x2='18.9' y2='7.9'/>",
"learn": "<path d='M12 6.5C10.2 5 7.5 4.5 4.5 4.8A2 2 0 0 0 2.5 6.8v10.4a2 2 0 0 0 2.2 2c2.8-.3 5.5.2 7.3 1.5'/><path d='M12 6.5c1.8-1.5 4.5-2 7.5-1.7a2 2 0 0 1 2 2v10.4a2 2 0 0 1-2.2 2c-2.8-.3-5.5.2-7.3 1.5'/><line x1='12' y1='6.5' x2='12' y2='20.7'/>",
"plus": "<line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/>",
"team": "<circle cx='8.5' cy='8' r='3'/><path d='M3 19.5v-1.2A4.3 4.3 0 0 1 7.3 14h2.4a4.3 4.3 0 0 1 4.3 4.3v1.2'/><circle cx='16.5' cy='8.5' r='2.5'/><path d='M16.5 14.5h1a3.5 3.5 0 0 1 3.5 3.5v1.5'/>",
"calendar": "<rect x='3' y='5' width='18' height='16' rx='2'/><line x1='8' y1='3' x2='8' y2='7'/><line x1='16' y1='3' x2='16' y2='7'/><line x1='3' y1='10' x2='21' y2='10'/><line x1='7.5' y1='15.5' x2='13.5' y2='15.5' class='a'/>",
"chat": "<path d='M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-4.2 3.2A.5.5 0 0 1 3 19.8V6a2 2 0 0 1 2-2z'/><line x1='7.5' y1='9' x2='16.5' y2='9'/><line x1='7.5' y1='12.5' x2='13' y2='12.5'/>",
"template": "<rect x='4.5' y='3' width='15' height='18' rx='2'/><line x1='8.5' y1='8' x2='15.5' y2='8'/><line x1='8.5' y1='12' x2='15.5' y2='12'/><line x1='8.5' y1='16' x2='12.5' y2='16'/>",
"review": "<rect x='8.5' y='2.5' width='7' height='3.5' rx='1.5'/><path d='M8.5 4.5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-2.5'/><polyline points='8.5,13.5 11,16 16,10.5' class='a'/>",
"back": "<polyline points='15,5.5 8.5,12 15,18.5'/>",
"forward": "<polyline points='9,5.5 15.5,12 9,18.5'/>",
"down": "<polyline points='5.5,9 12,15.5 18.5,9'/>",
"up": "<polyline points='5.5,15 12,8.5 18.5,15'/>",
"arrowRight": "<line x1='4.5' y1='12' x2='19.5' y2='12'/><polyline points='13.5,6 19.5,12 13.5,18'/>",
"close": "<line x1='6' y1='6' x2='18' y2='18'/><line x1='18' y1='6' x2='6' y2='18'/>",
"check": "<polyline points='4.5,12.5 9.5,17.5 19.5,7'/>",
"checkCircle": "<circle cx='12' cy='12' r='9'/><polyline points='8.2,12.3 10.8,15 16,9.5' class='a'/>",
"more": "<circle cx='5.5' cy='12' r='1'/><circle cx='12' cy='12' r='1'/><circle cx='18.5' cy='12' r='1'/>",
"minus": "<line x1='5' y1='12' x2='19' y2='12'/>",
"edit": "<path d='M16.2 4.2a2.3 2.3 0 0 1 3.3 3.3L8.8 18.2 4.2 19.5l1.3-4.6z'/><line x1='13.8' y1='6.6' x2='17.1' y2='9.9'/>",
"trash": "<line x1='4' y1='6.5' x2='20' y2='6.5'/><path d='M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5'/><path d='M6 6.5l1 12.6a2 2 0 0 0 2 1.9h6a2 2 0 0 0 2-1.9l1-12.6'/><line x1='10' y1='10.5' x2='10.3' y2='16.5'/><line x1='14' y1='10.5' x2='13.7' y2='16.5'/>",
"search": "<circle cx='10.8' cy='10.8' r='7'/><line x1='15.8' y1='15.8' x2='20.5' y2='20.5'/>",
"scan": "<path d='M3 7.5V5a2 2 0 0 1 2-2h2.5'/><path d='M16.5 3H19a2 2 0 0 1 2 2v2.5'/><path d='M21 16.5V19a2 2 0 0 1-2 2h-2.5'/><path d='M7.5 21H5a2 2 0 0 1-2-2v-2.5'/><line x1='7' y1='8' x2='7' y2='16'/><line x1='10.5' y1='8' x2='10.5' y2='16'/><line x1='13.5' y1='8' x2='13.5' y2='16'/><line x1='17' y1='8' x2='17' y2='16'/><line x1='5' y1='12' x2='19' y2='12' class='a'/>",
"camera": "<path d='M5 7h2.5l1.3-2.1A2 2 0 0 1 10.5 4h3a2 2 0 0 1 1.7.9L16.5 7H19a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z'/><circle cx='12' cy='13.2' r='3.5'/>",
"photo": "<rect x='3' y='4' width='18' height='16' rx='2'/><circle cx='8.5' cy='9' r='1.5'/><path d='M3.5 17.5l4.8-4.5a1.5 1.5 0 0 1 2.1.1l2.2 2.2 2.4-2.6a1.5 1.5 0 0 1 2.2 0l3.3 3.8'/>",
"settings": "<line x1='3.5' y1='5.5' x2='6.75' y2='5.5'/><circle cx='8.5' cy='5.5' r='1.75'/><line x1='10.25' y1='5.5' x2='20.5' y2='5.5'/><line x1='3.5' y1='12' x2='13.75' y2='12'/><circle cx='15.5' cy='12' r='1.75'/><line x1='17.25' y1='12' x2='20.5' y2='12'/><line x1='3.5' y1='18.5' x2='7.75' y2='18.5'/><circle cx='9.5' cy='18.5' r='1.75'/><line x1='11.25' y1='18.5' x2='20.5' y2='18.5'/>",
"gear": "<path d='M10.2 3h3.6l.5 2.4a6.6 6.6 0 0 1 2.4 1.4l2.3-.8 1.8 3.1-1.9 1.6a6.6 6.6 0 0 1 0 2.6l1.9 1.6-1.8 3.1-2.3-.8a6.6 6.6 0 0 1-2.4 1.4l-.5 2.4h-3.6l-.5-2.4a6.6 6.6 0 0 1-2.4-1.4l-2.3.8-1.8-3.1 1.9-1.6a6.6 6.6 0 0 1 0-2.6L3.2 9.1 5 6l2.3.8a6.6 6.6 0 0 1 2.4-1.4z'/><circle cx='12' cy='12' r='3'/>",
"sync": "<path d='M4.4 9.5A8 8 0 0 1 19.6 9.5'/><polyline points='16.5,9.5 19.6,9.5 19.6,6.4'/><path d='M19.6 14.5A8 8 0 0 1 4.4 14.5'/><polyline points='7.5,14.5 4.4,14.5 4.4,17.6'/>",
"share": "<path d='M8 8.5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.5a2 2 0 0 0-2-2h-2'/><line x1='12' y1='14' x2='12' y2='3.5'/><polyline points='8.5,7 12,3.5 15.5,7'/>",
"download": "<path d='M4 15.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5'/><line x1='12' y1='4' x2='12' y2='15'/><polyline points='8,11 12,15 16,11'/>",
"upload": "<path d='M4 15.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5'/><line x1='12' y1='15' x2='12' y2='4'/><polyline points='8,8 12,4 16,8'/>",
"copy": "<rect x='8.5' y='8.5' width='12' height='12.5' rx='2'/><path d='M15.5 8.5V5a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h3'/>",
"filter": "<path d='M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v.7a2 2 0 0 1-.6 1.4L14 13v5.2a1 1 0 0 1-.5.9l-2 1.1a1 1 0 0 1-1.5-.9V13L4.6 7.6A2 2 0 0 1 4 6.2z'/>",
"sort": "<line x1='8' y1='19' x2='8' y2='5'/><polyline points='4.5,8.5 8,5 11.5,8.5'/><line x1='16' y1='5' x2='16' y2='19'/><polyline points='12.5,15.5 16,19 19.5,15.5'/>",
"info": "<circle cx='12' cy='12' r='9'/><line x1='12' y1='11' x2='12' y2='16.5'/><line x1='12' y1='7.8' x2='12.01' y2='7.8'/>",
"warning": "<path d='M10.3 4.8L3.1 17.5A2 2 0 0 0 4.8 20.5h14.4a2 2 0 0 0 1.7-3L13.7 4.8a2 2 0 0 0-3.4 0z'/><path d='M12 9.5v4.5M12 17h.01' class='a'/>",
"lock": "<rect x='4.5' y='10.5' width='15' height='10.5' rx='2'/><path d='M8 10.5V7.5a4 4 0 0 1 8 0v3'/><line x1='12' y1='14.5' x2='12' y2='17'/>",
"eye": "<path d='M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z'/><circle cx='12' cy='12' r='3'/>",
"bell": "<path d='M6 9.5a6 6 0 0 1 12 0c0 4.2 1.2 6.2 2 7.5H4c.8-1.3 2-3.3 2-7.5z'/><path d='M9.8 19.5a2.4 2.4 0 0 0 4.4 0' class='a'/>",
"star": "<path d='M12 3.4l2.5 5.6 6.1.6-4.6 4.1 1.3 6-5.3-3.1-5.3 3.1 1.3-6-4.6-4.1 6.1-.6z'/>",
"heart": "<path d='M12 20.2C12 20.2 3.5 14.8 3.5 8.8A4.6 4.6 0 0 1 8.1 4.2c1.7 0 3.1.9 3.9 2.2.8-1.3 2.2-2.2 3.9-2.2a4.6 4.6 0 0 1 4.6 4.6c0 6-8.5 11.4-8.5 11.4z'/>",
"play": "<path d='M7 5.6a1.5 1.5 0 0 1 2.3-1.3l10.2 6.4a1.5 1.5 0 0 1 0 2.6L9.3 19.7A1.5 1.5 0 0 1 7 18.4z'/>",
"pause": "<rect x='5.5' y='4.5' width='4.5' height='15' rx='1.5'/><rect x='14' y='4.5' width='4.5' height='15' rx='1.5'/>",
"stop": "<rect x='5' y='5' width='14' height='14' rx='2'/>",
"skip": "<path d='M4.5 6.2a1.3 1.3 0 0 1 2-1.1l8.5 5.8a1.3 1.3 0 0 1 0 2.2l-8.5 5.8a1.3 1.3 0 0 1-2-1.1z'/><line x1='19' y1='5' x2='19' y2='19'/>",
"timer": "<circle cx='12' cy='13.5' r='7.5'/><line x1='9.5' y1='3' x2='14.5' y2='3'/><line x1='12' y1='3' x2='12' y2='6'/><line x1='17.8' y1='7.7' x2='19.5' y2='6'/><line x1='12' y1='13.5' x2='15.5' y2='10' class='a'/>",
"clock": "<circle cx='12' cy='12' r='9'/><polyline points='12,7 12,12 15.8,14'/>",
"flame": "<path d='M12.2 3C16.2 6.5 19 9.8 19 13.8a7 7 0 0 1-14 0c0-2.8 1.5-5.3 3.4-7.1 0 1.6.7 2.8 1.8 3.3C10.2 7.2 11 4.8 12.2 3z'/><path d='M12 11.8c1.4 1.3 2.2 2.4 2.2 3.7a2.2 2.2 0 0 1-4.4 0c0-1.3.8-2.4 2.2-3.7z' class='a'/>",
"drop": "<path d='M12 3.2C12 3.2 5.5 10.5 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.5 12 3.2 12 3.2z'/><path d='M8.8 14.8a3.2 3.2 0 0 0 3.2 3.2' class='a'/>",
"scale": "<rect x='3.5' y='3.5' width='17' height='17' rx='2'/><path d='M7.5 11.5a4.5 4.5 0 0 1 9 0z'/><line x1='12' y1='11.5' x2='14.2' y2='8.8' class='a'/><line x1='7.5' y1='16.5' x2='10' y2='16.5'/><line x1='14' y1='16.5' x2='16.5' y2='16.5'/>",
"bulb": "<path d='M9 15.5c-.6-1.4-2.5-2.6-2.5-5.5a5.5 5.5 0 0 1 11 0c0 2.9-1.9 4.1-2.5 5.5z'/><line x1='9.5' y1='18.5' x2='14.5' y2='18.5'/><line x1='10.5' y1='21' x2='13.5' y2='21'/><polyline points='10,10.5 12,12.5 14,10.5' class='a'/>",
"flask": "<line x1='9' y1='3.5' x2='15' y2='3.5'/><path d='M10 3.5v5.3L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8.8V3.5'/><line x1='6.5' y1='15.5' x2='17.5' y2='15.5' class='a'/>",
"mic": "<rect x='8.5' y='3' width='7' height='11' rx='3.5'/><path d='M5.5 11.5a6.5 6.5 0 0 0 13 0'/><line x1='12' y1='18' x2='12' y2='21'/><line x1='8.5' y1='21' x2='15.5' y2='21'/>",
"send": "<path d='M20.5 3.5L3.5 10l7 3.5 3.5 7z'/><line x1='20.5' y1='3.5' x2='10.5' y2='13.5'/>",
"link": "<path d='M10.5 13.5a4 4 0 0 0 5.6 0l3.2-3.2a4 4 0 0 0-5.6-5.6l-1.6 1.6'/><path d='M13.5 10.5a4 4 0 0 0-5.6 0l-3.2 3.2a4 4 0 0 0 5.6 5.6l1.6-1.6'/>",
"qr": "<rect x='3.5' y='3.5' width='6.5' height='6.5' rx='1.5'/><rect x='14' y='3.5' width='6.5' height='6.5' rx='1.5'/><rect x='3.5' y='14' width='6.5' height='6.5' rx='1.5'/><path d='M14 14h2.5v2.5M14 20.5h2M20.5 14v2M18 18h2.5v2.5'/>",
"torch": "<path d='M7 7.5h10v2l-1.5 2.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5V12L7 9.5z'/><line x1='12' y1='14.5' x2='12' y2='17'/><path d='M12 2.5v2.5M6.8 3.5l1.5 1.5M17.2 3.5l-1.5 1.5' class='a'/>",
"gps": "<path d='M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z'/><circle cx='12' cy='10' r='2.5' class='a'/>",
"map": "<path d='M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5z'/><line x1='9' y1='4' x2='9' y2='17.5'/><line x1='15' y1='6.5' x2='15' y2='20'/>",
"route": "<circle cx='6' cy='18' r='2.25'/><circle cx='18' cy='6' r='2.25' class='a'/><path d='M8.25 18H14a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5.75'/>",
"user": "<circle cx='12' cy='8' r='3.75'/><path d='M4.5 20v-1.2A4.8 4.8 0 0 1 9.3 14h5.4a4.8 4.8 0 0 1 4.8 4.8V20'/>",
"trophy": "<path d='M7 4h10v5.5a5 5 0 0 1-10 0z'/><path d='M7 5.5H4.5A1.5 1.5 0 0 0 3 7v.5A3.5 3.5 0 0 0 6.5 11h.7'/><path d='M17 5.5h2.5A1.5 1.5 0 0 1 21 7v.5a3.5 3.5 0 0 1-3.5 3.5h-.7'/><line x1='12' y1='14.5' x2='12' y2='20'/><line x1='8' y1='20' x2='16' y2='20'/>",
"medal": "<path d='M8.5 10.8L6.5 3.5h11l-2 7.3'/><line x1='12' y1='3.5' x2='12' y2='9.5'/><circle cx='12' cy='15' r='5.5'/><circle cx='12' cy='15' r='2' class='a'/>",
"target": "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5.25'/><circle cx='12' cy='12' r='1.75' class='a'/>",
"heartbeat": "<path d='M12 20.2C12 20.2 3.5 14.8 3.5 8.8A4.6 4.6 0 0 1 8.1 4.2c1.7 0 3.1.9 3.9 2.2.8-1.3 2.2-2.2 3.9-2.2a4.6 4.6 0 0 1 4.6 4.6c0 6-8.5 11.4-8.5 11.4z'/><polyline points='6.5,11.5 9.2,11.5 10.7,8.8 13.3,14.2 14.8,11.5 17.5,11.5' class='a'/>",
"sleep": "<path d='M19.8 14.4A8.2 8.2 0 0 1 9.6 4.2a8.2 8.2 0 1 0 10.2 10.2z'/>",
"battery": "<rect x='2.5' y='6.5' width='16.5' height='11' rx='2'/><line x1='21.5' y1='10' x2='21.5' y2='14'/><rect x='5.5' y='9.5' width='7' height='5' rx='1' class='a'/>",
"steps": "<path d='M4.8 11.8c0-2 1.2-3.3 2.5-3.3s2.5 1.3 2.5 3.3c0 1.8-.8 3-2.5 3s-2.5-1.2-2.5-3z'/><circle cx='7.3' cy='18.8' r='1.7'/><path d='M14.2 6.8c0-2 1.2-3.3 2.5-3.3s2.5 1.3 2.5 3.3c0 1.8-.8 3-2.5 3s-2.5-1.2-2.5-3z'/><circle cx='16.7' cy='13.8' r='1.7'/>",
"hourglass": "<line x1='5.5' y1='3.5' x2='18.5' y2='3.5'/><line x1='5.5' y1='20.5' x2='18.5' y2='20.5'/><path d='M7 3.5v3.2a5 5 0 0 0 2.5 4.3l1.5.9-1.5.9A5 5 0 0 0 7 17.1v3.4'/><path d='M17 3.5v3.2a5 5 0 0 1-2.5 4.3l-1.5.9 1.5.9a5 5 0 0 1 2.5 4.3v3.4'/><line x1='9.2' y1='18' x2='14.8' y2='18' class='a'/>",
"cart": "<path d='M3 4.5h2.2a1.5 1.5 0 0 1 1.5 1.2L8.4 15a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 1.9-1.5l1.3-5.6a1.2 1.2 0 0 0-1.2-1.5H7.2'/><circle cx='10' cy='20' r='1.2'/><circle cx='17.5' cy='20' r='1.2'/>",
"chef": "<path d='M6.5 13.5a3.9 3.9 0 0 1 1.8-7.5 4.2 4.2 0 0 1 7.4 0 3.9 3.9 0 0 1 1.8 7.5'/><path d='M6.5 13.5v4.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-4.5'/><line x1='6.5' y1='16.5' x2='17.5' y2='16.5'/>",
"cup": "<path d='M6 7.5h12l-1.2 11.7a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z'/><line x1='4.5' y1='7.5' x2='19.5' y2='7.5'/><polyline points='13,7.5 14.2,3.5 17,3.5'/><line x1='7' y1='13.5' x2='17' y2='13.5'/>",
"barcode": "<line x1='3.5' y1='5' x2='3.5' y2='19'/><line x1='6.5' y1='5' x2='6.5' y2='16'/><line x1='10' y1='5' x2='10' y2='16'/><line x1='13.5' y1='5' x2='13.5' y2='19'/><line x1='17' y1='5' x2='17' y2='16'/><line x1='20.5' y1='5' x2='20.5' y2='19'/>",
"body": "<circle cx='12' cy='5' r='2.2'/><path d='M5.5 13.2l2.8-3.1a2 2 0 0 1 1.5-.6h4.4a2 2 0 0 1 1.5.6l2.8 3.1'/><path d='M9.5 9.5l.3 5.2-.8 6.3M14.5 9.5l-.3 5.2.8 6.3'/><line x1='9.8' y1='14.5' x2='14.2' y2='14.5' class='a'/>",
"ruler": "<path d='M15.1 4.6a1.5 1.5 0 0 1 2.1 0l2.2 2.2a1.5 1.5 0 0 1 0 2.1L8.9 19.4a1.5 1.5 0 0 1-2.1 0l-2.2-2.2a1.5 1.5 0 0 1 0-2.1z'/><line x1='7.2' y1='12.6' x2='9' y2='14.4'/><line x1='9.8' y1='9.9' x2='11.9' y2='12'/><line x1='12.5' y1='7.2' x2='14.3' y2='9'/>",
"sick": "<path d='M14.5 13.1V5.5a2.5 2.5 0 0 0-5 0v7.6a4.2 4.2 0 1 0 5 0z'/><path d='M12 8v7m0 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z' class='a'/>",
"weight": "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='2.75' class='a'/><path d='M8.5 7.2a6 6 0 0 1 7 0'/><path d='M15.5 16.8a6 6 0 0 1-7 0'/>",
"swap": "<line x1='5' y1='8' x2='19' y2='8'/><polyline points='15.5,4.5 19,8 15.5,11.5'/><line x1='19' y1='16' x2='5' y2='16'/><polyline points='8.5,12.5 5,16 8.5,19.5'/>",
"history": "<path d='M4.3 8.4A8.5 8.5 0 1 1 4.6 16.2'/><polyline points='4.3,4.6 4.3,8.4 8.1,8.4'/><polyline points='12,7.5 12,12 15.2,13.8'/>",
"logout": "<path d='M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4'/><line x1='9.5' y1='12' x2='20' y2='12'/><polyline points='16,8 20,12 16,16'/>"
};
const CAT_ICO = {
"BLK": "<rect x='3' y='13' width='8' height='7' rx='1.5'/><rect x='13' y='13' width='8' height='7' rx='1.5'/><rect x='8' y='4' width='8' height='7' rx='1.5'/>",
"LOD": "<path d='M3.5 16a9 9 0 1 1 17 0'/><line x1='12' y1='15' x2='16.5' y2='9.5'/><circle cx='12' cy='15' r='1.75'/>",
"NRG": "<polyline points='13 2.5 5 13.5 12 13.5 11 21.5 19 10.5 12 10.5 13 2.5'/>",
"HYB": "<line x1='2' y1='9' x2='2' y2='15'/><rect x='4.5' y='6.5' width='2.5' height='11' rx='1'/><polyline points='7,12 8.8,12 10.4,5.5 13.6,18.5 15.2,12 17,12'/><rect x='17' y='6.5' width='2.5' height='11' rx='1'/><line x1='22' y1='9' x2='22' y2='15'/>",
"FRA": "<circle cx='12' cy='9' r='5.5'/><line x1='12' y1='14.5' x2='12' y2='21.5'/><line x1='8.5' y1='18.5' x2='15.5' y2='18.5'/>",
"BES": "<path d='M8.5 2.5L13 9.5C14.3 11.2 14.3 13 13.3 14.8L9.5 21.5'/><path d='M2.8 5.5L7.8 11.2C8.6 12.1 8.6 13.3 7.9 14.3C6.8 16 6 18.2 5.5 21'/><line x1='16.5' y1='8.5' x2='20' y2='6.5'/><line x1='17.2' y1='12' x2='21.2' y2='12'/><line x1='16.5' y1='15.5' x2='20' y2='17.5'/>",
"CAR": "<path d='M19.5 13.5C21 12 21.5 10 21.5 8.5a5 5 0 0 0-9.5-2.1A5 5 0 0 0 2.5 8.5c0 4.5 9.5 11.5 9.5 11.5s2.5-1.8 4.8-4'/><polyline points='6.5 11.5 9.5 11.5 11 8.5 13 14.5 14.5 11.5 17.5 11.5'/>",
"EIN": "<polyline points='3 19 8 19 8 14 14 14 14 9 20 9 20 4'/>",
"WAR": "<circle cx='12' cy='4.5' r='2'/><path d='M6 4.5l6 4 6-4'/><line x1='12' y1='8.5' x2='12' y2='14.5'/><polyline points='8 21 12 14.5 16 21'/>",
"PLY": "<path d='M4 18c2-9 11-11 16-4'/><polyline points='16 14 20 14 20 10'/>",
"HYP": "<path d='M8.8 7.8C8.8 10 9.1 12 9.6 13.8C10.8 10.4 12.8 9.2 14.8 9.5C16.4 9.7 17.4 10.6 18 11.8C19.6 12.2 20.8 13.8 20.8 16C20.8 18.5 19.4 20 17.2 20H7.5C4.6 20 3.2 18.2 3.5 15.5C3.9 11.8 4.8 8.2 5.8 4.8C6.2 3.5 7.2 3 8.8 3C10.4 3 11.5 4 11.5 5.4C11.5 6.8 10.4 7.8 8.8 7.8Z'/><path d='M9.6 13.8C9.2 15.1 8.4 16 7.2 16.5'/><path d='M18 11.8C17 12.6 16.5 13.8 16.5 15'/>",
"KRA": "<line x1='2' y1='12' x2='22' y2='12'/><rect x='4' y='6' width='2.5' height='12' rx='1'/><rect x='7.5' y='7.5' width='2' height='9' rx='1'/><rect x='14.5' y='7.5' width='2' height='9' rx='1'/><rect x='17.5' y='6' width='2.5' height='12' rx='1'/>",
"PER": "<polyline points='3 20 8 20 8 15 14 15 14 10 20 10'/><line x1='5' y1='13' x2='14' y2='4'/><polyline points='10 4 14 4 14 8'/>",
"FAT": "<path d='M12 2.5c3.5 3.5 6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0c0-2.5 1.3-4.8 3-6.5.2 2 1.5 3 2.5 3-.5-2.5.5-5.5 1-8z'/>",
"REC": "<line x1='12' y1='4' x2='12' y2='20'/><line x1='8' y1='20' x2='16' y2='20'/><line x1='4' y1='7.5' x2='20' y2='7.5'/><polyline points='3 13.5 5.5 7.5 8 13.5'/><path d='M3 13.5a2.5 2.5 0 0 0 5 0'/><polyline points='16 13.5 18.5 7.5 21 13.5'/><path d='M16 13.5a2.5 2.5 0 0 0 5 0'/>",
"ERN": "<g transform='translate(24 0) scale(-1 1)'><path d='M12 7.5c-1.6-1.2-3.4-1.4-4.9-.8C4.6 7.6 3.5 10.4 4 13.4c.6 3.6 2.9 6.8 5.2 7.4.9.2 1.8 0 2.8-.5 1 .5 1.9.7 2.8.5 1.6-.4 3.2-2.1 4.3-4.3a2.6 2.6 0 0 1-1.1-4.6 2.6 2.6 0 0 1 .9-3.4c-1.5-1.4-3.8-1.8-6.9-1z'/><path d='M12 7.5c0-1.8-.4-3.2-1.3-4.2'/></g>",
"CON": "<circle cx='9.5' cy='12' r='5.5'/><circle cx='14.5' cy='12' r='5.5'/>",
"REG": "<path d='M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z'/><line x1='17' y1='4.5' x2='17' y2='8.5'/><line x1='15' y1='6.5' x2='19' y2='6.5'/>",
"SUP": "<rect x='4.5' y='8' width='15' height='8' rx='4' transform='rotate(-45 12 12)'/><line x1='9.2' y1='9.2' x2='14.8' y2='14.8'/>",
"GES": "<path d='M12 3l7.5 3v6c0 5-3.5 8-7.5 9.5-4-1.5-7.5-4.5-7.5-9.5V6L12 3z'/><line x1='12' y1='8.5' x2='12' y2='15.5'/><line x1='8.5' y1='12' x2='15.5' y2='12'/>",
"PSY": "<path d='M9 20.5v-2.5H7a2.5 2.5 0 0 1-2.5-2.5v-2L3 12l1.5-2.5A7 7 0 0 1 18.5 10c0 3-1.5 5-3.5 6.5v4'/><polyline points='12.5 7.5 10.5 11 13.5 11 11.5 14.5'/>",
"TST": "<circle cx='12' cy='13.5' r='7.5'/><line x1='10' y1='3' x2='14' y2='3'/><line x1='12' y1='3' x2='12' y2='6'/><line x1='17.5' y1='8' x2='19.5' y2='6'/><polyline points='9 13.5 11 15.5 15.5 11'/>",
"SPD": "<line x1='3' y1='7' x2='15' y2='7'/><polyline points='12 4.5 15 7 12 9.5'/><line x1='6' y1='12' x2='21' y2='12'/><polyline points='18 9.5 21 12 18 14.5'/><line x1='3' y1='17' x2='17' y2='17'/><polyline points='14 14.5 17 17 14 19.5'/>",
"ALG": "<circle cx='12' cy='12' r='6.5'/><line x1='12' y1='3' x2='12' y2='5.5'/><line x1='12' y1='18.5' x2='12' y2='21'/><line x1='3' y1='12' x2='5.5' y2='12'/><line x1='18.5' y1='12' x2='21' y2='12'/><line x1='5.6' y1='5.6' x2='7.4' y2='7.4'/><line x1='16.6' y1='16.6' x2='18.4' y2='18.4'/><line x1='18.4' y1='5.6' x2='16.6' y2='7.4'/><line x1='7.4' y1='16.6' x2='5.6' y2='18.4'/><polyline points='8.5 13.5 11 11 13 13 15.5 10.5'/>",
"PAC": "<line x1='5.5' y1='6' x2='12.5' y2='6'/><line x1='2' y1='12' x2='21' y2='12'/><line x1='3.5' y1='18' x2='12.5' y2='18'/><polyline points='15.5,6.5 21,12 15.5,17.5'/>",
"PAU": "<line x1='6' y1='5' x2='6' y2='19'/><line x1='11' y1='5' x2='11' y2='19'/><line x1='14.5' y1='12' x2='20.5' y2='12'/><polyline points='17.5 9 20.5 12 17.5 15'/>",
"KHP": "<line x1='12' y1='3.5' x2='12' y2='21'/><polyline points='8 6.5 12 9.5 16 6.5'/><polyline points='7.5 11 12 14.5 16.5 11'/><polyline points='8 15.5 12 18.5 16 15.5'/>",
"FST": "<path d='M12 3.5a8.5 8.5 0 0 0 0 17'/><polyline points='12 8 12 12 14.5 13.5'/><path d='M14.5 4.5a7.5 7.5 0 0 1 0 15V4.5z'/>",
"EPL": "<path d='M3.5 13h17a8.5 8.5 0 0 1-17 0z'/><line x1='8' y1='20.5' x2='16' y2='20.5'/><path d='M8.5 4.5c-1 1.5 1 3 0 4.5'/><path d='M12 4c-1 1.5 1 3 0 4.5'/><path d='M15.5 4.5c-1 1.5 1 3 0 4.5'/>"
};
function hbIco(n, s, cls) {
  const p = UI_ICO[n] || '';
  return "<svg class='hbi" + (cls ? ' ' + cls : '') + "' " + (s ? "width='" + s + "' height='" + s + "' " : '') + "viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'" + (s && s <= 16 ? " style='stroke-width:2.1'" : '') + '>' + p + '</svg>';
}
(function () {
  /* bestehende ICON-Einträge ersetzen, Größe beibehalten */
  const MAP = { gear: 'settings', check: 'check', scan: 'scan', search: 'search', sync: 'sync', chart: 'progress', back: 'back', chat: 'chat', photo: 'photo', close: 'close' };
  if (typeof ICON === 'object')
    Object.keys(MAP).forEach(k => {
      const m = ICON[k] && /width="(\d+)"/.exec(ICON[k]);
      ICON[k] = hbIco(MAP[k], m ? +m[1] : 0);
    });
  /* einzelne Text-Glyphen in Buttons/Links durch Icons ersetzen */
  const GL = { '‹': 'back', '›': 'forward', '✕': 'close', '×': 'close', '✓': 'check', '⋯': 'more', '＋': 'plus', '+': 'plus', '−': 'minus', '↑': 'up', '↓': 'down' };
  const GLN = { back: 'Zurück', forward: 'Weiter', close: 'Schließen', check: 'Erledigt', more: 'Mehr', plus: 'Hinzufügen', minus: 'Entfernen', up: 'Nach oben', down: 'Nach unten' };
  const SEL = 'button,a,span.chev,span.muted,span.hm-ok,span.rb-go';
  function fix(el) {
    if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return;
    const t = el.firstChild.nodeValue.trim(), n = GL[t];
    if (!n) return;
    el.innerHTML = hbIco(n, 0, 'gly');
    el.classList.add('hasgly');
    /* Review REV-025: Standardname für Screenreader, wenn keiner gesetzt ist */
    if (!el.getAttribute('aria-label') && typeof $t === 'function') el.setAttribute('aria-label', $t(GLN[n] || n));
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches(SEL)) fix(root);
    root.querySelectorAll(SEL).forEach(fix);
  }
  const mo = new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'characterData') { const p = m.target.parentElement; p && p.matches(SEL) && fix(p); return; }
    m.addedNodes.forEach(scan);
    if (m.target.nodeType === 1 && m.target.matches(SEL)) fix(m.target);
  }));
  const go = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  document.body ? go() : document.addEventListener('DOMContentLoaded', go);
  const st = document.createElement('style');
  st.textContent =
    'svg .a{stroke:var(--ember)}#tabbar svg .a,.fab svg .a,.btn:not(.fog):not(.ghost) svg .a,.evic svg .a{stroke:currentColor}' +
    'svg.hbi{vertical-align:-.2em;flex:none}svg.gly{width:1.15em;height:1.15em;vertical-align:-.2em;display:inline-block}.chev svg.gly,.muted>svg.gly{width:18px;height:18px}' +
    '.set-g>summary::after{content:"";width:18px;height:18px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpolyline points=%279,5.5 15.5,12 9,18.5%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpolyline points=%279,5.5 15.5,12 9,18.5%27/%3E%3C/svg%3E") center/contain no-repeat}';
  document.head.appendChild(st);
})();
