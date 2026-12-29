'use strict';
/* ======================= FACHBEGRIFFE: überall antippbar, Erklärung im Pop-up ======================= */
/* Jeder Begriff: Suchmuster je Sprache (erstes Vorkommen pro Karte wird markiert), Titel, Erklärung, „So nutzt die App das“, passende Wissenseinträge. */
const GLOSS = [
  {
    id: 'rpe',
    p: { de: 'RPE', en: 'RPE', ru: 'RPE' },
    t: { de: 'RPE – wie hart war es?', en: 'RPE – how hard was it?', ru: 'RPE — насколько было тяжело?' },
    d: {
      de: 'Rating of Perceived Exertion: dein Anstrengungsgefühl von 1 bis 10. Beim Satz heißt RPE 8: noch etwa 2 saubere Wiederholungen wären gegangen, RPE 10: keine mehr.',
      en: 'Rating of Perceived Exertion: how hard it felt from 1 to 10. For a set, RPE 8 means about 2 more clean reps were possible, RPE 10 means none.',
      ru: 'Шкала субъективной нагрузки от 1 до 10. В подходе RPE 8 значит, что в запасе оставалось ещё примерно 2 чистых повторения, RPE 10 — ни одного.'
    },
    a: {
      de: 'Die App schlägt Gewichte so vor, dass du die Ziel-RPE triffst, und passt sie nach deinen Einträgen an.',
      en: 'The app suggests weights to hit the target RPE and adjusts them based on what you log.',
      ru: 'Приложение подбирает вес под целевой RPE и корректирует его по твоим записям.'
    },
    ev: ['PER-106', 'PER-107']
  },
  {
    id: 'rir',
    p: { de: 'RIR', en: 'RIR', ru: 'RIR' },
    t: { de: 'RIR – Wiederholungen im Tank', en: 'RIR – reps in reserve', ru: 'RIR — повторения в запасе' },
    d: {
      de: 'Reps in Reserve: wie viele Wiederholungen du noch geschafft hättest. RIR 2 entspricht RPE 8.',
      en: 'Reps in reserve: how many more reps you could have done. RIR 2 equals RPE 8.',
      ru: 'Сколько повторений у тебя ещё оставалось в запасе. RIR 2 соответствует RPE 8.'
    },
    ev: ['HYP-103', 'PER-107']
  },
  {
    id: 'srpe',
    p: { de: 'Session-RPE', en: 'Session RPE', ru: 'RPE тренировки' },
    t: { de: 'Session-RPE', en: 'Session RPE', ru: 'RPE тренировки' },
    d: {
      de: 'Wie anstrengend die ganze Einheit war, gefragt etwa 30 Minuten danach, von 0 bis 10. Mal die Dauer in Minuten ergibt die Belastung.',
      en: 'How hard the whole session felt, asked about 30 minutes afterwards, from 0 to 10. Multiplied by the minutes it gives the load.',
      ru: 'Насколько тяжёлой была вся тренировка: оценка примерно через 30 минут после неё, от 0 до 10. Умноженная на минуты, она даёт нагрузку.'
    },
    ev: ['LOD-107']
  },
  {
    id: 'load',
    p: { de: 'Belastung', en: 'Load', ru: 'Нагрузка|нагрузка' },
    t: { de: 'Belastung', en: 'Training load', ru: 'Нагрузка' },
    d: {
      de: 'Minuten × Session-RPE. 60 Minuten bei RPE 7 sind 420. So lassen sich Kraft, Lauf und Fußball auf eine Zahl bringen.',
      en: 'Minutes × session RPE. 60 minutes at RPE 7 is 420. This puts strength, running and football on one scale.',
      ru: 'Минуты × RPE тренировки. 60 минут при RPE 7 — это 420. Так силовые, бег и футбол сводятся к одной цифре.'
    },
    a: {
      de: 'Steigt die Wochenbelastung sprunghaft, schlägt der Check-in vor, etwas Tempo herauszunehmen.',
      en: 'If weekly load jumps, the check-in suggests easing off.',
      ru: 'Если недельная нагрузка резко растёт, чек-ин предложит сбавить темп.'
    },
    ev: ['LOD-107', 'LOD-109']
  },
  {
    id: 'mono',
    p: { de: 'Monotonie', en: 'Monotony', ru: 'Монотонность|монотонность' },
    t: { de: 'Monotonie', en: 'Monotony', ru: 'Монотонность' },
    d: {
      de: 'Wie gleichförmig deine Tage sind: Mittelwert der Tagesbelastung geteilt durch ihre Streuung. Über 2 heißt: kaum leichte Tage, das Überlastungsrisiko steigt.',
      en: 'How uniform your days are: mean daily load divided by its spread. Above 2 means hardly any easy days, and overload risk rises.',
      ru: 'Насколько однообразны твои дни: средняя дневная нагрузка, делённая на её разброс. Выше 2 значит: лёгких дней почти нет, риск перегрузки растёт.'
    },
    ev: ['LOD-108']
  },
  {
    id: 'strain',
    p: { de: 'Strain', en: 'Strain', ru: 'Индекс нагрузки \\(Strain\\)|Strain' },
    t: { de: 'Strain', en: 'Strain', ru: 'Индекс нагрузки (Strain)' },
    d: {
      de: 'Wochenbelastung × Monotonie. Hoch, wenn du viel und gleichförmig trainierst. Nach Foster ein Warnsignal für Infekte und Übertraining.',
      en: 'Weekly load × monotony. High when you train a lot and uniformly. Foster saw it as a warning sign for illness and overtraining.',
      ru: 'Недельная нагрузка × монотонность. Высокая, если тренируешься много и однообразно. По Фостеру это сигнал риска инфекций и перетренированности.'
    },
    ev: ['LOD-108']
  },
  {
    id: 'acwr',
    p: { de: 'ACWR', en: 'ACWR', ru: 'ACWR' },
    t: { de: 'ACWR – akut zu chronisch', en: 'ACWR – acute to chronic', ru: 'ACWR — острая к хронической' },
    d: {
      de: 'Belastung der letzten 7 Tage geteilt durch den Wochenschnitt der letzten 28 Tage. 0,8–1,3 gilt oft als sicherer Bereich. Das Konzept ist umstritten und braucht mindestens 4 Wochen Daten.',
      en: 'Load of the last 7 days divided by the weekly average of the last 28 days. 0.8–1.3 is often called the safe range. The concept is disputed and needs at least 4 weeks of data.',
      ru: 'Нагрузка за 7 дней, делённая на среднюю недельную за 28 дней. Диапазон 0,8–1,3 часто считают безопасным. Концепция спорная и требует минимум 4 недели данных.'
    },
    ev: ['LOD-109', 'LOD-110', 'LOD-111']
  },
  {
    id: 'acute',
    p: { de: 'Akute Belastung', en: 'Acute load', ru: 'Острая нагрузка' },
    t: { de: 'Akute Belastung', en: 'Acute load', ru: 'Острая нагрузка' },
    d: {
      de: 'Summe deiner Belastung der letzten 7 Tage. Sie zeigt, wie müde du gerade sein dürftest.',
      en: 'Sum of your load over the last 7 days. It shows how fatigued you are likely to be right now.',
      ru: 'Сумма нагрузки за последние 7 дней. Показывает, какая у тебя сейчас, скорее всего, усталость.'
    },
    ev: ['LOD-109']
  },
  {
    id: 'chronic',
    p: { de: 'Chronische Belastung', en: 'Chronic load', ru: 'Хроническая нагрузка' },
    t: { de: 'Chronische Belastung', en: 'Chronic load', ru: 'Хроническая нагрузка' },
    d: {
      de: 'Deine durchschnittliche Wochenbelastung über 28 Tage. Sie steht für deine Fitness: was du gewohnt bist.',
      en: 'Your average weekly load over 28 days. It stands for your fitness: what you are used to.',
      ru: 'Средняя недельная нагрузка за 28 дней. Отражает твою форму: привычный для тебя уровень.'
    },
    ev: ['LOD-109']
  },
  {
    id: 'e1rm',
    p: { de: 'e1RM', en: 'e1RM', ru: 'e1RM|e1ПМ' },
    t: { de: 'e1RM – geschätztes Maximum', en: 'e1RM – estimated max', ru: 'e1RM — расчётный максимум' },
    d: {
      de: 'Das Gewicht, das du einmal schaffen würdest, geschätzt aus einem schweren Satz (Epley-Formel mit RPE-Korrektur). So siehst du Fortschritt, ohne Maximalversuche.',
      en: 'The weight you could lift once, estimated from a hard set (Epley formula with RPE correction). You see progress without max attempts.',
      ru: 'Вес, который у тебя получилось бы поднять один раз, рассчитанный по тяжёлому подходу (формула Эпли с поправкой на RPE). Прогресс виден без проходок на максимум.'
    },
    ev: ['KRA-116']
  },
  {
    id: 'hrv',
    p: { de: 'HRV', en: 'HRV', ru: 'ВСР|HRV' },
    t: { de: 'HRV – Herzfrequenzvariabilität', en: 'HRV – heart rate variability', ru: 'ВСР — вариабельность сердечного ритма' },
    d: {
      de: 'Wie unterschiedlich die Abstände zwischen deinen Herzschlägen sind, meist nachts gemessen. Liegt sie deutlich unter deinem 7-Tage-Schnitt, ist dein Körper oft noch im Stress.',
      en: 'How much the gaps between heartbeats vary, usually measured at night. Clearly below your 7-day average often means your body is still stressed.',
      ru: 'Насколько различаются интервалы между ударами сердца, обычно ночью. Если ВСР заметно ниже твоего среднего за 7 дней, организм часто ещё в стрессе.'
    },
    ev: ['LOD-101', 'LOD-103']
  },
  {
    id: 'rhr',
    p: { de: 'Ruhepuls-Basis|Ruhepuls', en: 'Resting HR baseline|Resting HR', ru: 'База пульса покоя|Пульс покоя|пульс покоя' },
    t: { de: 'Ruhepuls', en: 'Resting heart rate', ru: 'Пульс покоя' },
    d: {
      de: 'Dein Puls in völliger Ruhe, am besten morgens oder nachts. Die Basis ist dein Median der letzten Wochen. Einige Schläge darüber können Müdigkeit, Infekt oder schlechten Schlaf anzeigen, allein ist er aber kein sicheres Signal.',
      en: 'Your pulse at complete rest, ideally in the morning or at night. The baseline is your median over recent weeks. A few beats above it can mean fatigue, illness or poor sleep, but on its own it is not a reliable signal.',
      ru: 'Пульс в полном покое, лучше утром или ночью. База — твоя медиана за последние недели. Несколько ударов выше могут говорить об усталости, болезни или плохом сне, но сам по себе это ненадёжный сигнал.'
    },
    ev: ['LOD-104', 'LOD-105']
  },
  {
    id: 'hfmax',
    p: { de: 'HFmax|Maximalpuls', en: 'HRmax|Max heart rate', ru: 'ЧССмакс|Максимальный пульс' },
    t: { de: 'HFmax – maximale Herzfrequenz', en: 'HRmax – maximum heart rate', ru: 'ЧССмакс — максимальный пульс' },
    d: {
      de: 'Der höchste Puls, den du erreichen kannst. Geschätzt mit 208 − 0,7 × Alter (Tanaka). Hat deine Uhr schon einen höheren Wert gemessen, nimm den.',
      en: 'The highest heart rate you can reach. Estimated as 208 − 0.7 × age (Tanaka). If your watch has measured higher, use that.',
      ru: 'Самый высокий пульс, которого ты можешь достичь. Оценка: 208 − 0,7 × возраст (Танака). Если часы уже фиксировали больше, бери это значение.'
    },
    ev: ['CAR-110']
  },
  {
    id: 'z2',
    p: { de: 'Zone 2|Z2', en: 'Zone 2|Z2', ru: 'Зона 2|зоне 2|Z2' },
    t: { de: 'Zone 2', en: 'Zone 2', ru: 'Зона 2' },
    d: {
      de: 'Lockeres Ausdauertraining, bei dem du noch in ganzen Sätzen sprechen kannst, etwa 60–70 % der HFmax. Baut die Grundlagenausdauer auf und ermüdet kaum.',
      en: 'Easy endurance work where you can still speak in full sentences, about 60–70 % of HRmax. Builds your aerobic base with little fatigue.',
      ru: 'Лёгкая аэробная работа, при которой ты ещё можешь говорить целыми предложениями, примерно 60–70 % ЧССмакс. Развивает базовую выносливость почти без утомления.'
    },
    ev: ['CAR-101', 'CAR-102', 'CAR-109']
  },
  {
    id: 'hiit',
    p: { de: 'HIIT', en: 'HIIT', ru: 'HIIT' },
    t: { de: 'HIIT', en: 'HIIT', ru: 'HIIT' },
    d: {
      de: 'Hochintensives Intervalltraining: harte Abschnitte über 85–90 % der HFmax mit Pausen dazwischen, zum Beispiel 4 × 4 Minuten. Der stärkste Reiz für die VO2max.',
      en: 'High-intensity interval training: hard bouts above 85–90 % of HRmax with rests in between, for example 4 × 4 minutes. The strongest stimulus for VO2max.',
      ru: 'Высокоинтенсивные интервалы: тяжёлые отрезки выше 85–90 % ЧССмакс с отдыхом между ними, например 4 × 4 минуты. Самый сильный стимул для МПК.'
    },
    ev: ['CAR-103', 'CAR-104']
  },
  {
    id: 'vo2',
    p: { de: 'VO₂max|VO2max', en: 'VO₂max|VO2max', ru: 'VO₂max|VO2max|МПК' },
    t: { de: 'VO₂max', en: 'VO₂max', ru: 'VO₂max (МПК)' },
    d: {
      de: 'Wie viel Sauerstoff dein Körper pro Minute und Kilo maximal verwerten kann. Einer der stärksten Marker für Ausdauer und Lebenserwartung.',
      en: 'The maximum oxygen your body can use per minute and kilo. One of the strongest markers of endurance and life expectancy.',
      ru: 'Максимум кислорода, который организм усваивает в минуту на килограмм веса. Один из сильнейших маркеров выносливости и продолжительности жизни.'
    },
    ev: ['CAR-115', 'CAR-103']
  },
  {
    id: 'trend',
    p: { de: 'Trendgewicht', en: 'Trend weight', ru: 'Трендовый вес|трендового веса|трендовый вес' },
    t: { de: 'Trendgewicht', en: 'Trend weight', ru: 'Трендовый вес' },
    d: {
      de: 'Ein geglätteter Mittelwert deiner Wiegungen. Wasser, Salz und Essen lassen die Waage täglich um 1–2 kg schwanken, der Trend zeigt, wohin es wirklich geht.',
      en: 'A smoothed average of your weigh-ins. Water, salt and food move the scale by 1–2 kg a day; the trend shows where things are really heading.',
      ru: 'Сглаженное среднее твоих взвешиваний. Вода, соль и еда меняют показания весов на 1–2 кг в день, а тренд показывает реальное направление.'
    },
    ev: ['NRG-106']
  },
  {
    id: 'tdee',
    p: { de: 'Bedarf', en: 'Expenditure', ru: 'Расход|расход' },
    t: { de: 'Bedarf (Kalorienverbrauch)', en: 'Expenditure (TDEE)', ru: 'Расход калорий' },
    d: {
      de: 'Wie viele Kalorien du am Tag wirklich verbrauchst, inklusive Training und Alltag. Die App berechnet ihn aus deinem Essen und deinem Gewichtstrend, nicht aus der Uhr.',
      en: 'How many calories you really burn per day, including training and daily life. The app calculates it from your food log and weight trend, not from the watch.',
      ru: 'Сколько калорий ты реально тратишь в день вместе с тренировками и бытом. Приложение считает это по питанию и тренду веса, а не по часам.'
    },
    ev: ['NRG-104', 'NRG-101']
  },
  {
    id: 'deload',
    p: { de: 'Deload', en: 'Deload', ru: 'Разгрузка|разгрузка|разгрузкой' },
    t: { de: 'Deload', en: 'Deload', ru: 'Разгрузка' },
    d: {
      de: 'Eine leichtere Woche mit etwa halb so vielen Sätzen und geringerer Anstrengung. Ermüdung baut sich ab, die Form bleibt.',
      en: 'An easier week with about half the sets and lower effort. Fatigue drops while fitness stays.',
      ru: 'Облегчённая неделя: примерно вдвое меньше подходов и ниже усилие. Усталость уходит, форма остаётся.'
    },
    ev: ['PER-112', 'PER-113']
  },
  {
    id: 'ss',
    p: { de: 'Superset|Supersatz|Triple-Set', en: 'Superset|Triple set', ru: 'Суперсет|Трисет' },
    t: { de: 'Superset', en: 'Superset', ru: 'Суперсет' },
    d: {
      de: 'Zwei (oder drei) Übungen im Wechsel ohne Pause, erst danach Satzpause. Spart Zeit und bringt bei passenden Muskelpaaren etwa gleiche Ergebnisse.',
      en: 'Two (or three) exercises back to back without rest, then a rest. Saves time and gives similar results with suitable muscle pairings.',
      ru: 'Два (или три) упражнения подряд без отдыха, отдых только после круга. Экономит время и при правильном подборе мышц даёт примерно тот же результат.'
    },
    ev: ['HYP-114', 'HYP-109']
  },
  {
    id: 'fill',
    p: { de: 'Füllsatz', en: 'Filler set', ru: 'Подход в паузе|подход в паузе' },
    t: { de: 'Füllsatz', en: 'Filler set', ru: 'Подход в паузе' },
    d: {
      de: 'Eine leichte Übung, die du in der Satzpause einer schweren Übung machst, zum Beispiel Seitheben zwischen Kniebeugen. Die Pause der Hauptübung läuft weiter.',
      en: 'A light exercise done during the rest of a heavy one, for example lateral raises between squats. The main rest keeps running.',
      ru: 'Лёгкое упражнение в паузе тяжёлого, например махи в стороны между приседаниями. Отдых основного упражнения продолжается.'
    },
    ev: ['HYP-114']
  },
  {
    id: 'amrap',
    p: { de: 'AMRAP', en: 'AMRAP', ru: 'AMRAP' },
    t: { de: 'AMRAP', en: 'AMRAP', ru: 'AMRAP' },
    d: {
      de: 'As many reps as possible: so viele saubere Wiederholungen wie möglich. Zeigt, ob das Gewicht steigen kann.',
      en: 'As many reps as possible with clean form. Shows whether the weight can go up.',
      ru: 'Максимум чистых повторений. Показывает, можно ли повышать вес.'
    }
  },
  {
    id: 'ready',
    p: { de: 'Bereitschaft', en: 'Readiness', ru: 'Готовность|готовность' },
    t: { de: 'Bereitschaft', en: 'Readiness', ru: 'Готовность' },
    d: {
      de: 'Wie gut du heute erholt bist, aus Schlaf (30 %), Ruhepuls (25 %), HRV (20 %) und deinem Gefühl (25 %). Fehlt ein Wert, zählen die anderen mehr.',
      en: 'How recovered you are today, from sleep (30 %), resting HR (25 %), HRV (20 %) and how you feel (25 %). Missing values are made up by the others.',
      ru: 'Насколько тело сегодня восстановилось: сон (30 %), пульс покоя (25 %), ВСР (20 %) и самочувствие (25 %). Если чего-то нет, остальное весит больше.'
    },
    ev: ['LOD-112', 'LOD-104']
  },
  {
    id: 'debt',
    p: { de: 'Schlafschuld', en: 'Sleep debt', ru: 'Недосып|недосып' },
    t: { de: 'Schlafschuld', en: 'Sleep debt', ru: 'Недосып' },
    d: {
      de: 'Wie viel Schlaf dir in den letzten 7 Nächten gegenüber deinem Bedarf gefehlt hat. Schon wenige Nächte mit zu wenig Schlaf senken Kraft und Erholung.',
      en: 'How much sleep you missed over the last 7 nights compared with your need. Even a few short nights reduce strength and recovery.',
      ru: 'Сколько сна тебе не хватило за 7 ночей относительно твоей нормы. Даже несколько коротких ночей снижают силу и восстановление.'
    },
    ev: ['REG-101', 'REG-103']
  },
  {
    id: 'vol',
    p: { de: 'Volumen', en: 'Volume', ru: 'Объём|объём' },
    t: { de: 'Volumen', en: 'Volume', ru: 'Объём' },
    d: {
      de: 'Harte Sätze pro Muskel und Woche, also Sätze nahe am Muskelversagen. Für Muskelaufbau sind etwa 10–20 sinnvoll, mehr bringt weniger dazu.',
      en: 'Hard sets per muscle per week, meaning sets close to failure. About 10–20 make sense for muscle growth; more gives diminishing returns.',
      ru: 'Тяжёлые подходы на мышцу в неделю, то есть подходы близко к отказу. Для роста мышц разумно около 10–20, больше даёт всё меньшую отдачу.'
    },
    ev: ['HYP-101', 'HYP-102']
  },
  {
    id: 'deficit',
    p: { de: 'Kaloriendefizit|Defizit', en: 'Calorie deficit|deficit', ru: 'дефицит калорий|дефиците|дефицит' },
    t: { de: 'Kaloriendefizit', en: 'Calorie deficit', ru: 'Дефицит калорий' },
    d: {
      de: 'Du isst weniger, als du verbrauchst. 0,5–1 % des Körpergewichts pro Woche abzunehmen schützt am besten die Muskeln.',
      en: 'You eat less than you burn. Losing 0.5–1 % of body weight per week best protects muscle.',
      ru: 'Ты ешь меньше, чем тратишь. Снижение на 0,5–1 % массы тела в неделю лучше всего сохраняет мышцы.'
    },
    ev: ['FAT-101', 'FAT-102']
  },
  {
    id: 'polar',
    p: { de: 'Intensitätsverteilung|polarisiert', en: 'Intensity distribution|polarised', ru: 'Распределение интенсивности|поляризованное' },
    t: { de: 'Intensitätsverteilung', en: 'Intensity distribution', ru: 'Распределение интенсивности' },
    d: {
      de: 'Wie sich deine Ausdauerminuten auf locker, mittel und hart verteilen. Polarisiert heißt: viel locker, wenig mittel, etwas hart. Das gilt als effektiv für Trainierte.',
      en: 'How your endurance minutes split into easy, moderate and hard. Polarised means lots of easy, little moderate, some hard, which works well for trained athletes.',
      ru: 'Как твои минуты выносливости делятся на лёгкие, средние и тяжёлые. Поляризованное — много лёгкого, мало среднего, немного тяжёлого; эффективно для тренированных.'
    },
    ev: ['CAR-105', 'CAR-106']
  },
  {
    id: 'checkin',
    p: { de: 'Check-in', en: 'Check-in|check-in', ru: 'Чек-ин|чек-ин' },
    t: { de: 'Wochen-Check-in', en: 'Weekly check-in', ru: 'Еженедельный чек-ин' },
    d: {
      de: 'Einmal pro Woche wertet die App Gewicht, Essen, Training und Erholung aus und schlägt Anpassungen vor: Kalorienziel, Sätze, Deload. Du entscheidest.',
      en: 'Once a week the app reviews weight, food, training and recovery and suggests changes: calorie target, sets, deload. You decide.',
      ru: 'Раз в неделю приложение анализирует вес, питание, тренировки и восстановление и предлагает изменения: калории, подходы, разгрузку. Решаешь ты.'
    }
  },
  {
    id: 'evgrad',
    p: { de: 'Evidenzgrad', en: 'Evidence grade', ru: 'Уровень доказательности' },
    t: { de: 'Evidenzgrad', en: 'Evidence grade', ru: 'Уровень доказательности' },
    d: {
      de: 'Wie gut eine Aussage belegt ist. A: Meta-Analysen oder mehrere übereinstimmende Studien. B: einzelne gute Studien. C: schwache Daten. D: Expertenmeinung oder Lücke.',
      en: 'How well a statement is supported. A: meta-analyses or several consistent studies. B: single good studies. C: weak data. D: expert opinion or a gap.',
      ru: 'Насколько надёжно подтверждено утверждение. A — метаанализы или несколько согласующихся исследований. B — отдельные хорошие исследования. C — слабые данные. D — мнение экспертов или пробел.'
    }
  },
  {
    id: 'pace',
    p: { de: 'Pace', en: 'Pace', ru: 'Темп' },
    t: { de: 'Pace', en: 'Pace', ru: 'Темп' },
    d: {
      de: 'Minuten pro Kilometer. 5:30 heißt: ein Kilometer dauert 5 Minuten 30 Sekunden.',
      en: 'Minutes per kilometre. 5:30 means one kilometre takes 5 minutes 30 seconds.',
      ru: 'Минуты на километр. 5:30 — километр за 5 минут 30 секунд.'
    }
  },
  {
    id: 'trimp',
    p: { de: 'TRIMP', en: 'TRIMP', ru: 'TRIMP' },
    t: { de: 'TRIMP', en: 'TRIMP', ru: 'TRIMP' },
    d: {
      de: 'Training Impulse: Belastung aus Dauer und Puls statt aus dem Gefühl. Höherer Puls zählt überproportional mehr.',
      en: 'Training impulse: load from duration and heart rate instead of feeling. Higher heart rates count disproportionately more.',
      ru: 'Тренировочный импульс: нагрузка по длительности и пульсу, а не по ощущениям. Высокий пульс засчитывается непропорционально больше.'
    }
  },
  {
    id: 'neat',
    p: { de: 'NEAT', en: 'NEAT', ru: 'NEAT' },
    t: { de: 'NEAT', en: 'NEAT', ru: 'NEAT' },
    d: {
      de: 'Alltagsbewegung ohne Sport: Gehen, Stehen, Treppen. Kann sich von Mensch zu Mensch um mehrere hundert Kalorien unterscheiden und sinkt in der Diät oft unbemerkt.',
      en: 'Everyday movement outside exercise: walking, standing, stairs. It can differ by several hundred calories between people and often drops unnoticed during a diet.',
      ru: 'Бытовая активность вне спорта: ходьба, стояние, лестницы. У разных людей разница может быть в сотни калорий, а на диете она часто незаметно падает.'
    },
    ev: ['FAT-115']
  }
];
const GL_BY = Object.fromEntries(GLOSS.map(g => [g.id, g]));
const glT = o => (o && (o[LANG] || o.de)) || '';
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.gl{all:unset;cursor:pointer;font-weight:700;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:3px}.gl:focus-visible{outline:2px solid var(--ember);border-radius:3px}';
  document.head.appendChild(st);
})();
/* Muster zusammensetzen: längste zuerst, damit „Ruhepuls-Basis“ vor „Ruhepuls“ greift */
const GL_RE = (() => {
  const parts = [];
  GLOSS.forEach(g => (g.p[LANG] || g.p.de).split('|').forEach(s => parts.push([s, g.id])));
  parts.sort((a, b) => b[0].length - a[0].length);
  const map = {};
  parts.forEach(([s, id]) => (map[s.replace(/\\/g, '')] = id));
  const esc2 = s =>
    s
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { re: new RegExp('(^|[^\\p{L}\\p{N}\\-])(' + parts.map(p => esc2(p[0])).join('|') + ')(?![\\p{L}\\p{N}\\-])', 'u'), map };
})();
const GL_SKIP =
  '#sheetCard > .row h2,a,button,input,select,option,textarea,label,h1,svg,.gl,.tabbar,.seg,.chips,.chip,.tag,.evg,.lcard,.tskip,#tour,.ex-actions,.num,code,[data-noglos]';
