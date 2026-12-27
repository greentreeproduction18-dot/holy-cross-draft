/*
  The Holy Cross church year, worked out from today's date. Nothing here needs updating each year.

  Colours come from the parish's own Sunday bulletins (December 2024 to December 2026), which print
  the colour of the day. Days the bulletins don't cover follow usual Anglican practice and are
  marked CONFIRM below, for the Rector to check.
*/
(function (root) {
  const DAY = 86400000;
  const d = (y, m, n) => new Date(Date.UTC(y, m - 1, n));
  const add = (x, n) => new Date(x.getTime() + n * DAY);
  const diff = (a, b) => Math.round((a - b) / DAY);
  const same = (a, b) => diff(a, b) === 0;
  const between = (x, a, b) => x >= a && x <= b;
  const sundayOnOrBefore = (x) => add(x, -x.getUTCDay());
  const sundayOnOrAfter = (x) => add(x, (7 - x.getUTCDay()) % 7);

  // Easter Sunday (Gregorian computus)
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
    const l = (32 + 2 * e + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return d(y, Math.floor(n / 31), (n % 31) + 1);
  }
  // Fourth Sunday before Christmas Day
  const advent = (y) => add(sundayOnOrBefore(d(y, 12, 24)), -21);

  const COLOURS = {
    purple: { name: "Purple", hex: "#4b2a7b" },
    rose: { name: "Rose", hex: "#c4577e" },
    white: { name: "White and gold", hex: "#f6f1e3" },
    red: { name: "Red", hex: "#c40d10" },
    green: { name: "Green", hex: "#1f6b42" },
    black: { name: "Black", hex: "#1b1718" },
  };

  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth", "twenty-first", "twenty-second", "twenty-third", "twenty-fourth", "twenty-fifth", "twenty-sixth", "twenty-seventh", "twenty-eighth"];

  const S = {
    advent: { name: "Advent", colour: "purple", effect: "candlelight", symbol: "candle", title: "We're waiting for Christmas.", text: "Four Sundays, four candles: hope, peace, joy and love. At Holy Cross a different family lights one at each service, and the last few weeks of the year slow down a little." },
    christmas: { name: "Christmas", colour: "white", effect: "snow", symbol: "star", h1: "Christ is born.", title: "Christmas has twelve days here.", text: "It starts on Christmas Day and runs until the Epiphany on January 6th, so the decorations stay up and we keep singing the carols." },
    epiphany: { name: "The Epiphany", colour: "white", effect: "snow", symbol: "star", title: "The wise men have arrived.", text: "January 6th closes the twelve days of Christmas. A star brought strangers from far away to the child, and they were welcome." },
    epiphanywhite: { name: "Epiphany", colour: "white", effect: "none", symbol: "star", title: "The star is still up.", text: "The days after the Epiphany lead to the baptism of Jesus in the Jordan. White stays on the altar until that Sunday." },
    epiphanytide: { name: "The season after Epiphany", colour: "green", effect: "none", symbol: "star", title: "Green is for growing.", text: "Between Christmas and Lent, the Sunday readings follow Jesus as he starts to teach, heal and gather his friends." },
    ashwednesday: { name: "Ash Wednesday", colour: "purple", effect: "ash", quiet: 1, symbol: "cross", title: "Remember that you are dust.", text: "Lent begins today with ashes on the forehead, in the shape of a cross. This year's service times are in the bulletin." },
    lent: { name: "Lent", colour: "purple", effect: "ashlight", quiet: 1, symbol: "cross", title: "Forty days of less.", text: "We pray more, give more and do without something. On Fridays we walk the Stations of the Cross. You'll notice the photographs here have lost some of their colour. It comes back on Easter morning." },
    palmsunday: { name: "Palm Sunday", colour: "red", effect: "palms", symbol: "palm", h1: "Hosanna!", title: "We take the palms to the road.", text: "The whole church walks through the neighbourhood with palms, a brass band and the choir in front. If you only come to one procession this year, make it this one." },
    // CONFIRM: Monday to Wednesday of Holy Week (red kept on from Palm Sunday)
    holyweek: { name: "Holy Week", colour: "red", effect: "none", quiet: 1, symbol: "palm", title: "Walk the week with us.", text: "From the palms to the cross to the empty tomb, in eight days. There's a service every day, and the times are in the bulletin." },
    // CONFIRM: Maundy Thursday white
    maundythursday: { name: "Maundy Thursday", colour: "white", effect: "none", quiet: 1, symbol: "cross", title: "The night of the Last Supper.", text: "Jesus washed his friends' feet, broke bread with them and asked them to love one another." },
    // CONFIRM: Good Friday red (some parishes use black)
    goodfriday: { name: "Good Friday", colour: "red", effect: "none", quiet: 2, symbol: "cross", h1: "Good Friday.", title: "Today we stand at the cross.", text: "This is the cross our parish is named for. The website is still today, like the church." },
    // CONFIRM: Holy Saturday, no colour, shown as black
    holysaturday: { name: "Holy Saturday", colour: "black", effect: "none", quiet: 2, symbol: "cross", h1: "We wait.", title: "The quiet day.", text: "The altar is bare. Easter begins with a fire in the dark." },
    easter: { name: "Easter", colour: "white", effect: "light", symbol: "sun", h1: "He is risen.", title: "Alleluia. The colour is back.", text: "Easter lasts fifty days, longer than Lent, because the good news is bigger than the fast." },
    // CONFIRM: Ascension Day white
    ascension: { name: "Ascension Day", colour: "white", effect: "light", symbol: "sun", title: "Forty days after Easter.", text: "Jesus returns to the Father and tells his friends to wait for the Spirit. Ten days to go." },
    // CONFIRM: Pentecost red
    pentecost: { name: "Pentecost", colour: "red", effect: "flames", symbol: "flame", h1: "Come, Holy Spirit.", title: "The Church's birthday.", text: "Wind, fire and a crowd hearing the good news, each in their own language." },
    // CONFIRM: Trinity Sunday white
    trinity: { name: "Trinity Sunday", colour: "white", effect: "none", symbol: "sun", title: "Father, Son and Holy Spirit.", text: "One Sunday to stand back and wonder at who God is, before the long green season begins." },
    ordinary: { name: "The season after Pentecost", colour: "green", effect: "none", symbol: "leaf", title: "The long green season.", text: "It's the longest stretch of the church year. No big feast to get ready for, only Sunday after Sunday, and that's where most of the growing happens." },
    independence: { name: "Independence", colour: "white", effect: "junkanoo", symbol: "sun", title: "Happy Independence, Bahamas.", text: "On Independence Sunday the church turns out in national colours to give thanks for the country and pray for it. July 10th is Independence Day." },
    heroes: { name: "National Heroes' weekend", colour: "white", effect: "none", symbol: "sun", title: "We thank God for our heroes.", text: "This Sunday we remember the Bahamians whose work we're still living on." },
    holycross: { name: "Holy Cross Day", colour: "red", effect: "festival", symbol: "cross", h1: "It's our feast day.", title: "The day we're named for.", text: "September 14th is the Feast of the Holy Cross. Our church building was consecrated on this day in 1986." },
    // CONFIRM: November 1st itself (the nearest Sunday bulletin says white)
    allsaints: { name: "All Saints", colour: "white", effect: "candlelight", symbol: "candle", title: "For all the saints.", text: "We give thanks for those who showed us how to believe, the famous ones and the ones only we remember." },
    candlemas: { name: "Candlemas", colour: "white", effect: "candlelight", symbol: "candle", title: "A light for everyone.", text: "Forty days after Christmas, Mary and Joseph bring the baby to the temple, and old Simeon calls him a light for all the nations." },
    johnbaptist: { name: "St. John the Baptist", colour: "white", effect: "none", symbol: "sun", title: "The one who pointed the way.", text: "We mark the birth of St. John the Baptist, and the diocese keeps its patronal festival." },
    remembrance: { name: "Remembrance Sunday", colour: "white", effect: "none", symbol: "candle", title: "We will remember them.", text: "Today we pray for those who died in war, and for peace." },
    harvest: { name: "Harvest Thanksgiving", colour: "white", effect: "grain", symbol: "leaf", title: "Bring something from the pantry.", text: "Canned goods, fruit, whatever you can carry. We bring it to church and say thank you." },
    // CONFIRM: Christ the King white
    christtheking: { name: "Christ the King", colour: "white", effect: "none", symbol: "sun", title: "The last Sunday of the church year.", text: "The year ends with Jesus as king. Next Sunday we start again, waiting in the dark for Christmas." },
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function key(x) {
    const y = x.getUTCFullYear(), m = x.getUTCMonth() + 1, n = x.getUTCDate();
    const E = easter(y), A = advent(y), dow = x.getUTCDay();
    if (between(x, d(y, 12, 25), d(y, 12, 31))) return ["christmas", { day: n - 24 }];
    if (m === 1 && n <= 5) return ["christmas", { day: n + 7 }];
    if (m === 1 && n === 6) return ["epiphany", {}];
    const baptism = sundayOnOrAfter(d(y, 1, 7));
    if (between(x, d(y, 1, 7), baptism)) return ["epiphanywhite", { week: 1 }];
    if (x >= A) return ["advent", { week: Math.floor(diff(x, A) / 7) + 1 }];
    const e = diff(x, E);
    if (m === 2 && n === 2) return ["candlemas", {}];
    if (e < -46) return ["epiphanytide", { week: Math.floor(diff(x, baptism) / 7) + 1, last: e >= -49 }];
    if (e === -46) return ["ashwednesday", {}];
    if (e < -7) {
      // Forty days, not counting Sundays
      const sundays = Math.floor((e + 46 + 3) / 7);
      return ["lent", { day: e + 47 - sundays, week: Math.floor((e + 42) / 7) + 1, sunday: dow === 0 }];
    }
    if (e === -7) return ["palmsunday", {}];
    if (e < -3) return ["holyweek", {}];
    if (e === -3) return ["maundythursday", {}];
    if (e === -2) return ["goodfriday", {}];
    if (e === -1) return ["holysaturday", {}];
    if (e === 39) return ["ascension", {}];
    if (e < 49) return ["easter", { day: e + 1, week: Math.floor(e / 7) + 1 }];
    if (e === 49) return ["pentecost", {}];
    if (e === 56) return ["trinity", {}];
    const w = { week: Math.floor((e - 49) / 7) };
    if ((m === 6 && n === 24) || same(x, sundayOnOrAfter(d(y, 6, 24)))) return ["johnbaptist", w];
    if (between(x, sundayOnOrBefore(d(y, 7, 9)), d(y, 7, 10))) return ["independence", w];
    if (between(x, d(y, 9, 14), sundayOnOrAfter(d(y, 9, 14)))) return ["holycross", w];
    // National Heroes' Day is the second Monday in October
    const heroes = add(sundayOnOrAfter(d(y, 10, 7)), 0);
    if (same(x, heroes) || same(x, add(heroes, 1))) return ["heroes", w];
    if (between(x, d(y, 11, 1), sundayOnOrAfter(d(y, 11, 1)))) return ["allsaints", w];
    if (same(x, add(A, -14))) return ["harvest", w];
    if (same(x, add(A, -7))) return ["christtheking", w];
    if (same(x, sundayOnOrAfter(d(y, 11, 8)))) return ["remembrance", w];
    return ["ordinary", w];
  }

  function label(k, i, x) {
    const sunday = x.getUTCDay() === 0;
    if (k === "christmas") return i.day === 1 ? "Christmas Day" : `The ${ORD[i.day]} day of Christmas`;
    if (k === "advent") return sunday ? `The ${ORD[i.week]} Sunday of Advent` : `The ${ORD[i.week]} week of Advent`;
    if (k === "lent") return i.sunday ? `The ${ORD[i.week]} Sunday in Lent` : `Day ${i.day} of the forty days of Lent`;
    if (k === "easter") return i.day === 1 ? "Easter Day" : `Day ${i.day} of the fifty days of Easter`;
    if (k === "epiphanywhite") return sunday ? "The first Sunday after the Epiphany" : "The days after the Epiphany";
    if (k === "epiphanytide" && sunday) return i.last ? "The last Sunday after the Epiphany" : `The ${ORD[i.week]} Sunday after the Epiphany`;
    if (k === "ordinary") return sunday ? `The ${ORD[i.week]} Sunday after Pentecost` : i.week ? `${cap(ORD[i.week])} week after Pentecost` : "The week after Pentecost";
    if (k === "independence") return x.getUTCDate() === 10 ? "Independence Day" : sunday ? "Independence Sunday" : "Independence week";
    if (k === "holycross" && x.getUTCDate() !== 14) return "Keeping Holy Cross Day";
    return S[k].name;
  }

  function seasonFor(x) {
    const [k, info] = key(x);
    const s = Object.assign({ key: k, info, quiet: 0 }, S[k]);
    if (k === "advent" && info.week === 3) s.colour = "rose";
    s.day = label(k, info, x);
    s.colourName = COLOURS[s.colour].name;
    s.hex = COLOURS[s.colour].hex;
    return s;
  }

  // The whole church year containing x, as runs of days, for the ribbon
  function yearFor(x) {
    let start = advent(x.getUTCFullYear());
    if (x < start) start = advent(x.getUTCFullYear() - 1);
    const end = advent(start.getUTCFullYear() + 1);
    const group = { epiphany: "christmas", ashwednesday: "lent", maundythursday: "holyweek", goodfriday: "holyweek", holysaturday: "holyweek", palmsunday: "holyweek", ascension: "easter", heroes: "ordinary", candlemas: "epiphanytide", johnbaptist: "ordinary", remembrance: "ordinary", trinity: "ordinary", christtheking: "ordinary", epiphanywhite: "epiphanytide" };
    const runs = [];
    for (let t = start; t < end; t = add(t, 1)) {
      const k = key(t)[0], g = group[k] || k, last = runs[runs.length - 1];
      if (last && last.key === g) last.end = t;
      else runs.push({ key: g, start: t, end: t, name: S[g].name, title: S[g].title, text: S[g].text, hex: COLOURS[S[g].colour].hex, colour: S[g].colour, colourName: COLOURS[S[g].colour].name });
    }
    return { start, end, runs };
  }

  // Today's date in Nassau, wherever the visitor is
  function nassauNow(now) {
    const p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Nassau", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(now || new Date()).forEach((q) => (p[q.type] = +q.value));
    return { date: d(p.year, p.month, p.day), minutes: p.hour * 60 + p.minute };
  }

  // Regular weekly services, from the parish bulletin
  const SERVICES = [
    { dow: 0, at: 420, time: "7:00 AM", name: "Solemn Eucharist" },
    { dow: 0, at: 570, time: "9:30 AM", name: "Family Eucharist" },
    { dow: 2, at: 360, time: "6:00 AM", name: "Sunrise Eucharist" },
    { dow: 2, at: 1140, time: "7:00 PM", name: "Bible Study" },
    { dow: 3, at: 750, time: "12:30 PM", name: "Midday Eucharist" },
    { dow: 5, at: 420, time: "7:00 AM", name: "Holy Eucharist" },
  ];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function nextService(now) {
    const today = now.date.getUTCDay();
    let best = null;
    SERVICES.forEach((s) => {
      let away = (s.dow - today + 7) % 7;
      if (away === 0 && s.at <= now.minutes) away = 7;
      const score = away * 1440 + s.at;
      if (!best || score < best.score) best = { score, away, s };
    });
    const when = best.away === 0 ? "Today" : best.away === 1 ? "Tomorrow" : DAYS[best.s.dow];
    return { when, time: best.s.time, name: best.s.name };
  }

  root.ChurchYear = { d, add, easter, advent, seasonFor, yearFor, nassauNow, nextService, COLOURS };
  if (typeof module !== "undefined") module.exports = root.ChurchYear;
})(typeof window !== "undefined" ? window : globalThis);
