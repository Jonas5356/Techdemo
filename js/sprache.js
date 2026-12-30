'use strict';
/* Schritt 3 der Handlung, Daten und Abfragen: die Mitschrift fremder Sätze mit allen Fassungen, der Wortschatz des Handwörterbuchs
   und was Ostrowski sagt, nachdem man ihm eine falsche Übersetzung vorgehalten hat. Die Szenen stehen in js/ioann.js */
(() => {
  /* ---------- Sätze: Original → was wirklich gesagt wird ----------
     stimmt: Ostrowskis Fassung ist richtig. ehrlich: ist er einmal ertappt, übersetzt er diesen Satz richtig, die übrigen lässt er weg.
     von: Überschrift für Geschriebenes. dazu: was Ioann nach dem Vorlesen sagt oder tut */
  const Z = {}, IO = 'ioann', I = '', s = (o, wahr, q = {}) => { Z[o] = Object.assign({ o, wahr, lang: 'uk' }, q); }, pl = { lang: 'pl' }, HEFT = { lang: 'pl', von: 'Heft des alten Herrn' };
  // unterwegs
  s('Pociąg wraca jutro o szóstej rano. Jeżeli pan zmieni zdanie.', 'Der Zug fährt morgen um sechs Uhr früh zurück. Falls der Herr es sich anders überlegt.', pl);
  s('Dzień dobry. Pan do Hłybokiego? Pan Ostrowski czeka na pana od rana. Niech pan na siebie uważa.', 'Guten Tag. Der Herr will nach Hlyboke? Herr Ostrowski wartet seit der Früh auf Sie. Geben Sie auf sich acht.', pl);
  s('Ви до Глибокого, пане? Не їдьте туди. Там тепер не спить те, що мало б спати.', 'Nach Hlyboke, Herr? Fahren Sie nicht hin. Dort schläft jetzt nicht mehr, was schlafen sollte.');
  s('Мій син пішов у долину на заробітки, ще влітку. Не вернувся. Я щодня чекаю на потяг.', 'Mein Sohn ist im Sommer ins Tal gegangen, um Arbeit zu suchen. Er ist nicht zurückgekommen. Ich warte jeden Tag auf den Zug.');
  s('Там, у Глибокому, люди не пропадають. Їх просто більше не видно.', 'Dort in Hlyboke gehen die Leute nicht verloren. Man sieht sie nur nicht mehr.');
  s('НЕ БУДІТЬ.', 'Nicht wecken.', { von: 'Kundmachung am Bahnhof', dazu: [[IO, 'Das habe ich geschrieben. Im Juli. Es war weit zu gehen.']] });
  // Dorf
  s('Пан надовго до нас?', 'Bleibt der Herr lange bei uns?');
  s('Вітаємо вас, вельможний пане. Хліб-сіль.', 'Seien Sie gegrüßt, gnädiger Herr. Brot und Salz.', { stimmt: 1 });
  s('Як спалося, пане? Ви нічого не чули?', 'Wie haben Sie geschlafen, Herr? Haben Sie nichts gehört?');
  s('Дев’ятий пан. Дай Боже, останній.', 'Der neunte Herr. Gebe Gott, der letzte.');
  s('Пане, не лишайте на ніч вікна відчиненим. І не озивайтеся, як вас покличуть на ім’я. Старий пан озвався.', 'Herr, lassen Sie nachts das Fenster nicht offen. Und antworten Sie nicht, wenn man Sie beim Namen ruft. Der alte Herr hat geantwortet.');
  s('Хто кличе вночі, той не кличе. Він лиш вчиться говорити.', 'Wer in der Nacht ruft, der ruft nicht. Er lernt erst sprechen.');
  s('Вчора він уже сказав ваше ім’я.', 'Gestern hat er Ihren Namen schon gesagt.');
  s('Пане… не ходіть уночі.', 'Herr … gehen Sie nachts nicht hinaus.');
  s('Він росте, пане.', 'Er wächst, Herr. Der Acker.');
  s('Беріть воду звідси, пане. З потоку не пийте.', 'Nehmen Sie das Wasser von hier, Herr. Aus dem Bach trinken Sie nicht.', { ehrlich: 1 });
  s('Їх не кличуть. Вони самі йдуть.', 'Man ruft sie nicht. Sie gehen von selbst.');
  s('До ранку змелеться.', 'Bis zum Morgen ist es gemahlen.');
  s('Церква замкнена. До неділі.', 'Die Kirche ist zu. Bis Sonntag.', { stimmt: 1 });
  s('Пан? Чи ви?', 'Der Herr? Oder Sie?', { dazu: [[IO, 'Er fragt, ob das zwei sind.']] });
  s('Тихо. Не будіть його.', 'Leise. Wecken Sie ihn nicht.');
  s('Ви таки прийшли.', 'Sie sind also doch gekommen.');
  s('Все залізо йде на двері. На коней уже не стає.', 'Das ganze Eisen geht in die Türen. Für die Pferde reicht es nicht mehr.');
  s('Самі двері не втримають. Треба пана.', 'Die Türen allein halten nicht. Es braucht einen Herrn.');
  s('Не відповідайте.', 'Antworten Sie nicht.');
  s('Скільки коштує потяг до Відня, пане?', 'Was kostet der Zug nach Wien, Herr?', { ehrlich: 1 });
  s('Ще трохи, пане. Нас не шукають.', 'Noch ein wenig, Herr. Uns sucht niemand.', { ehrlich: 1 });
  s('До Покрови три тижні. Тоді весілля.', 'Bis Mariä Schutz sind es drei Wochen. Dann ist Hochzeit.', { ehrlich: 1 });
  s('Ще сорок днів за батьків борг. Потім я вільний.', 'Noch vierzig Tage für die Schuld meines Vaters. Dann bin ich frei.');
  s('Це мій город, пане. Камінь стояв там.', 'Das ist mein Garten, Herr. Der Stein ist dort gestanden.', { ehrlich: 1 });
  s('Камінь стоїть, де стоїть.', 'Der Stein steht, wo er steht.', { ehrlich: 1 });
  s('Чотирнадцять. Завжди чотирнадцять.', 'Vierzehn. Immer vierzehn.', { dazu: [[I, 'Ioann nickt, bevor er mit dem Übersetzen fertig ist.']] });
  s('Його звали Юрко. Йому було двадцять.', 'Er hat Jurko geheißen. Er war zwanzig.', { dazu: () => [[IO, G.flag('io_1851') ? 'Ja. Er ist neben mir gegangen.' : 'Ja. Ich habe ihn gekannt. Er hat gut gesungen.']] });
  s('Купіть, пане. Добрий годинник. Не мій.', 'Kaufen Sie, Herr. Eine gute Uhr. Nicht meine.', { ehrlich: 1 });
  s('Удень двадцять п’ять. Уночі двадцять три.', 'Bei Tag fünfundzwanzig. In der Nacht dreiundzwanzig.');
  s('Рахуйте зі мною, пане.', 'Zählen Sie mit mir, Herr.');
  // Schloss
  s('Пан управитель чекає внизу, вельможний пане.', 'Der Herr Verwalter wartet unten, gnädiger Herr.');
  s('Пане, не сідайте там, де він сидів.', 'Herr, setzen Sie sich nicht dorthin, wo er gesessen ist.');
  s('Тихше, пане. Він ще спить.', 'Leiser, Herr. Er schläft noch.');
  s('На скількох накривати, пане?', 'Für wie viele soll ich decken, Herr?', { ehrlich: 1 });
  s('Не знімайте полотна, пане. Там сидять.', 'Nehmen Sie die Tücher nicht ab, Herr. Da sitzt jemand.');
  s('Чотирнадцять тарілок. Щовечора чотирнадцять.', 'Vierzehn Teller. Jeden Abend vierzehn.');
  // Geschrieben
  s('Kopią. Nie ja.', 'Sie graben. Nicht ich.', HEFT); s('Dolina rośnie.', 'Das Tal wächst.', HEFT);
  s('Kto im pokazał drogę?', 'Wer hat ihnen den Weg gezeigt?', { ...HEFT, dazu: [[IO, 'Da fragt einer nicht nach einem Weg. Er fragt nach einem Mann.']] });
  s('Kto będzie mierzył po mnie?', 'Wer wird nach mir messen?', { ...HEFT, dazu: S => S.mess ? [[I, 'Ioann sieht auf die Messkette, die aus Ihrer Tasche hängt.']] : [] });
  s('Nie mówić.', 'Nicht aussprechen.', { lang: 'pl', von: 'Am Rand des Wörterbuchs', dazu: [[I, 'Er streicht mit dem Daumen über seine eigenen Kalkfinger.'], [IO, 'Daran hat er sich gehalten. Bis zum Juni.']] });
  G.SAETZE = Z; G.neuerSatz = s;
  G.satz = o => Z[o.replace(/^„|“$/g, '')];

  /* ---------- Mitschrift: jeder dieser Sätze kommt beim ersten Hören ins Notizbuch, dazu die Fassung dessen, der übersetzt ---------- */
  const hefte = S => { if (S.flags.heft) for (const o in Z) if (Z[o].von === HEFT.von) G.mitschreiben(S, I, o); if (S.flags['view:woerterbuch']) G.mitschreiben(S, I, 'Nie mówić.'); };
  G.mitschreiben = (S, wer, o, von, text) => { const q = G.satz(o); if (!q) return; S.schrift = S.schrift || {}; const e = S.schrift[q.o] = S.schrift[q.o] || { nr: Object.keys(S.schrift).length, wer: wer || '', tag: S.day, f: {} }; if (von && text && (!e.f[von] || e.f[von] === '-')) e.f[von] = text; else if (von === 'ostrowski' && text && text !== '-' && text !== e.f.ostrowski) e.f.spaeter = text; };
  // Paraskas Warnung bei der Ankunft hat jeder gehört, auch in älteren Spielständen
  G.nachtragen = S => { if (S.flags.im_dorf && S.flags['trig:ankunft_dorf']) G.mitschreiben(S, 'paraska', 'Пане, не лишайте на ніч вікна відчиненим. І не озивайтеся, як вас покличуть на ім’я. Старий пан озвався.', 'ostrowski', 'Sie sagt, Sie sind willkommen.'); hefte(S); };
  const kopf = e => Z[e.o].von || G.NAMES[e.wer] || 'Unbekannt';
  G.schriften = S => Object.entries(S.schrift || {}).filter(([o]) => Z[o]).map(([o, e]) => ({ o, ...e })).sort((a, b) => a.nr - b.nr);
  // nach Sprechern geordnet: [Überschrift, Sätze], wer zuletzt gesprochen hat, steht vorn
  G.gruppen = (S, wenn = () => true) => { const m = new Map(); for (const e of G.schriften(S).filter(wenn)) { const k = kopf(e); m.set(k, [...(m.get(k) || []), e]); } return [...m].reverse(); };

  /* ---------- Ostrowski, sobald er ertappt ist: Harmloses übersetzt er, das andere lässt er weg ---------- */
  const WEG = ['Das war nicht für Sie bestimmt.', 'Nichts, was ins Gutachten gehört.', 'Das möchte ich nicht übersetzen.'];
  G.uebersetzt = (o, by, text) => { const q = G.satz(o); if (by !== 'ostrowski' || !q) return { text }; if (G.flag('gestanden')) return { text: q.wahr }; if (!G.flag('os_ertappt') || q.stimmt) return { text }; return q.ehrlich ? { text: q.wahr } : { text: WEG[q.o.length % 3], weg: true }; };

  /* ---------- Handwörterbuch: Stichwort, Bedeutung, Formen. Ohne Bedeutung: durchgestrichen ---------- */
  const W = {}, F = {}; for (const z of `вони|sie|їх;ніч|Nacht|ночі;вночі|nachts|уночі;удень|bei Tag;вікно|Fenster|вікна;ім’я|Name;пан|Herr|пане пана;старий|alt;хто|wer;говорити|sprechen;вчитися|lernen|вчиться;воду|Wasser|вода води;потік|Bach|потоку;пити|trinken|пийте;церква|Kirche|церкву;замкнений|versperrt|замкнена;неділя|Sonntag|неділі;залізо|Eisen;двері|Tür;кінь|Pferd|коней;дев’ятий|der neunte;останній|der letzte;Бог|Gott|Боже;вчора|gestern;сказати|sagen|сказав;сам|selbst|самі;іти|gehen|йшов підуть йде йдуть йдемо;ходити|gehen|ходіть;прийти|kommen|прийшли;ранок|Morgen|ранку;молоти|mahlen|змелеться;треба|man braucht;потяг|Zug;коштувати|kosten|коштує;Відень|Wien|Відня;весілля|Hochzeit;тиждень|Woche|тижні;три|drei;сорок|vierzig;день|Tag|днів;щодня|jeden Tag;борг|Schuld;вільний|frei;город|Garten;камінь|Stein;стояти|stehen|стояв стоїть;чотирнадцять|vierzehn;завжди|immer;звати|heißen|звали;двадцять|zwanzig;п’ять|fünf;купити|kaufen|купіть;годинник|Uhr;добрий|gut;мій|mein;син|Sohn;долина|Tal|долину;люди|Leute;спати|schlafen|спи спимо спить сплять спалося;чути|hören|чули чую;не|nicht;рости|wachsen|росте;рахувати|zählen|рахуйте;полотно|Tuch|полотна;сидіти|sitzen|сидять сидів;сідати|sich setzen|сідайте;тарілка|Teller|тарілок;щовечора|jeden Abend;накривати|decken;тихо|leise|тихше;чекати|warten|чекаю чекає;шукати|suchen|шукають;хліб|Brot;сіль|Salz;тримати|halten|втримають;там|dort;ще|noch;знайти|finden|знайшов;гора|Berg|горою;вісім|acht;чотири|vier;нести|tragen;ховати|verstecken|сховай;дурень|Narr|дурню;час|Zeit|часу;брати|nehmen|бере беруть;дякувати|danken|дякую;цілий|ganz;лишатися|bleiben|лишається лишіться;знову|wieder;приходити|kommen|приходьте;тут|hier;поруч|daneben;готовий|bereit|готова;данина|Abgabe;тоді|dann;новий|neu;малий|klein;рука|Hand|руку;подати|geben|подав;дев’ять|neun;рік|Jahr|років;замикати|zusperren|замикаю;теплий|warm;стукати|klopfen|стукай;тепер|jetzt;рушити|anrühren|руш;свічка|Kerze;кликати||кличе кличуть покличуть;озиватися||озивайтеся озвався;відповідати||відповідайте;будити||будіть;внизу|`.split(';')) { const [k, de, f = ''] = z.split('|'); W[k] = { de, formen: [k, ...f.split(' ').filter(Boolean)] }; for (const x of W[k].formen) F[x.toLowerCase()] = k; }
  G.WORTSCHATZ = W;
  const worte = o => [...new Set((o.toLowerCase().match(/[\p{L}’]+/gu) || []).map(w => F[w]).filter(Boolean))];
  G.nachschlagen = o => { const k = worte(o); return { gefunden: k.filter(w => W[w].de), gestrichen: k.filter(w => !W[w].de) }; };
  G.gestrichenIn = o => (o.match(/[\p{L}’]+/gu) || []).filter(w => F[w.toLowerCase()] && !W[F[w.toLowerCase()]].de);
  G.formen = w => W[w] ? W[w].formen : [w];
})();