function glMark(root) {
  if (!root || !root.querySelectorAll) return;
  const cards = root.matches && root.matches('.card,#sheetCard') ? [root] : [...root.querySelectorAll('.card,#sheetCard')];
  cards.forEach(card => {
    const used = new Set([...card.querySelectorAll('.gl')].map(x => x.dataset.g));
    const tw = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, {
      acceptNode: t => {
        const p = t.parentElement;
        if (!p || !t.nodeValue.trim() || p.closest(GL_SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n;
    while ((n = tw.nextNode())) nodes.push(n);
    nodes.forEach(t => {
      let v = t.nodeValue,
        m,
        guard = 0;
      const frag = [];
      let changed = false;
      while (v && (m = GL_RE.re.exec(v)) && guard++ < 6) {
        const term = m[2],
          id = GL_RE.map[term];
        const at = m.index + m[1].length;
        if (!id || used.has(id)) {
          frag.push(document.createTextNode(v.slice(0, at + term.length)));
          v = v.slice(at + term.length);
          continue;
        }
        used.add(id);
        changed = true;
        frag.push(document.createTextNode(v.slice(0, at)));
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gl';
        b.dataset.act = 'glOpen';
        b.dataset.g = id;
        b.textContent = term;
        frag.push(b);
        v = v.slice(at + term.length);
      }
      if (changed) {
        if (v) frag.push(document.createTextNode(v));
        const p = t.parentNode;
        frag.forEach(f => p.insertBefore(f, t));
        p.removeChild(t);
      }
    });
  });
}
function glSheet(id) {
  const g = GL_BY[id];
  if (!g) return;
  const ev = (g.ev || []).filter(Boolean);
  openSheet(
    sheetHead(esc(glT(g.t))) +
      '<div class="on-white"><p style="margin-top:8px">' +
      esc(glT(g.d)) +
      '</p>' +
      (g.a ? '<div class="evsec"><h3>' + $t('So nutzt die App das') + '</h3><p class="small">' + esc(glT(g.a)) + '</p></div>' : '') +
      (ev.length && typeof evBtn === 'function' ? '<div>' + evBtn(ev) + '</div>' : '') +
      '</div>'
  );
}
(function () {
  let busy = false;
  const run = el => {
    if (busy) return;
    busy = true;
    try {
      glMark(el);
    } finally {
      busy = false;
    }
  };
  const mo = new MutationObserver(ms => {
    if (busy) return;
    const roots = new Set();
    ms.forEach(m => {
      const t = m.target.closest ? m.target : m.target.parentElement;
      if (!t) return;
      const r = t.closest('#view,#sheetCard');
      if (r) roots.add(r);
    });
    roots.forEach(r => {
      mo.disconnect();
      run(r);
      obs();
    });
  });
  const obs = () => {
    ['view', 'sheetCard'].forEach(i => {
      const el = document.getElementById(i);
      if (el) mo.observe(el, { childList: true, subtree: true });
    });
  };
  const go = () => {
    run(document.getElementById('view'));
    obs();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-act=glOpen]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    glSheet(b.dataset.g);
  },
  true
);
