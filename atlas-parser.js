/* Atlas Peaks – lecteur de messages WhatsApp (sans IA) */
(function(root){
const MONTHS={jan:1,janv:1,january:1,janvier:1,feb:2,fev:2,fevr:2,february:2,fevrier:2,'févr':2,'février':2,mar:3,march:3,mars:3,apr:4,avr:4,april:4,avril:4,may:5,mai:5,jun:6,june:6,juin:6,jul:7,july:7,juil:7,juillet:7,aug:8,aout:8,'août':8,august:8,sep:9,sept:9,september:9,septembre:9,oct:10,october:10,octobre:10,nov:11,november:11,novembre:11,dec:12,december:12,decembre:12,'déc':12,'décembre':12};
Object.assign(MONTHS,{ene:1,enero:1,januar:1,jänner:1,sty:1,stycznia:1,styczeń:1,gennaio:1,janeiro:1,
 febrero:2,februar:2,lut:2,lutego:2,luty:2,febbraio:2,fevereiro:2,
 marzo:3,märz:3,'mär':3,marca:3,marzec:3,'março':3,
 abr:4,abril:4,kwi:4,kwietnia:4,kwiecień:4,aprile:4,
 mayo:5,maj:5,maja:5,maggio:5,maio:5,
 junio:6,juni:6,cze:6,czerwca:6,czerwiec:6,giugno:6,junho:6,
 julio:7,juli:7,lip:7,lipca:7,lipiec:7,luglio:7,julho:7,
 ago:8,agosto:8,sie:8,sierpnia:8,sierpień:8,
 septiembre:9,set:9,wrz:9,września:9,wrzesień:9,settembre:9,setembro:9,
 octubre:10,okt:10,oktober:10,paź:10,paz:10,października:10,październik:10,ottobre:10,outubro:10,
 noviembre:11,lis:11,listopada:11,listopad:11,novembre:11,novembro:11,
 dic:12,diciembre:12,dez:12,dezember:12,gru:12,grudnia:12,grudzień:12,dicembre:12,dezembro:12});
const WDAYS={sun:0,sunday:0,dimanche:0,sonntag:0,domingo:0,niedziela:0,mon:1,monday:1,lundi:1,montag:1,lunes:1,poniedziałek:1,tue:2,tues:2,tuesday:2,mardi:2,dienstag:2,martes:2,wtorek:2,wed:3,wednesday:3,mercredi:3,mittwoch:3,miércoles:3,środa:3,thu:4,thur:4,thurs:4,thursday:4,jeudi:4,donnerstag:4,jueves:4,czwartek:4,fri:5,friday:5,vendredi:5,freitag:5,viernes:5,piątek:5,sat:6,saturday:6,samedi:6,samstag:6,sábado:6,sobota:6};
const ML='([A-Za-zÀ-ÿąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{3,12})';
/* generic "Label: value" reader — works whatever the order or wording */
const LBL={
 from:/^(?:من|pick[\s-]?up(?:\s*(?:address|location|point|place|from))?|start(?:ing)?(?:\s*(?:address|point|location))?|from|origin|departure(?:\s*(?:address|point|location))?|collection(?:\s*(?:address|point))?|d[ée]part|lieu\s+de\s+(?:prise\s+en\s+charge|d[ée]part)|prise\s+en\s+charge|adresse\s+de\s+d[ée]part|abhol(?:ung|ort|adresse)?|von|odbi[óo]r|miejsce\s+odbioru|recogida|origen|partenza|de)$/i,
 to:/^(?:إلى|الى|drop[\s-]?off(?:\s*(?:address|location|point|place))?|end(?:\s*(?:address|point|location))?|to|destination|dest|arrival(?:\s*(?:address|point|location))?|arriv[ée]e|lieu\s+de\s+(?:d[ée]pose|destination|arriv[ée]e)|d[ée]pose|adresse\s+d['’]arriv[ée]e|ziel(?:adresse)?|nach|cel|miejsce\s+docelowe|destino|vers|[àa])$/i,
 date:/^(?:التاريخ|date|pick[\s-]?up\s+date|transfer\s+date|travel\s+date|arrival\s+date|departure\s+date|service\s+date|jour|datum|data|fecha|date\s+de\s+(?:prise\s+en\s+charge|d[ée]part|transfert))$/i,
 time:/^(?:الساعة|الوقت|time|pick[\s-]?up\s+time|heure|heure\s+de\s+(?:prise\s+en\s+charge|d[ée]part)|hora|uhrzeit|zeit|godzina|hour|ora)$/i,
 datetime:/^(?:date\s*(?:&|and|et|\/)\s*time|date\s+et\s+heure|pick[\s-]?up\s+(?:date\s*(?:&|and|\/)\s*time|datetime)|when|quand)$/i,
 name:/^(?:الاسم|اسم\s*الزبون|الزبون|name|full\s*name|client(?:\s*name)?|customer(?:\s*name)?|guest(?:\s*name)?|passenger(?:\s*name)?|lead\s+passenger|traveller|traveler|nom(?:\s+(?:du\s+client|complet))?|nombre|nome|imi[eę](?:\s+i\s+nazwisko)?|nazwisko|kunde)$/i,
 phone:/^(?:الهاتف|رقم\s*الهاتف|phone(?:\s*(?:number|no\.?|nr))?|tel\.?|t[ée]l[ée]?(?:phone)?|mobile|cell(?:phone)?|whats\s*app|gsm|telefon|tel[ée]fono|numer(?:\s+telefonu)?|contact|num[ée]ro)$/i,
 flight:/^(?:الرحلة|رقم\s*الرحلة|flight(?:\s*(?:number|no\.?|nr|#|code))?|vol|n[°o]\s*(?:de\s+)?vol|num[ée]ro\s+de\s+vol|flug(?:nummer)?|lot|nr\s+lotu|vuelo|volo)$/i,
 pax:/^(?:passengers?|pax|persons?|people|personnes?|passagers?|adults?|travell?ers|personen|pasa[żz]erowie|osoby|pasajeros)$/i,
 vehicle:/^(?:vehicle(?:\s*type)?|car(?:\s*type)?|v[ée]hicule|voiture|fahrzeug|pojazd|veh[ií]culo|auto|type)$/i,
 hotel:/^(?:hotel|h[ôo]tel|accommodation|accomodation|lodging|unterkunft|alojamiento|zakwaterowanie|الفندق|فندق)$/i};
function labeled(lines){const r={};
  for(const l0 of lines){const l=l0.replace(/[*~]/g,'').trim();const m=l.match(/^([^:：]{1,40}?)\s*[:：]\s*(.+)$/);if(!m)continue;
    const k=m[1].replace(/^[^\p{L}]+/u,'').trim();const v=m[2].trim();if(!v)continue;
    for(const f in LBL)if(!r[f]&&LBL[f].test(k)){if((f==='from'||f==='to')&&/^\s*(?:\d{1,2}[:hH.]\d{2}\s*(?:[AaPp]\.?[Mm]\.?)?|\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?(?:,?\s*\d{1,2}[:hH]\d{2})?)\s*$/.test(v)){if(!r.time&&/\d[:hH.]\d/.test(v))r.time=v;break;}r[f]=v;break;}}
  return r;}
function cleanPlace(p){if(!p)return '';const orig=String(p);p=p.replace(/،/g,',').replace(/-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/g,' ').replace(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/g,' ').replace(/\bB\.?\s?P\.?\s*(?:N[°o]\s*)?\d*\b/gi,' ').replace(/,\s*MA\b/g,',').replace(/\b\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\b/g,' ').replace(/\b(?:at|à|a|@)?\s*\b(?:[01]?\d|2[0-3])[:hH][0-5]\d\b/gi,' ').replace(/^\s*(?:pick[\s-]?up\s*(?:at|from|:)?|drop[\s-]?off\s*(?:at|:)?|at|à|@|from|de|du|depuis)\s+/i,'').replace(/\s+(?:at|à|@)\s*$/i,'').replace(/\s*\(?\b(?:IATA)\b\)?/i,'');
  if(/\s[-–]\s/.test(p)){const gp=p.split(/\s[-–]\s/).map(x=>x.trim()).filter(x=>x&&!/^(?:agadir|morocco|maroc|ma|all\s*inclusive|adults?\s*only|ultra\s*all\s*inclusive|beach|resort)$/i.test(x));if(gp.length&&/h[oô]tel|riad|club|resort|palace|palais|appart|r[ée]sidence|villa|camp|studiotel|iberostar|riu\b|robinson|sofitel|kenzi|tikida|pickalbatros|dunes|suite|lodge|kasbah/i.test(gp[0]))p=gp.join(' - ');}
  if(/\s[-–]\s/.test(p)){const parts=p.split(/\s[-–]\s/).map(x=>x.trim()).filter(Boolean);const h=parts.find(x=>/h[oô]tel|riad|villa|resort|club|palace/i.test(x));if(h&&parts.length>1&&parts.every(x=>x.length>12))p=h;}
  p=p.replace(/,?\s*\bB\.?\s?P\.?\s*\d+\b/gi,'').replace(/\s*\b\d{5}\b\s*/g,' ').replace(/(?:,\s*(?:morocco|maroc|marokko|marokkó|maroko|marruecos|المغرب))+\s*$/i,'').replace(/,\s*Agadir\s*$/i,'').replace(/\s+,/g,',').replace(/\s{2,}/g,' ').trim().replace(/[,.\-–]$/,'').trim();
  // an address after the hotel name is noise: keep the name ("Hotel X, Agadir, MA, Chemin des Dunes…" -> "Hotel X")
  {const parts=p.split(/\s*,\s*/).map(x=>x.trim()).filter(x=>x&&!/^(?:agadir|ma|morocco|maroc)$/i.test(x));
   const ST=/^(?:\d+\s+)?(?:chemin|rue|avenue|av\.?|boulevard|bd|route|street|road|unnamed|lot|lotissement|quartier|hay|derb|zanqa|place|n[°o])\b/i;
   const STRONG=/h[oô]tel|^h\.|amadil|tikida|riad|\bdar\b|hyatt|sheraton|novotel|ibis|mercure|pullman|four\s*seasons|mandarin|mamounia|mansour|onomo|golden\s*tulip|melia|meli[aá]|kenzi|accor|marriott|le\s*m[ée]ridien|club|resort|palace|palais|studiotel|iberostar|riu\b|robinson|sofitel|kenzi|tikida|pickalbatros|dunes\s*d|suite|lodge|kasbah|beach|marriott|hilton|mogador|atlantic|royal|spa\b|ocean|founty|anezi|allegro|fairmont|radisson|movenpick|mövenpick|barcelo|barceló|sunrise|labranda|tildi|timoulay|odyssee|dominium|intouriste|tagadirt/i;
   const WEAK=/r[ée]sidence|appart|villa|maison|house|camp|\binn\b|g[iî]te/i;
   const gp=(orig.match(/-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/)||orig.match(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/)||[''])[0].replace(/\s+/g,'');
   const hp=parts.find(x=>STRONG.test(x)&&!ST.test(x)&&x.length>=6);
   const wi=parts.findIndex(x=>WEAK.test(x)&&!ST.test(x)&&x.length>=5);
   if(hp)p=hp.replace(/\s[-–]\s*(?:all\s*inclusive|ultra\s*all\s*inclusive|adults?\s*only)\s*$/i,'').trim();
   else if(wi>=0&&parts.length>1){const w=parts[wi];p=(w.length<=28&&/^(?:r[ée]sidence|riad|villa|dar)\s+\S+(?:\s+\S+)?$/i.test(w))?w:parts.slice(wi,wi+3).join(', ');}
   else if(parts.length){const sp=parts.map(x=>x.replace(/^[\s·]+/,'')).filter(x=>/[\p{L}]{2,}/u.test(x)&&!/^[\s·.,\-]+$/.test(x));p=sp.slice(0,2).join(', ');if(gp&&!AIRPORT.test(orig))p=gp+(p?' · '+p:'');}}
  p=p.replace(/\s{2,}/g,' ').replace(/^[\s,.\-]+|[\s,.\-]+$/g,'');
  p=p.replace(/^(?:excursion|tour|trip|activit[ée])\s*:?\s+/i,'');
  // no real name left (only a street, a road or nothing): keep the GPS position or plus code so Maps still finds it
  if(!/\d{1,3}\.\d{3,},/.test(p)&&!/\+[23456789CFGHJMPQRVWX]{2,3}\b/.test(p)&&!/[\p{L}]{3,}/u.test(p.replace(/\b(?:unnamed|road|street|rue|route|agadir|morocco|maroc|ma)\b/gi,''))){const g=orig.match(/-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/)||orig.match(/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/);if(g)p=(p?p+' ':'')+g[0];}
  if(IS_AP(orig.trim()))return orig.trim();if(AIRPORT.test(p)||/^(aga|gmad)$/i.test(p))p=airportName(orig);else p=canonHotel(p);return p;}
const AIRPORT=/a[ée]roport|airport|\b(?:AGA|RAK|CMN|RBA|FEZ|TNG|ESU|OZZ|NDR|OUD|AHU|TTU|VIL|EUN|ERH|GLN|TTA)\b|al massira|m[ée]nara(?=\s*(?:airport|a[ée]roport|international|intl|\(|[-–,]\s*RAK|$))|mohammed\s*v\s*(?:international|intl|airport|a[ée]roport)|casablanca\s+mohammed\s*v\b|a[ée]roport\s+(?:de\s+)?mohammed\s*v|nouaceur|المنارة|المسيرة|محمد الخامس|flughafen|lotnisk|aeropuerto|aeroporto|luchthaven|المطار/i;
const AIRPORTS=[['AGA',/\bAGA\b|\bGMAD\b|al\s*massira|agadir|المسيرة|أكادير|اكادير/i],['RAK',/\bRAK\b|\bGMMX\b|m[ée]nara|marrak|المنارة|مراكش/i],['CMN',/\bCMN\b|\bGMMN\b|mohammed\s*v\b|casablanca|nouaceur|محمد الخامس|الدار البيضاء/i],['RBA',/\bRBA\b|rabat|sal[ée]\b/i],['FEZ',/\bFEZ\b|sa[iï]ss|\bf[eè]s\b/i],['TNG',/\bTNG\b|ibn\s*battouta|tang[ei]/i],['ESU',/\bESU\b|mogador|essaouira/i],['OZZ',/\bOZZ\b|ouarzazate/i],['NDR',/\bNDR\b|nador|el\s*aroui/i],['OUD',/\bOUD\b|angads|oujda/i],['AHU',/\bAHU\b|al\s*hoceima/i],['TTU',/\bTTU\b|sania\s*r|t[ée]touan/i],['VIL',/\bVIL\b|dakhla/i],['EUN',/\bEUN\b|la[âa]youne/i],['ERH',/\bERH\b|errachidia/i],['GLN',/\bGLN\b|guelmim/i],['TTA',/\bTTA\b|tan[\s-]?tan/i]];
function airportName(s){s=String(s||'');for(const [c,r] of AIRPORTS)if(r.test(s))return 'Aéroport '+c;const m=s.match(/\(([A-Z]{3})\)/)||s.match(/\b([A-Z]{3})\s*-\s*[\p{L} ]*(?:airport|a[ée]roport)/iu);return m?'Aéroport '+m[1].toUpperCase():(root.AP_AIRPORT||'Aéroport');}
const IS_AP=p=>/^a[ée]roport(?:\s+[A-Z]{3})?$/i.test(String(p||'').trim());
const VEH=/\b(COACH|MINI ?BUS|MINIBUS|MINIVAN|VAN|SEDAN|ECONOMY[_ ]SEDAN|PEOPLE[_ ]CARRIER|SUV|SKODA|VITO|SPRINTER|BUS|4X4)\b/i;
const PLACE0=/\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b|-?\d{1,3}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}|h[oô]tel|airport|a[ée]roport|\b(?:AGA|RAK|CMN|RBA|FEZ|TNG|ESU|OZZ|NDR|OUD|AHU|TTU|VIL|EUN)\b|riad|studiotel|appart|apartment|r[ée]sidence|road|rue|avenue|av\.|boulevard|bd\b|villa|camp|club|resort|palace|kasbah|marina|taghazout|tamraght|aourir|imsouane|marrakech|essaouira|agadir|tiznit|taroudant|mirleft|paradise|valley|tikida|riu|iberostar|robinson|sofitel|atlas|odyssee|pickalbatros|tildi|kenzi|royal|beach|lodge|surf|dunes/i;
// well-known hotels written without the word "hotel" (and short forms drivers get: H.amadil, TB, RTB, B.Club…)
const KH=[[/\bR\.?\s?T\.?\s?B\b|riu\s*(?:t\.?\s?b|tikida\s*beach)\b/i,'Riu Tikida Beach'],[/\bR\.?\s?T\.?\s?D\b|riu\s*(?:t\.?\s?d|tikida\s*dunas?)\b/i,'Riu Tikida Dunas'],[/\bR\.?\s?P\.?\s?T\b|riu\s*palace(?:\s*tikida)?\b/i,'Riu Palace Tikida Agadir'],
 [/^\s*T\.?\s?B\.?(?:\s*agadir)?\s*$|^\s*tikida\s*beach\b/i,'Tikida Beach'],[/^\s*B\.?\s?C\.?(?:\s*agadir)?\s*$|^\s*B\.?\s?P\.?\s*club\b|^\s*B\.\s*club\b|(?:agadir\s*)?beach\s*club\b/i,'Agadir Beach Club'],
 [/^(?:(?:h\.?|hotel|h[oô]tel)\s*)?(?:atlas\s*)?amadil(?:\s*beach)?\s*$/i,'Atlas Amadil Beach']];
const KNOWN_RX=/^\s*h\.\s*\p{L}{3,}|\b(?:tikida|amadil|royal\s*atlas|allegro|kenzi|anezi|timoulay|tildi|dunes\s*d['’]?or|caribbean\s*village|decameron|paradis\s*plage|robinson|club\s*med|odyssee|valtur|argana|sud\s*bahia|almoggar|marhaba|iberostar|sofitel|founty|mogador|riu)\b|^\s*(?:R\.?\s?[TP]\.?\s?[BDT]|T\.?\s?B|B\.?\s?C|B\.\s*club|B\.?\s?P\.?\s*club)\.?(?:\s*agadir)?\s*$/iu;
const PLACE=new RegExp(PLACE0.source+'|'+KNOWN_RX.source,'iu');
function canonHotel(p){const q=String(p||'').trim();if(q.replace(/^(?:hotel|h[oô]tel|h\.)\s*/i,'').length<=16)for(const [r,n] of KH)if(r.test(q))return n;const m=q.match(/^h\.\s*(\p{L}[\p{L}'’ \-]{2,})$/iu);if(m)return 'Hotel '+m[1].replace(/\b\p{L}/gu,c=>c.toUpperCase());return p;}
/* airlines that fly to Agadir and Morocco (IATA 2-character and ICAO 3-letter codes) */
const AIRLINES2=['TO','HV','FR','RK','U2','DS','EC','W6','W4','W9','5W','BY','TB','OR','X3','6B','DE','EW','4U','LS','AT','3O','VY','IB','I2','AF','KL','LH','LX','SN','BA','UX','NO','PC','TK','QS','DY','D8','SK','AY','OS','EI','FB','HF','ZB','XQ','OB','TP','AZ','A3','LG','EN','V7','FH','TF','ST','5O','WK','2L','BT','XC','SS','LO','RO','OK','JU','EK','QR','SV','MS','TU','AH','J2','EY','FZ','G9','E5','3F','WX'];
const AIRLINES3=['VOE','KZR','EZY','EJU','EZS','TRA','TVF','RYR','RUK','WZZ','WMT','WUK','TOM','JAI','TUI','TFL','CFG','EWG','EXS','RAM','MAC','VLG','IBE','AFR','KLM','DLH','SWR','BEL','BAW','AEA','NOS','PGT','THY','TVS','NAX','NOZ','SAS','FIN','AUA','EIN','SEU','AZU','TAP','ITY','LOT','EDW','BCS','NPT','WIF'];
const FLIGHT_RE=new RegExp('(?:^|[^A-Za-z0-9])((?:'+AIRLINES3.join('|')+')\\s?-?\\s?\\d{1,4}[A-Z]?|(?:'+AIRLINES2.join('|')+')\\s?-?\\s?\\d{2,4}[A-Z]?)(?![A-Za-z0-9])','g');
function findFlight(text){
  // phone numbers, dates and times are removed first so their digits are never taken for a flight
  const t=String(text).replace(/(?:\+|\b00)\d[\d \-().]{6,}\d/g,' ').replace(/\b0[5-7](?:[ .\-]?\d{2}){4}\b/g,' ').replace(/\b\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\b/g,' ').replace(/\b\d{1,2}[:h]\d{2}\b/g,' ');
  let m;FLIGHT_RE.lastIndex=0;
  while((m=FLIGHT_RE.exec(t))){const code=m[1].replace(/[\s\-]/g,'').toUpperCase();
    // a lowercase two-letter word ("to 3004") only counts when written in capitals
    if(!/^[A-Z0-9]/.test(m[1])||/^[a-z]{2}\s/.test(m[1]))continue;
    if(/^(?:BP|CP|NO\d|OR\d)/.test(code)&&!/flight|vol|flug/i.test(t))continue;
    return code;}
  // also accept lowercase like "to3004", "fr 8176" when glued to digits
  const g=t.match(/(?:^|[^A-Za-z0-9])((?:to|hv|fr|u2|w6|ls|be|by|ew|de|at|3o|vy|ezy|ryr)\s?\d{3,4})(?![A-Za-z0-9])/i);
  return g?g[1].replace(/\s/g,'').toUpperCase():'';
}
const LABEL=/^(pickup|pick-up|pick up|drop ?off|pickup date|pickup time|date|time|heure|phone|t[ée]l[ée]phone|passengers?|passagers?|pax|vol|flight|vehicle|v[ée]hicule|name|nom|client)\s*:?\s*$/i;
const EXC_WORDS=/excursion|paradise valley|quad|buggy|camel|chameau|dromadaire|boat|bateau|fantasia|hammam|massage|jet ?ski|sand ?board|day trip|city tour|visite|tour\b|marrakech trip|essaouira trip|legzira|tafraout|timlalin|crocoparc|souss[- ]massa|sunset|horse|cheval|sahara|d[ée]sert|desert|merzouga|zagora|\d\s*jours?\b|\d[\s-]*days?\b|circuit/i;
const pad=n=>String(n).padStart(2,'0');

let SENDERS=[];
function splitBlocks(text){
  const lines=String(text).replace(/\r/g,'').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').split('\n');
  const blocks=[];let cur=[];let curRef=null;const TD=splitBlocks.today||new Date();
  const hdrDate=h=>{const m=String(h).match(/(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?/);if(!m)return null;const a=+m[1],b=+m[2];let y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):TD.getFullYear();const cands=[];if(b<=12&&a<=31)cands.push(new Date(y,b-1,a,12));if(a<=12&&b<=31)cands.push(new Date(y,a-1,b,12));if(!m[3])cands.push(...cands.map(d=>new Date(d.getFullYear()-1,d.getMonth(),d.getDate(),12)));const ok=cands.filter(d=>d<=new Date(TD.getTime()+864e5)&&TD-d<40*864e5).sort((x,y)=>y-x);return ok[0]||null;};
  const head=/^\s*\[\d{1,2}[\/.]\d{1,2}(?:[\/.]\d{2,4})?,?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M)?\]\s*[^:]{1,60}:\s?/i;
  const head2=/^\s*\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},?\s+\d{1,2}:\d{2}\s*(?:[AP]M)?\s+-\s+[^:]{1,60}:\s?/i;
  const head3=/^\s*\[[^\]\n]{3,40}\]\s*[^:\n\]]{1,60}:\s?/;
  for(let l of lines){
    if(!head.test(l)&&!head2.test(l)&&head3.test(l)&&/[\d٠-٩]/.test((l.match(/\[([^\]]*)\]/)||[])[1]||'')){l=l.replace(head3,m=>{const sn=(m.match(/\]\s*([^:]{1,60}):/)||[])[1];if(sn&&!SENDERS.includes(sn.trim()))SENDERS.push(sn.trim());return '';});if(cur.join('').trim())blocks.push({t:cur,ref:curRef});cur=[];curRef=null;}
    if(head.test(l)||head2.test(l)){if(cur.join('').trim())blocks.push({t:cur,ref:curRef});cur=[];const hm=l.match(head)||l.match(head2);curRef=hdrDate(hm[0]);const sn=(hm[0].match(/(?:\]|\s-\s)\s*([^:\]]{1,60}):\s?$/)||[])[1];if(sn&&!SENDERS.includes(sn.trim()))SENDERS.push(sn.trim());l=l.replace(head,'').replace(head2,'');}
    cur.push(l);
  }
  if(cur.join('').trim())blocks.push({t:cur,ref:curRef});
  // a block without a WhatsApp header can still contain several bookings separated by blank lines + new date
  return blocks.map(b=>({t:b.t.join('\n'),ref:b.ref}));
}
function cleanLine(l){return l.replace(/\u27E6T[PT]\u27E7/g,'').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,'').replace(/\s+/g,' ').trim();}
function findDate(text,today){
  const tdy=today.getFullYear()+'-'+pad(today.getMonth()+1)+'-'+pad(today.getDate());
  const old=new Date(today.getFullYear(),today.getMonth(),today.getDate()-14);const lim=old.getFullYear()+'-'+pad(old.getMonth()+1)+'-'+pad(old.getDate());
  const ok=(y,m,d)=>{y=+y;m=+m;d=+d;if(m<1||m>12||d<1||d>31)return '';const t=new Date(y,m-1,d);return t.getMonth()===m-1?y+'-'+pad(m)+'-'+pad(d):'';};
  const roll=(m,d)=>{const y=today.getFullYear();let ds=ok(y,m,d);if(ds&&ds<lim)ds=ok(y+1,m,d);return ds;};
  const dm=(a,b,y)=>{a=+a;b=+b;if(b>12&&a<=12)[a,b]=[b,a];return y?ok(y,b,a):roll(b,a);};
  let m=text.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})\b/);
  if(m){const v=dm(m[1],m[2],m[3]);if(v)return v;}
  m=text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);if(m&&ok(m[1],m[2],m[3]))return m[0];
  m=text.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2})\b(?![\d:\/.])/);
  if(m){const v=dm(m[1],m[2],'20'+m[3]);if(v)return v;}
  for(const r of text.matchAll(/(?:^|[^\d\/.:])(\d{1,2})\/(\d{1,2})\b(?![\/.:\d])/g)){const v=dm(r[1],r[2]);if(v)return v;}
  const BAD=/(?:villa|room|chambre|app(?:art(?:ement)?)?|apt|n[°o]|lot|km|bloc|block|porte|door|gate|terminal|bus|line|ligne|plaza|etage|étage|floor)\s*$/i;
  const tryMonth=(d,mon,y,before)=>{const k=mon.toLowerCase().replace(/\./g,'');if(k in WDAYS)return null;if(before&&BAD.test(before))return null;
    let mm=MONTHS[k];if(!mm&&k.length<=4)mm=MONTHS[k.slice(0,3)];if(!mm&&k.length>4){const k4=k.slice(0,4);if(MONTHS[k4]&&/^(janv|févr|fevr|avri|juil|sept|octo|nove|déce|dece|janu|febr|marc|apri|augu)/.test(k))mm=MONTHS[k4];}
    if(!mm)return null;return y?ok(y,mm,d):roll(mm,d);};
  let r;
  const re=/\b(\d{1,2})\s+([A-Za-zéûè\.]{3,10})\.?,?\s*(\d{4})?\b/g;
  while((r=re.exec(text))){const v=tryMonth(r[1],r[2],r[3],text.slice(Math.max(0,r.index-12),r.index));if(v)return v;}
  const re2=new RegExp('\\b'+ML+'\\.?\\s+(\\d{1,2})(?:st|nd|rd|th|er)?\\b,?\\s*(\\d{4})?','gu');
  while((r=re2.exec(text))){const v=tryMonth(r[2],r[1],r[3]);if(v)return v;}
  const re3=new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th|er|\\.)?\\s*(?:de\\s+|of\\s+)?'+ML+'\\.?,?\\s*(?:de\\s+)?(\\d{4})?','gu');
  while((r=re3.exec(text))){const v=tryMonth(r[1],r[2],r[3],text.slice(Math.max(0,r.index-12),r.index));if(v)return v;}
  for(const q of text.matchAll(/(?:^|[^\d.:])(\d{1,2})\.(\d{1,2})\b(?![.:\d]|\s*(?:[ap]\.?m|h\b|uhr))/gi)){if(+q[2]<=12&&+q[1]<=31){const v=roll(q[2],q[1]);if(v)return v;}}
  const T0=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  if(/\b(tomorrow|demain|morgen|mañana|jutro|domani)\b|غدا|ghda/i.test(text)){const d=new Date(T0);d.setDate(d.getDate()+1);return iso(d);}
  if(/\b(today|aujourd['’]hui|heute|hoy|dzisiaj|dziś|oggi)\b|اليوم|lyoum/i.test(text))return iso(T0);
  for(const w0 of text.match(/[A-Za-zà-ÿąćęłńóśźżĄĆĘŁŃÓŚŹŻ]{3,12}/g)||[]){const w=w0.toLowerCase();if(!(w in WDAYS))continue;if(w.length<=4&&!/^[A-Z]/.test(w0))continue;
    const d=new Date(T0);const add=(WDAYS[w]-d.getDay()+7)%7;d.setDate(d.getDate()+add);return iso(d);}
  return '';
}
function findTime(lines){
  const reC=/\b([01]?\d|2[0-3])\s?[:hH]\s?([0-5]\d)\s*([AaPp]\.?[Mm]\.?)?(?![\d\/.])/;
  const reD=/\b([01]?\d|2[0-3])\.([0-5]\d)\s*([AaPp]\.?[Mm]\.?)?(?![\d\/.])/;
  const strip=l=>l.replace(/(?:\+|\b00)\s?\d[\d\s\-().]{7,}\d|\b0[5-7](?:[\s.\-]?\d{2}){4}\b/g,' ').replace(/\b\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/g,' ').replace(/\b\d{1,2}\/\d{1,2}\b/g,' ');
  const conv=m=>{let h=Number(m[1]);const ap=(m[3]||'').toLowerCase().replace(/\./g,'');if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;return pad(h)+':'+m[2];};
  for(const l of lines){if(/\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4},?\s+\d{1,2}:\d{2}/.test(l)&&!/pickup/i.test(l)){const m=l.match(/,?\s+(\d{1,2}):(\d{2})/);if(m)return pad(m[1])+':'+m[2];}}
  for(const re of [reC,reD]){let best='';
    for(const l of lines){let x=strip(l);
      if(re===reD)x=x.replace(/\b(\d{1,2})\.(\d{1,2})\b(?!\s*(?:[ap]\.?m|h\b))/gi,(z,a,b)=>(+b<=12&&+a<=31&&!/[ap]\.?m/i.test(x))?' ':z);
      const m=x.match(re);if(m){const v=conv(m);if(/pickup|pick up|heure|time|départ|depart|hora|uhrzeit|godzina|\bat\b|\bà\b/i.test(l))return v;if(!best)best=v;}}
    if(best)return best;}
  for(const l of lines){const m=strip(l).match(/\b(1[0-2]|0?[1-9])\s*([AaPp])\.?[Mm]\b/);if(m){let h=Number(m[1])%12;if(/p/i.test(m[2]))h+=12;return pad(h)+':00';}}
  return '';
}
function parseBlock(raw,today){
  const lines=raw.replace(/،/g,',').replace(/[*~]/g,'').replace(/(\w)_(\w)/g,'$1 $2').replace(/_/g,'').split('\n').map(cleanLine).filter(Boolean);
  if(!lines.length)return null;
  const text=lines.join('\n');const L=labeled(lines);
  let date='',time='';
  if(L.datetime){date=findDate(L.datetime,today);time=findTime([L.datetime]);}
  if(!date&&L.date)date=findDate(L.date,today);
  if(!time&&L.time)time=findTime(['time '+L.time]);
  if(!date)date=findDate(text,today);if(!time)time=findTime(lines);
  if(!time&&!date)return null;
  let phone='';let phoneIdx=-1;
  lines.forEach((l0,i)=>{const l=l0.replace(/\(0\)/g,'');const m=l.match(/(\+\d[\d\s\-().]{7,}\d)/)||l.match(/\b(00\s?[1-9][\d\s\-().]{7,}\d)/)||l.match(/\b(0[5-7](?:[\s.\-]?\d{2}){4})\b/);if(m&&!phone){phone=m[1].replace(/[\s\-().]/g,'');if(phone.startsWith('00'))phone='+'+phone.slice(2);if(/^0[5-7]\d{8}$/.test(phone))phone='+212'+phone.slice(1);phoneIdx=i;}});
  let flight='';const fm=text.match(/(?:vol|flight)\s*:?\s*\b((?:[A-Z]{3}|[A-Z0-9]{2})\s?\d{2,4}[A-Z]?)\b/i);if(fm)flight=fm[1].replace(/\s/g,'').toUpperCase();
  else for(const l of lines){if(/^[A-Z0-9]{2}\d{3,4}[A-Z]?$/.test(l)&&/[A-Z]/.test(l)){flight=l;break;}}
  if(!flight)flight=findFlight(text);
  if(!flight){for(const l of lines){if(/\+\d/.test(l))continue;const m=l.match(/(?:^|\s)((?:[A-Z]{2}|[A-Z]\d|\d[A-Z])\s?\d{2,4}[A-Z]?)(?=\s|$|[,.;])/);if(m&&/\d/.test(m[1])&&!/^\d+$/.test(m[1])&&!/^\d{1,2}[A-Z]$/.test(m[1])&&!/^BP/i.test(m[1])&&!/\bB\.?\s?P\.?\s*\d/i.test(l)){flight=m[1].replace(/\s/g,'');break;}}}
  let pax='';const pm=text.match(/(?:passengers?|passagers?|pax|personnes?|persons?|people)\s*:?\s*\n?\s*(\d{1,2})/i)||text.match(/(\d{1,2})\s*(?:passengers?|passagers?|pax|personnes?|persons?|people|adultes?|adults?|أشخاص|ركاب)/i);if(pm)pax=pm[1];
  let vehicle='';for(const l of lines){if(VEH.test(l)&&l.length<40&&!PLACE.test(l.replace(VEH,''))){vehicle=l.replace(/_/g,' ');break;}}
  // places
  const used=new Set();
  const places=[];
  lines.forEach((l,i)=>{
    if(i===phoneIdx||LABEL.test(l))return;
    if(/^(pickup|drop|date|time|heure|phone|vol|flight)\b/i.test(l)&&!PLACE.test(l.replace(/^(pickup|drop ?off)\s*:?/i,'')))return;
    if(/^\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4}/.test(l)||/^\d{1,2}:\d{2}/.test(l)||/^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(l))return;
    if(/atlas\s*peaks|r[ée]servation|booking|r[ée]f[ée]rence|\bref\b|nouvelle|new\s+(booking|reservation)|confirm|\b(price|prix|total|montant|tarif|amount|payment|paiement|cash|esp[eè]ces)\b/i.test(l))return;
    if(/^agadir\s*\d{5}\s*,?\s*(morocco|maroc|marokko|marokkó)?$/i.test(l))return;
    if(vehicle&&l.replace(/_/g,' ')===vehicle)return;
    let ar=l.split(/\s*(?:→|->|=>|⇒|➡|›|»|\bto\b|\bvers\b|\bnach\b)\s*/i).map(x=>x.trim()).filter(Boolean);
    if(ar.length<2){const dd=l.split(/\s+[-–]\s+/).map(x=>x.trim()).filter(Boolean);if(dd.length===2&&(AIRPORT.test(dd[0])!==AIRPORT.test(dd[1]))&&(PLACE.test(dd[0])||PLACE.test(dd[1]))&&/h[oô]tel|riad|resort|club|palace|villa|r[ée]sidence|apart|beach/i.test(dd.find(x=>!AIRPORT.test(x))))ar=dd;}
    if(ar.length===2&&ar.every(x=>PLACE.test(x)||AIRPORT.test(x))&&!LABEL.test(l)){for(const q of ar){const c=cleanPlace(q.replace(/^(?:arrival|departure|transfer|arriv[ée]e|d[ée]part|pickup|from|de)\s*:?\s*/i,''));if(c&&!places.includes(c))places.push(c);}used.add(i);return;}
    if(PLACE.test(l)||EXC_WORDS.test(l)){
      let p=l.replace(/^(pickup|pick up|from|de|à|to|drop ?off|destination)\s*:?\s*/i,'').replace(/^(?:h[oô]tel|accommodation|الفندق)\s*:\s*/i,'').replace(/^.*?\b(?:staying\s+(?:at|in)|s[ée]journe(?:nt)?\s+(?:à|au)|loge(?:nt)?\s+(?:à|au))\s+/i,'').replace(/^(?:transfert?\s+(?:vers|to|à)|transfer\s+to)\s+/i,'');
      p=p.replace(/,?\s*\bB\.?\s?P\.?\s*\d+\b/gi,'').replace(/\s*\b\d{5}\b\s*/g,' ').replace(/,?\s*(morocco|maroc|marokko|marokkó)\s*$/i,'').replace(/,\s*Agadir\s*,?\s*$/i,'').replace(/\s+,/g,',').replace(/\s{2,}/g,' ').trim().replace(/,$/,'');
      if(AIRPORT.test(p))p=airportName(l);
      if(p&&!places.includes(p)){places.push(p);used.add(i);}
    }
  });
  // client name
  let client='';
  const nameOk=l=>l&&!SENDERS.some(n=>n.toLowerCase()===String(l).trim().toLowerCase())&&!/atlas\s*peaks|r[ée]servation|booking|r[ée]f[ée]rence|^\W*(?:arrival|arriv[ée]e|departure|d[ée]part|transfer|transfert|excursion|pick\s*-?up|drop\s*-?off|tour|private|priv[ée])\b/i.test(l)&&!PLACE.test(l)&&!VEH.test(l)&&!LABEL.test(l)&&!/\d/.test(l)&&/^[\p{L}][\p{L}' .\-\/&]{2,40}$/u.test(l)&&l.split(' ').length<=5&&!/^(pickup|passengers?|passagers?|phone|vol|flight)/i.test(l);
  if(phoneIdx>0){for(let k=phoneIdx-1;k>=Math.max(0,phoneIdx-3);k--){if(nameOk(lines[k])&&!used.has(k)){client=lines[k];break;}}}
  if(!client&&phoneIdx>=0){for(let k=phoneIdx+1;k<Math.min(lines.length,phoneIdx+3);k++){if(nameOk(lines[k])&&!used.has(k)){client=lines[k];break;}}}
  {const ln=text.match(/(?:^|\n)[^\p{L}\n]*\*?\s*(?:full\s*name|name|nom|client|imi[eę]\s*i\s*nazwisko|nazwisko)\s*\*?\s*:\s*\*?([^\n*]+)/iu);if(ln&&ln[1].trim())client=ln[1].trim();}
  if(!client&&phoneIdx>=0){const pre=lines[phoneIdx].split(/(?:\+|\b00|\b0[5-7])\d/)[0].replace(/[:\-–,|]+\s*$/,'').replace(/^(?:tel|t[ée]l|phone|whatsapp|gsm)\b.*$/i,'').trim();if(nameOk(pre))client=pre;}
  if(!client){const nm=text.match(/\b(?:name|nom|client)\b\s*:?\s*([^\n]+)/i);if(nm)client=nm[1].split(/[,;|]|\s[-–]\s/)[0].trim();}
  {const lv=text.match(/(?:^|\n)[^\p{L}\n]*\*?\s*(?:vehicle|v[ée]hicule|voiture|car|pojazd)\s*\*?\s*:\s*\*?([^\n*]+)/iu);if(lv){const v=lv[1].replace(/\(.*?\)/g,'').replace(/_/g,' ').trim();if(v)vehicle=v;}}
  {let tot=0,hit=false;for(const m of text.matchAll(/(\d{1,2})\s*(?:adult|adulte|child|children|enfant|kid|infant|baby|b[ée]b[ée]|doros|dzieck|dziec)/giu)){tot+=Number(m[1]);hit=true;}if(hit)pax=String(tot);}
  if(L.name)client=L.name.replace(/\(.*?\)/g,'').split(/[,;|]|\s[-–]\s/)[0].trim();
  if(!client){const g=text.match(/\b(?:guest|lead\s+passenger|client|passager|passenger)\s+((?:(?:Mr|Mrs|Ms|Miss|Mme|M|Mlle|Dr)\.?\s+)?[A-ZÀ-Ý][\p{L}'’\-]+(?:\s+[A-ZÀ-Ý][\p{L}'’\-]+){0,3})/u);if(g)client=g[1];}
  client=String(client||'').replace(/^(?:client|guest|customer|passenger|passager|nom|name)\s*:?\s+/i,'').replace(/\s*[&,]\s*$/,'').trim();
  if(L.phone){const pm2=L.phone.replace(/\(0\)/g,'').match(/\+?\d[\d\s\-().]{6,}\d/);if(pm2){let ph=pm2[0].replace(/[\s\-().]/g,'');if(ph.startsWith('00'))ph='+'+ph.slice(2);if(/^0[5-7]\d{8}$/.test(ph))ph='+212'+ph.slice(1);phone=ph;}}
  if(L.flight){const fm2=L.flight.match(/\b(?:[A-Z]{3}|[A-Z0-9]{2})\s?-?\s?\d{1,4}[A-Z]?\b/i);if(fm2)flight=fm2[0].replace(/[\s\-]/g,'').toUpperCase();}
  if(L.pax&&!/adult|child|enfant/i.test(text)){const pm3=L.pax.match(/\d{1,2}/);if(pm3)pax=pm3[0];}
  if(L.vehicle){const v=L.vehicle.replace(/\(.*?\)/g,'').replace(/^\s*\d+\s*x?\s+/i,'').replace(/_/g,' ').trim();if(v)vehicle=v;}
  else if(vehicle)vehicle=vehicle.replace(/^\s*\d+\s*x?\s+/i,'');
  let from=places[0]||'',to=places[1]||'';
  if(L.from)from=cleanPlace(L.from);if(L.to)to=cleanPlace(L.to);
  if(!L.from&&!L.to){const sm=text.replace(/\n/g,' ').match(/\b(?:depuis|from|du|de|von|desde|z)\s+(?:l['’]\s*)?(.{3,80}?)\s+(?:vers|to|jusqu['’]?[àa]|[àa]|nach|zum|zur|hasta|do)\s+(?:l['’]\s*)?(.{3,80}?)(?=\s*(?:[,.;!]|\bvol\b|\bflight\b|\bpour\b|\bfor\b|\bavec\b|\bwith\b|\bà\s+\d|\bat\s+\d|$))/i);
    if(sm&&(PLACE.test(sm[1])||PLACE.test(sm[2])||AIRPORT.test(sm[1]+sm[2]))){from=cleanPlace(sm[1]);to=cleanPlace(sm[2]);}}
  if(L.from&&!L.to&&places.length){to=places.find(p=>p!==from)||to;}
  if(L.to&&!L.from&&places.length){from=places.find(p=>p!==to)||from;}
  let type='excursion';
  if(AIRPORT.test(from)&&!AIRPORT.test(to))type='arrival';
  else if(AIRPORT.test(to))type='departure';
  else if(AIRPORT.test(from))type='arrival';
  if(type==='excursion'){
    const act=places.find(p=>EXC_WORDS.test(p));const hotel=places.find(p=>p!==act);
    const kwArr=/\b(arriv(?:al|als|[ée]e?s?)|ankunft|przylot|llegada|incoming|meet\s*(?:&|and)\s*greet|pick\s*up\s+(?:at|from)\s+(?:the\s+)?airport)\b|وصول/i.test(text);
    const kwDep=/\b(d[ée]part(?:ure)?s?|abflug|odlot|salida|outgoing|drop\s*(?:off)?\s+(?:at|to)\s+(?:the\s+)?airport|to\s+(?:the\s+)?airport|vers\s+l['’]?a[ée]roport)\b|مغادرة|ذهاب\s*(?:إلى|الى)\s*المطار/i.test(text);
    // index of the first line that mentions the airport, and of the first hotel/place line
    const li=lines.findIndex(l=>AIRPORT.test(l)&&!/^\s*(?:flight|vol|flug)\b/i.test(l));
    const firstPlace=places.find(p=>!AIRPORT.test(p))||'';
    const pi=firstPlace?lines.findIndex(l=>cleanLine(l).includes(firstPlace.split(',')[0])):-1;
    const AGA=li>=0?airportName(lines[li]):(root.AP_AIRPORT||'Aéroport');
    if(act&&!kwArr&&!kwDep&&li<0){to=act;from=hotel||'';}
    else if(kwArr&&!kwDep){type='arrival';from=AGA;to=firstPlace||to||from;if(to===AGA)to='';}
    else if(kwDep&&!kwArr){type='departure';from=firstPlace||from;to=AGA;}
    else if(li>=0){ // airport named somewhere: whichever comes first is the pickup
      if(pi>=0&&li<pi){type='arrival';from=AGA;to=firstPlace;}else{type='departure';from=firstPlace||from;to=AGA;}}
    else if(act){to=act;from=hotel||'';}
    else if(flight||firstPlace){type='departure';from=firstPlace||from;to=places[1]&&places[1]!==firstPlace?places[1]:AGA;}
  }
  {const head=lines.slice(0,2).join(' ');const hasAp=lines.some(l=>AIRPORT.test(l))||!!flight;
   if(/^\W*(?:excursion|tour|trip|circuit|activit[ée])\b/i.test(lines[0]||'')&&!hasAp&&type!=='excursion'){type='excursion';const ex=places.find(p=>EXC_WORDS.test(p))||lines[0].replace(/^\W*(?:excursion|tour|trip|circuit)\s*:?\s*/i,'').replace(/\s*[-–]\s*d[ée]part.*$/i,'');to=ex;from=places.find(p=>p!==ex&&!AIRPORT.test(p))||'';}
   else if(type==='arrival'&&/^\W*(?:departure|d[ée]part|abflug|odlot|salida|مغادرة)\b/i.test(head)&&!/^\W*(?:arrival|arriv[ée]e|ankunft|llegada|وصول)\b/i.test(head)){type='departure';const a=from;from=to||'';to=a;}
   else if(type==='departure'&&/^\W*(?:arrival|arriv[ée]e|ankunft|przylot|llegada|وصول)\b/i.test(head)&&!/d[ée]part/i.test(head)){type='arrival';const a=from;from=to||'';to=a;}}
  if(L.hotel){const h=cleanPlace(L.hotel);if(type==='arrival'&&(!to||AIRPORT.test(to)))to=h;else if(type==='departure'&&(!from||AIRPORT.test(from)))from=h;else if(type==='excursion'&&!from)from=h;}
  const fixAp=x=>/^a[ée]roport$/i.test(String(x||'').trim())?(root.AP_AIRPORT||'Aéroport'):x;from=fixAp(from);to=fixAp(to);
  const tidy=x=>String(x||'').replace(/^(?:h[oô]tel|accommodation)\s*:\s*/i,'').replace(/^(?:transfert?\s+(?:vers|to|à)|transfer\s+to)\s+/i,'').replace(/^.*?\b(?:staying\s+(?:at|in))\s+/i,'').replace(/^(?:on\s+)?(?:at|à)\s+/i,'').replace(/\s+(?:on|le|the)\s+(?:\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*(?:\s+\d{1,2})?\s*$/i,'').replace(/\s+(?:demain|tomorrow|today|aujourd['’]hui|day)\s*$/i,'').trim();
  from=tidy(from);to=tidy(to);
  from=from&&!IS_AP(from)?cleanPlace(from):from;to=to&&!IS_AP(to)&&type!=='excursion'?cleanPlace(to):to;
  if(type==='excursion')to=String(to||'').replace(/\s*[-–]\s*d[ée]part\b.*$/i,'').replace(/^(?:excursion|tour|trip)\s*:?\s+/i,'').replace(/\s+(?:excursion|tour|trip)$/i,'').trim();
  const KW=('AP_KEYWORD' in root)?root.AP_KEYWORD:/atlas\s*peaks/i;const isAP=KW?KW.test(raw):false;let price='';
  if(isAP){const CUR='(€|eur(?:os?)?|mad|dhs?|dirhams?|\\$|usd|£|gbp|zł|pln|chf)';
    const m=text.match(new RegExp('(?:price|prix|total|amount|montant|tarif|preis|cena|cost|co[uû]t|to\\s*pay|[àa]\\s*payer|cash|esp[eè]ces)\\s*[:=\\-]?\\s*'+CUR+'?\\s*(\\d[\\d\\s.,]*\\d|\\d)\\s*'+CUR+'?','i'))
      ||text.match(new RegExp('(\\d[\\d\\s.,]*\\d|\\d)\\s*'+CUR+'(?![a-z])','i'))
      ||text.match(new RegExp(CUR+'\\s*(\\d[\\d\\s.,]*\\d|\\d)','i'));
    if(m){const g=m.slice(1).filter(Boolean);const num=g.find(x=>/\d/.test(x));const cur=g.find(x=>!/\d/.test(x))||'';
      const C=cur.toLowerCase();const cc=/€|eur/.test(C)?'€':/mad|dh|dirham/.test(C)?'MAD':/\$|usd/.test(C)?'$':/£|gbp/.test(C)?'£':/zł|pln/.test(C)?'PLN':/chf/.test(C)?'CHF':'';
      if(num)price=(num.replace(/\s+/g,'')+(cc?' '+cc:'')).trim();}}
  vehicle=String(vehicle||'').replace(/\b\d{1,2}\s*(?:pax|passengers?|passagers?|personnes?|persons?|people)\b/gi,'').replace(/\s{2,}/g,' ').trim();
  let notes='';
  {const nl=text.match(/(?:^|\n)\W*(?:notes?|remarques?|comments?|commentaires?|special\s+requests?|demandes?\s+sp[ée]ciales?|info)\s*:\s*([^\n]{2,120})/i);if(nl)notes=nl[1].trim();}
  if(!notes){const m=text.match(/(?:^|\n)[^\n]{0,20}\b(?:baby\s*seats?|child\s*seats?|infant\s*seats?|booster(?:\s*seat)?|car\s*seat|si[eè]ges?\s*(?:b[ée]b[ée]|enfant|auto)|r[ée]hausseur|kindersitz|fotelik|wheel\s*chair|fauteuil\s*roulant|golf\s*bags?|surf\s*boards?|bikes?|v[ée]los?|extra\s+luggage|bagages?\s+suppl)\b[^\n]{0,30}/i);if(m)notes=m[0].trim();}
  const track=/\u27E6TT\u27E7|[\u{1F696}\u{1F695}]/u.test(raw)?'taxi':(/\u27E6TP\u27E7|\u{1F4F1}\s*\u{1F4F1}/u.test(raw)?'phone':'');
  return {type,date,time,from,to,client,phone,flight,pax,vehicle:vehicle.toUpperCase().replace(/[.,;:]+$/,''),notes,price,source:isAP?'atlas':'',track};
}
/* put each piece of information on its own line, even when a message is written all on one line */
const FIELD_LBL='(?:pick[\\s-]?up(?:\\s*(?:address|location|point|time|date))?|drop[\\s-]?off(?:\\s*(?:address|location|point))?|start\\s*address|end\\s*address|from|to|destination|date|time|heure|name|full\\s*name|client|guest|customer|phone(?:\\s*number)?|whats\\s*app|t[ée]l(?:[ée]phone)?|mobile|flight(?:\\s*(?:number|no))?|vol|vehicle|car|v[ée]hicule|passengers?|pax|persons|personnes|price|prix|total|montant|ref(?:erence)?|r[ée]f[ée]rence|nom|datum|uhrzeit|abholung|ziel|flug|telefon)';
function normalizeText(text){
  let t=String(text||'').replace(/\r/g,'').replace(/،/g,',');
  t=t.replace(/(?:\u{1F4F1}\uFE0F?[ \t]*){2,}/gu,'\n\u27E6TP\u27E7 ').replace(/(?:[\u{1F696}\u{1F695}]\uFE0F?[ \t]*)+/gu,'\n\u27E6TT\u27E7 ');
  // a label followed by ":" in the middle of a line starts a new line
  t=t.replace(new RegExp('([^\\n])[ \\t]*[,;|·•]?[ \\t]+(?=[*_~]*'+FIELD_LBL+'[*_~]*\\s*[:：])','gi'),'$1\n');
  // emoji markers used as field icons
  t=t.replace(/([^\n])[ \t]*(?=(?:📍|🏁|📅|🗓️?|🕘|🕐|🕒|🕓|🕔|🕕|🕖|🕗|🕙|🕚|🕛|⏰|⌚|👤|📱|📞|☎️?|🚘|🚗|🚐|🚙|👥|💰|💵|🏨|🛬|🛫)\uFE0F?)/gu,'$1\n');
  // separators
  t=t.replace(/[ \t]+(?:\||;|•|·)[ \t]+/g,'\n');
  // glue back label pieces that were cut ("End" + "Address:", "Date &" + "time:")
  t=t.replace(/(^|\n)([ \t]*(?:start|end|pick[\s-]?up|drop[\s-]?off|full|phone|flight|date\s*(?:&|and|et|\/)|arrival|departure)[ \t]*)\n/gi,'$1$2 ');
  // things that always start a new piece when a message is written on one line
  t=t.replace(/([^\n\s])[ \t]+(?=(?:\+|\b00)\d[\d \-().]{7,}\d)/g,'$1\n');                // phone number
  t=t.replace(/([^\n\s])[ \t]+(?=\b0[5-7](?:[ .\-]?\d{2}){4}\b)/g,'$1\n');
  t=t.replace(/([^\n])[ \t]+(?=\d{1,2}\s*(?:pax|passengers?|passagers?|persons?|personnes?|people|adults?|adultes?)\b)/gi,'$1\n');
  t=t.replace(/([^\n])[ \t]+(?=(?:flight|vol|flug)\s*(?:n[°o]\.?|number|nr)?\s*:?\s*[A-Z0-9]{2}\s?\d{2,4}\b)/gi,'$1\n');
  t=t.replace(/(\b(?:[01]?\d|2[0-3])[:hH][0-5]\d(?:\s*[AaPp]\.?[Mm]\.?)?)[ \t]+(?=[\p{L}])(?![AaPp]\.?[Mm]\b)/gu,'$1\n'); // after a time
  t=t.replace(/([^\n])[ \t]+(?=\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?,?[ \t]+(?:[01]?\d|2[0-3])[:hH][0-5]\d)/g,'$1\n'); // a date+time mid-line
  t=t.replace(/[ \t]*,[ \t]*(?=(?:Mr|Mrs|Ms|Miss|Mme|Mlle|M\.|Madame|Monsieur|Herr|Frau|Pan|Pani|Sr|Sra)\.?[ \t]+[A-Z])/g,'\n');
  // "… Airport AGA Emma Wilson" -> name on its own line
  t=t.replace(/(\b(?:AGA|RAK|CMN|TNG|FEZ|RBA|ESU|OZZ|airport|a[ée]roport|al massira|flughafen|lotnisko)\)?)[ \t]+([A-Z][\p{L}'’\-]+(?:[ \t]+[A-Z][\p{L}'’\-]+){1,2})[ \t]*(?=\n|$)/gu,'$1\n$2');
  // one line holding several bookings: break before each later date that comes with its own time
  t=t.split('\n').map(line=>{
    const re=/\b\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\b(?=[^\n]{0,25}?\b(?:[01]?\d|2[0-3])[:hH][0-5]\d)/g;const idx=[];let m;
    while((m=re.exec(line)))idx.push(m.index);
    if(idx.length<2)return line;
    let outL='',last=0;for(let i=1;i<idx.length;i++){outL+=line.slice(last,idx[i]).trim()+'\n';last=idx[i];}
    return outL+line.slice(last).trim();
  }).join('\n');
  return t;
}
function splitBookings(group,today){
  // inside a group, start a new booking at a line that brings a new date (or a booking keyword) once the current one is complete
  const lines=group.split('\n');const res=[];let cur=[];
  const complete=c=>{const x=c.join('\n');return !!findDate(x,today)&&!!findTime(c)&&(/\+?\d[\d\s\-().]{7,}\d/.test(x)||/h[oô]tel|airport|a[ée]roport|\b(?:AGA|RAK|CMN|TNG|FEZ|RBA|ESU|OZZ)\b|riad|name|client/i.test(x));};
  const hasPhone=c=>c.some(l=>/(?:\+|\b00)\d[\d\s\-().]{7,}\d|\b0[5-7](?:[\s.\-]?\d{2}){4}\b/.test(l));
  const hasPlace=c=>c.reduce((n,l)=>n+(PLACE.test(l)?(/→|->|=>|\bto\b|\bvers\b/i.test(l)?2:1):0),0)>=2; // both ends already known
  const placeStart=l=>PLACE.test(l)&&!/^\W*(?:phone|t[ée]l|whats|flight|vol|name|nom|client|pickup\s*(?:date|time)|date|time|heure)\b/i.test(l)&&!/(?:\+|\b00)\d{6,}/.test(l);
  const startsNew=l=>/^\s*\u27E6T[PT]\u27E7/.test(l)||/\b\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?\b/.test(l)||(/\d/.test(l)&&!/(?:\+|\b00)\d{6,}/.test(l)&&!PLACE.test(l)&&!/\b(?:boulevard|bd|avenue|av|rue|route|street|road|place|quartier|lot|n[°o])\b/i.test(l)&&!!findDate(l,today))||/^\W*(?:transfer|transfert|arrival|arriv[ée]e|departure|d[ée]part|excursion|booking|r[ée]servation|new\s+booking)\b/i.test(l);
  for(const l of lines){if(cur.length&&((startsNew(l)&&complete(cur))||(placeStart(l)&&complete(cur)&&hasPhone(cur)&&hasPlace(cur)))){const nx=lines.slice(lines.indexOf(l));res.push(cur);cur=[l];}else cur.push(l);}
  if(cur.length)res.push(cur);
  return res.map(c=>c.join('\n'));
}
function parseMessages(text,today){
  today=today||new Date();SENDERS=[];
  const out=[];
  splitBlocks.today=today;
  for(const blk of splitBlocks(text)){
    const day=blk.ref||today;
    const b=normalizeText(blk.t);
    // undated pastes: a blank line starts a new booking when both sides have their own time and phone
    const hasT=x=>/\b([01]?\d|2[0-3])\s?[:hH]\s?[0-5]\d\b|\b\d{1,2}\s?[ap]\.?m\b/i.test(x),hasP=x=>/(?:\+|\b00)\s?\d[\d\s\-().]{7,}\d|\b0[5-7](?:[\s.\-]?\d{2}){4}\b/.test(x);
    const dated=/\b\d{1,2}[\/.\-]\d{1,2}\b|\b\d{1,2}\s+[A-Za-zéû]{3,}\.?\s+\d{4}\b/.test(b);
    const segs=b.split(/\n\s*\n/);const groups=[];let cur='';
    for(const sg of segs){if(!sg.trim())continue;if(!dated&&cur&&hasT(cur)&&hasP(cur)&&hasT(sg)&&hasP(sg)){groups.push(cur);cur=sg;}else cur=cur?cur+'\n'+sg:sg;}
    if(cur)groups.push(cur);
    for(const g0 of groups){const g=g0.split('\n').filter(l=>l.trim()).join('\n');for(const s of splitBookings(g,day)){const r=parseBlock(s,day);if(r)out.push(r);}}
  }
  return out;
}
root.AtlasParser={parseMessages};
if(typeof module!=='undefined')module.exports={parseMessages};
})(typeof window!=='undefined'?window:globalThis);
