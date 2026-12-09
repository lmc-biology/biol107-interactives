/* BIOL 107 Check-in Builder (bookmarklet source).
   Run on a Connect SmartBook "Concept Performance" page (and optionally the
   Learners' Metacognition detail page). Reads the table on screen and builds
   a 15-minute check-in: top 2 challenging concepts + the week's skill item.
   Nothing is sent anywhere. Only class-level concept stats are kept in this
   browser (localStorage) so the two report pages can be combined. */
(function () {
  var C = { navy: '#003057', ink: '#1b1b1b', soft: '#f2f5f8', warn: '#8a1c00', line: '#c7d0d9' };
  var STORE = 'biol107-checkin-v1';

  /* Week skill items. Answers are faculty-only. */
  var WEEKS = [
    { wk: 1, key: null, label: 'Week 1: Getting Started (no pre-work report)', skill: 'Level vs change',
      q: 'A resting heart rate is 70 bpm. After 1 minute of stairs it is 115 bpm. Two minutes later it is 82 bpm.\n(a) What is the change caused by the stairs?\n(b) Is the heart rate back to resting yet?',
      a: '(a) 115 - 70 = 45 bpm increase. (b) No. 82 is still 12 bpm above the resting level.' },
    { wk: 2, key: ['energy', 1], label: 'Week 2: Energy and Diet', skill: 'Data interpretation',
      q: "Benedict's test for sugar. Positive control: orange. Negative control (water): blue.\nDrink A: orange. Drink B: blue.\n(a) Which drink has sugar?\n(b) What would you conclude if the water tube had also turned orange?",
      a: '(a) Drink A. (b) The test is not trustworthy (contaminated or overheated), so redo it. Always judge color next to the controls.' },
    { wk: 3, key: ['energy', 3], label: 'Week 3: Membrane Transport', skill: 'Rate vs level (raw vs percent change)',
      q: 'Potato core A lost 0.2 g, which is 10% of its mass.\nPotato core B lost 0.3 g, which is 7.5% of its mass. (B was a bigger core.)\n(a) Which core lost more water for its size?\n(b) Why do we compare percents instead of grams?',
      a: '(a) A: 10% beats 7.5%, even though B lost more grams. (b) Cores start at different sizes; percent change puts them on the same scale.' },
    { wk: 4, key: ['energy', 4], label: 'Week 4: Cellular Respiration', skill: 'Data-based argument',
      q: 'Cells with normal oxygen: O2 used = 10 units, ATP made = 30 units.\nCells given cyanide: O2 used = 1 unit, ATP made = 2 units.\nWrite ONE claim that uses both numbers as evidence.',
      a: 'Example: Cyanide blocks the step that uses O2 (electron transport chain), and ATP drops by over 90%, so most ATP comes from that step.' },
    { wk: 5, key: ['cancer', 1], label: 'Week 5: Why do cells become cancerous?', skill: 'Proportion', afterExam: true,
      q: 'You count 200 onion root tip cells: 180 are in interphase and 20 are in mitosis.\nOne full cell cycle takes about 20 hours.\nAbout how many hours does mitosis take?',
      a: '20/200 = 10% of cells are in mitosis, so mitosis takes about 10% of 20 h = 2 hours.' },
    { wk: 6, key: ['sickle', 0], label: 'Week 6: How are genes related to cancer?', skill: 'Data interpretation (gel marker)',
      q: 'In a gel, smaller DNA pieces move farther. The gel is not a ruler: every 2 cm farther, the size is cut in HALF.\nMarker bands: 1000 bp at 2 cm, 500 bp at 4 cm, 250 bp at 6 cm.\nYour band is at 5 cm.\n(a) Is your band bigger or smaller than 500 bp?\n(b) 375 bp is the number halfway between 500 and 250. Is your band more or less than 375 bp?',
      a: '(a) Smaller: it moved farther than the 500 bp band. (b) Less, about 350 bp. Halfway in distance is not halfway in size, because size halves with each step, so it is about 0.7 x 500.' },
    { wk: 7, key: ['cancer', 2], label: 'Week 7: How does cancer affect my body?', skill: 'Level vs change',
      q: 'Resting heart rate, 3 trials: 70, 72, 68 bpm.\nRight after stairs, 3 trials: 110, 114, 112 bpm.\nWhat is the average change caused by the stairs?',
      a: 'Average resting = 70. Average after = 112. Change = 42 bpm.' },
    { wk: 8, key: ['cancer', 3], label: 'Week 8: How is cancer treated?', skill: 'Rate vs level (rate per 100,000)',
      q: 'County A: 120 cancer cases per 100,000 people.\nCounty B: 70 cancer cases per 100,000 people.\nCounty B has more cases in total.\n(a) In which county is a person more likely to get cancer?\n(b) How can County B have more cases but a lower rate?',
      a: '(a) County A: the rate (per 100,000) is higher. (b) County B has many more people, so it has more cases even though each person is less likely to get cancer.' },
    { wk: 9, key: ['influenza', 1], label: 'Week 9: What is influenza?', skill: 'Rate vs level (new vs total cases)', afterExam: true,
      q: 'Total flu cases so far: Mon 20, Tue 35, Wed 45, Thu 50.\n(a) How many NEW cases each day (Tue, Wed, Thu)?\n(b) Is the outbreak speeding up or slowing down?',
      a: '(a) 15, 10, 5. (b) Slowing down. The total still rises, but new cases per day are falling.' },
    { wk: 10, key: ['influenza', 2], label: 'Week 10: How does evolution relate to influenza?', skill: 'Data-based argument (signal vs noise)',
      q: 'Ancestor bird flights: 3.0, 4.2, 3.6 m (average 3.6).\nGeneration 4 flights: 4.0, 3.6, 4.3 m (average about 4.0).\nGen 4 is about 10% farther. Is that a real change or noise? Why?',
      a: 'Probably noise. The ancestor flights alone vary by 1.2 m, much more than the 0.4 m difference in averages. More trials needed.' },
    { wk: 11, key: ['influenza', 3], label: 'Week 11: Immune response', skill: 'Data-based argument (correlation vs cause)',
      q: 'A study finds that counties with higher flu vaccination rates had fewer flu hospitalizations.\n(a) Does this alone prove the vaccine caused the drop?\n(b) Name one other explanation.',
      a: '(a) No, it is a correlation. (b) e.g., age, income, or access to care differ between counties. Controlled trials are what show vaccines cut hospitalizations.' },
    { wk: 12, key: ['climate', 1], label: 'Week 12: What is climate change?', skill: 'Reading data (comparing two periods)', afterExam: true,
      q: 'Michigan spring data (NOAA), number of years out of 30:\n   Warm March (34 \u00b0F or warmer): 2 in 1941-1970, 9 in 1995-2024\n   Hard freeze on or after April 20: 12 then, 16 now\n   Warm March AND a late freeze: 1 then, 4 now\n(a) Did each one become more or less common?\n(b) Why is a warm March followed by a late freeze bad for Michigan fruit trees?',
      a: '(a) All three became more common; warm Marches changed most (2 to 9), and the risky combination went from 1 to 4. (b) Warmth makes buds open early; a later hard freeze kills the open blossoms (as in 2012, when Michigan lost most of its tart cherry crop). The full averages/probability work is in today\'s lab quiz.' },
    { wk: 13, key: ['climate', 2], label: 'Week 13: Role of carbon', skill: 'Rate vs level (reading slope)',
      q: 'CO2 in a sealed plant chamber in the light (ppm): minute 0: 800, minute 1: 780, minute 2: 765, minute 3: 755.\n(a) Is CO2 rising or falling?\n(b) In which minute would the line on a graph be steepest?\n(c) Is the CO2 level still high?',
      a: '(a) Falling. (b) Minute 0 to 1: it dropped 20, then 15, then 10, so the line gets less steep. (c) Yes, 755 is still well above outdoor air (about 420). A falling slope can still sit at a high level.' },
    { wk: 14, key: ['climate', 3], label: 'Week 14: Consequences', skill: 'Data interpretation (richness vs abundance)',
      q: 'Site A: 40 ants, 2 beetles, 1 spider.\nSite B: 8 ants, 7 beetles, 6 spiders, 5 millipedes.\n(a) Which site has more kinds (richness)?\n(b) Which has more individuals (abundance)?',
      a: '(a) B: 4 kinds vs 3. (b) A: 43 individuals vs 26.' },
    { wk: 15, key: ['climate', 4], label: 'Week 15: How can society respond?', skill: 'Rate vs level (targets)',
      q: "Michigan's climate plan aims for emissions 52% below 2005 levels by 2030.\nIf 2005 emissions = 100 units, what is the 2030 target?\nIs 52% a yearly cut?",
      a: '48 units. No. 52% is a total cut by 2030 (a target level), not a cut every year.' }
  ];

  /* Pre-written check-in questions, one per SmartBook objective (filled in by build.py from bank/*.json). */
  var BANK = [{"lo": "Rank the ecological levels of biological organization.", "q": "Think of yellow perch in Lake Michigan. Which order goes from smallest to largest?", "c": ["organism, community, population, ecosystem", "organism, population, community, ecosystem", "population, organism, ecosystem, community", "organism, population, ecosystem, community"], "ans": "B", "why": "One perch (organism), all perch in the lake (population), all species in the lake (community), the community plus water, light and nutrients (ecosystem)."}, {"lo": "Identify the sources of the four minor greenhouse gases.", "q": "Which gas is matched with a correct source?", "c": ["Nitrous oxide: old refrigerators and spray cans", "CFCs: flooded rice paddies and wetlands", "Methane: cattle and landfills", "Methane: photosynthesis in forest leaves"], "ans": "C", "why": "Methane: cattle, landfills, rice paddies, natural gas leaks. Nitrous oxide: fertilizer and fuel burning. CFCs/fluorinated gases: refrigerants and spray cans. Ozone: forms from car and factory pollution in sunlight."}, {"lo": "List some ways that carbon dioxide is produced.", "q": "Which of these does NOT produce carbon dioxide?", "c": ["Burning gasoline in a car", "Cellular respiration in your cells", "Photosynthesis by algae in Lake Michigan", "Burning natural gas to heat homes in Benton Harbor"], "ans": "C", "why": "Photosynthesis removes CO2. Burning fossil fuels or wood, cellular respiration, decomposition, volcanoes and cement making all release it."}, {"lo": "List greenhouse gases in the atmosphere.", "q": "Which of these is NOT a greenhouse gas?", "c": ["Carbon dioxide (CO2)", "Water vapor (H2O)", "Nitrogen gas (N2)", "Methane (CH4)"], "ans": "C", "why": "N2 is 78% of air but does not trap heat. Greenhouse gases: water vapor, CO2, methane, nitrous oxide, ozone, CFCs."}, {"lo": "Recall the process of the greenhouse effect.", "q": "Put these steps in order:\n   (1) Earth's surface warms and gives off heat (infrared).\n   (2) Sunlight passes through the atmosphere.\n   (3) Greenhouse gases absorb that heat and send some back toward the surface.", "ans": "2, 1, 3", "why": "Sunlight in, surface warms and radiates infrared, greenhouse gases absorb and re-emit part of it back down."}, {"lo": "Distinguish between the terms global warming and climate change.", "q": "Global warming or climate change?\n   (a) Average global temperature is up about 1.2 °C since 1900.\n   (b) Heavier spring rainstorms in southwest Michigan.\n   (c) Less winter ice cover on Lake Michigan.", "ans": "(a) global warming; (b) and (c) climate change", "why": "Global warming is the rise in average temperature. Climate change is the bigger set of shifts that come with it (rain, storms, ice, seasons). (a) is also part of climate change."}, {"lo": "Identify the impacts of the greenhouse effect for Earth and its inhabitants.", "q": "With NO greenhouse effect at all, Earth's average temperature would be about:", "c": ["15 °C (59 °F), about what it is now", "100 °C (212 °F), boiling", "-18 °C (0 °F), frozen", "30 °C (86 °F), tropical"], "ans": "C", "why": "The natural greenhouse effect keeps Earth livable. The problem is the extra (enhanced) effect from gases people add."}, {"lo": "Recall why the greenhouse effect impacts the lower atmosphere and Earth's surface the most.", "q": "Why is greenhouse warming strongest near the ground?", "c": ["Sunlight is strongest at ground level, so the air there heats up faster", "Most greenhouse gases sit low and catch heat the surface gives off", "Upper air has more oxygen, which cools it", "Heat always sinks toward the ground"], "ans": "B", "why": "Greenhouse gases are concentrated in the lower atmosphere, right where the surface radiates heat."}, {"lo": "Define the term climate.", "q": "Which statement describes climate, not weather?", "c": ["It is 34 °F and snowing in Benton Harbor this morning", "A lake-effect storm is coming this weekend", "SW Michigan winters average 27 °F (30-year mean)", "Yesterday was the windiest day this month"], "ans": "C", "why": "Climate is the long-term (about 30 years) average pattern of weather in a place."}, {"lo": "Describe the Earth's biosphere.", "q": "Which are part of the biosphere?\n   (a) Fish in Lake Michigan\n   (b) Soil bacteria in a Berrien County orchard\n   (c) Molten rock deep in Earth's mantle\n   (d) The Moon", "ans": "(a) and (b)", "why": "The biosphere is all life on Earth plus the land, water and air where it lives."}, {"lo": "Define species.", "q": "Which pair belongs to the same species?", "c": ["A horse and a donkey (they make sterile mules)", "A Labrador and a Chihuahua", "A lake trout and a brook trout", "A lion and a tiger"], "ans": "B", "why": "A species is a group that can interbreed and produce fertile offspring. All dogs can; mules are sterile."}, {"lo": "Summarize the evidence that the climate of the planet is changing.", "q": "In 1 minute, list 3 pieces of evidence that Earth's climate is changing.", "ans": "Any 3", "why": "Rising average temperature, warming oceans, rising sea level, shrinking glaciers and Arctic sea ice, less Great Lakes ice cover, earlier springs, species shifting ranges."}, {"lo": "Recall the two characteristics used to define climate.", "q": "Climate is mainly described by long-term averages of which two things?", "c": ["Wind speed and cloud cover", "Temperature and precipitation", "Humidity and air pressure", "Sunrise time and length of the day"], "ans": "B", "why": "Temperature and precipitation, averaged over about 30 years."}, {"lo": "Recall several factors that are either increasing or decreasing to indicate climate change.", "q": "Going up or down?\n   (a) Sea level  (b) Arctic sea ice  (c) Ocean heat  (d) Great Lakes ice cover  (e) Atmospheric CO2", "ans": "(a) up (b) down (c) up (d) down (e) up", "why": "Rising: temperature, sea level, ocean heat, CO2. Falling: sea ice, glaciers, snow and lake ice cover."}, {"lo": "Define heat sink.", "q": "A heat sink is:", "c": ["A gas that makes heat from sunlight inside the atmosphere", "Something that absorbs and stores heat", "A place where heat is destroyed", "The hottest area on a weather map"], "ans": "B", "why": "Oceans and big lakes are heat sinks. Lake Michigan stores heat, which keeps Benton Harbor cooler in spring and warmer in fall."}, {"lo": "Recall that surface temperatures of the ocean are increasing.", "q": "Over the last century, average ocean surface temperature has:", "c": ["Gone up and down with no trend", "Fallen", "Stayed about the same", "Risen"], "ans": "D", "why": "Oceans have absorbed over 90% of the extra heat. Effects: coral bleaching, stronger storms, sea-level rise as water expands."}, {"lo": "Recall that there is a direct relationship between atmospheric carbon dioxide concentration and global temperatures.", "q": "In 800,000 years of ice-core data, when CO2 in the air was higher, global temperature was usually:", "c": ["Lower", "Higher", "Unrelated to CO2", "Exactly the same"], "ans": "B", "why": "Direct relationship: more CO2, higher temperature. CO2 today (about 420 ppm) is far above anything in that record (about 300 ppm max)."}, {"lo": "Explain what causes seasons.", "q": "What causes Earth's seasons?", "c": ["Earth is closer to the Sun during the summer months", "The Sun gives off more energy in summer", "Earth's tilt changes how directly sunlight hits us", "Clouds block more sunlight in winter"], "ans": "C", "why": "Tilt (23.5°). Earth is actually closest to the Sun in early January, during our winter."}];
  var STOP = { the: 1, and: 1, of: 1, a: 1, an: 1, to: 1, in: 1, for: 1, that: 1, is: 1, are: 1, its: 1, on: 1, or: 1, between: 1, some: 1, ways: 1, terms: 1, term: 1 };
  function toks(s) { return (s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  function findQ(name) {
    var a = toks(name), best = null, bs = 0;
    BANK.forEach(function (b) {
      var t = b._t || (b._t = toks(b.lo)), hit = 0;
      a.forEach(function (w) { if (t.indexOf(w) > -1) hit++; });
      var sc = hit / Math.max(a.length, t.length, 1);
      if (sc > bs) { bs = sc; best = b; }
    });
    return bs >= 0.7 ? best : null;
  }
  /* Deterministic shuffle so the right answer lands in different letters. */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffled(b) {
    var idx = b.c.map(function (_, i) { return i; }), h = hash(b.lo);
    for (var i = idx.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; var j = h % (i + 1), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var right = 'ABCD'.indexOf(b.ans);
    return { opts: idx.map(function (k) { return b.c[k]; }), ans: 'ABCD'.charAt(idx.indexOf(right)) };
  }
  /* Fallback when an objective is not in the bank: turn the objective into a no-notes prompt. */
  function fallback(name) {
    var s = name.replace(/\.\s*$/, ''), m = s.match(/^(\w+)\s+(.*)$/), v = m ? m[1].toLowerCase() : '', rest = m ? m[2] : s;
    var q = { define: 'In one sentence, define ' + rest + '. Then give one example.',
      list: 'In 1 minute, list ' + rest + '.',
      identify: 'Identify ' + rest + '. Write as many as you can in 1 minute.',
      recall: 'From memory: ' + s + '.',
      describe: 'In two sentences, describe ' + rest + '.',
      explain: 'In two sentences, explain ' + rest + '.',
      summarize: 'In two sentences, summarize ' + rest + '.',
      distinguish: 'What is the difference ' + (/^between /i.test(rest) ? rest : 'between ' + rest) + '? Give one example of each.',
      compare: 'Compare ' + rest + '. Give one way they are alike and one way they differ.',
      rank: 'Put in order: ' + rest + '.' }[v];
    return q || ('From memory: ' + s + '.');
  }
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function guessWeek(title) {
    var t = (title || '').toLowerCase();
    var topic = /sickle/.test(t) ? 'sickle' : /energy|nutrition/.test(t) ? 'energy' : /cancer/.test(t) ? 'cancer' :
      /influenza|\bflu\b/.test(t) ? 'influenza' : /climate/.test(t) ? 'climate' : null;
    var m = t.match(/(?:module|\bm)\s*(\d)/);
    var n = m ? +m[1] : 0;
    for (var i = 0; i < WEEKS.length; i++) {
      var k = WEEKS[i].key;
      if (k && k[0] === topic && (k[1] === n || topic === 'sickle')) return WEEKS[i].wk;
    }
    return null;
  }

  /* Collect documents: this page + same-origin iframes. */
  function docs() {
    var out = [document];
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) { try { if (fr[i].contentDocument) out.push(fr[i].contentDocument); } catch (e) {} }
    return out;
  }

  function rowsOf(d) {
    var rows = Array.prototype.slice.call(d.querySelectorAll('tr, [role="row"]'));
    return rows.map(function (r) {
      var cells = r.querySelectorAll('td, th, [role="cell"], [role="gridcell"], [role="columnheader"], [role="rowheader"]');
      return Array.prototype.map.call(cells, function (c) { return norm(c.innerText || c.textContent); });
    }).filter(function (c) { return c.length; });
  }

  function findTitle() {
    var t = '';
    docs().forEach(function (d) {
      var a = d.querySelectorAll('a, h1, h2, [class*="breadcrumb"] *');
      for (var i = 0; i < a.length && !t; i++) { var x = norm(a[i].textContent); if (/pre[\s-]*work|module|smartbook/i.test(x) && x.length < 120) t = x; }
    });
    if (!t) { var m = document.title.match(/-\s*(.+)$/); t = m ? m[1] : document.title; }
    return norm(t);
  }

  function parse() {
    var concepts = [], meta = [];
    docs().forEach(function (d) {
      var rows = rowsOf(d), hdr = null, kind = null, idx = {};
      rows.forEach(function (r) {
        var joined = r.join(' | ').toLowerCase();
        if (/low accuracy/.test(joined)) { kind = 'concept'; hdr = r; return; }
        if (/overconfident/.test(joined) && /knowledgeable/.test(joined)) {
          kind = 'meta'; hdr = r; idx = {};
          r.forEach(function (h, i) { var k = h.toLowerCase().replace(/[^a-z]/g, ''); if (/^(overconfident|underconfident|uncertain|realistic|knowledgeable)$/.test(k)) idx[k] = i; });
          return;
        }
        if (kind === 'concept') {
          var name = r[0], num = r[r.length - 1].match(/\d+/);
          if (name && name.length > 8 && num && !/^\d+$/.test(name)) concepts.push({ name: name, low: +num[0] });
        } else if (kind === 'meta' && idx.overconfident != null) {
          var nm = r.filter(function (c) { return c.length > 8 && !/%$/.test(c); })[0];
          var oc = (r[idx.overconfident] || '').match(/(\d+)\s*%/);
          if (nm && oc) {
            var row = { name: nm, over: +oc[1] };
            ['underconfident', 'uncertain', 'realistic', 'knowledgeable'].forEach(function (k) { var v = (r[idx[k]] || '').match(/(\d+)\s*%/); row[k] = v ? +v[1] : null; });
            meta.push(row);
          }
        }
      });
    });
    /* Text fallback for the concept table if no row markup was found. */
    if (!concepts.length) {
      var txt = document.body.innerText || '', start = txt.search(/low accuracy/i);
      if (start > -1) txt.slice(start).split('\n').forEach(function (line) {
        var m = norm(line).match(/^(.{9,}?)\s+(\d{1,3})$/);
        if (m && !/rows per page/i.test(m[1])) concepts.push({ name: m[1], low: +m[2] });
      });
    }
    return { concepts: dedupe(concepts), meta: dedupe(meta) };
  }
  function dedupe(a) { var s = {}; return a.filter(function (x) { if (s[x.name]) return false; s[x.name] = 1; return true; }); }

  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) {} }

  /* ---------- gather ---------- */
  var inj = window.__CI_DATA; window.__CI_DATA = null;
  var title = inj ? inj.title : findTitle(), p = inj ? { concepts: inj.concepts, meta: [] } : parse(), all = load();
  var rec = all[title] || { concepts: [], meta: [] };
  if (p.concepts.length) rec.concepts = p.concepts;
  if (p.meta.length) rec.meta = p.meta;
  rec.when = Date.now(); all[title] = rec;
  Object.keys(all).forEach(function (k) { if (Date.now() - (all[k].when || 0) > 1000 * 60 * 60 * 24 * 21) delete all[k]; });
  save(all);

  var metaBy = {};
  rec.meta.forEach(function (m) { metaBy[m.name.toLowerCase()] = m; });
  function metaFor(name) {
    var k = name.toLowerCase();
    if (metaBy[k]) return metaBy[k];
    for (var mk in metaBy) { if (mk.indexOf(k.slice(0, 40)) === 0 || k.indexOf(mk.replace(/\.\.\.$|…$/, '').slice(0, 40)) === 0) return metaBy[mk]; }
    return null;
  }

  /* Rank: low-accuracy count, then overconfidence as tiebreak. If only metacognition data, rank by overconfident %. */
  var ranked;
  if (rec.concepts.length) {
    ranked = rec.concepts.map(function (c) { var m = metaFor(c.name); return { name: c.name, low: c.low, over: m ? m.over : null }; })
      .sort(function (a, b) { return (b.low - a.low) || ((b.over || 0) - (a.over || 0)); });
  } else {
    ranked = rec.meta.map(function (m) { return { name: m.name, low: null, over: m.over }; }).sort(function (a, b) { return b.over - a.over; });
  }
  var overconf = rec.meta.slice().sort(function (a, b) { return b.over - a.over; }).filter(function (m) { return m.over >= 20; }).slice(0, 3);

  /* ---------- UI ---------- */
  var old = document.getElementById('ci-overlay'); if (old) old.remove();
  var box = document.createElement('div');
  box.id = 'ci-overlay';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ci-title');
  box.style.cssText = 'position:fixed;inset:20px;z-index:2147483647;background:#fff;color:' + C.ink + ';border:2px solid ' + C.navy + ';border-radius:6px;padding:20px;overflow:auto;font:16px/1.5 Arial,Helvetica,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.35);text-align:left';
  var wk = guessWeek(title);
  var btn = 'background:' + C.navy + ';color:#fff;border:0;border-radius:4px;padding:8px 14px;margin:0 8px 8px 0;font:inherit;cursor:pointer';
  var btn2 = 'background:#fff;color:' + C.navy + ';border:2px solid ' + C.navy + ';border-radius:4px;padding:6px 12px;margin:0 8px 8px 0;font:inherit;cursor:pointer';

  var opts = WEEKS.map(function (w) { return '<option value="' + w.wk + '"' + (w.wk === wk ? ' selected' : '') + '>' + esc(w.label) + '</option>'; }).join('');
  var conceptRows = ranked.map(function (c, i) {
    return '<li><label><input type="checkbox" data-i="' + i + '"' + (i < 2 ? ' checked' : '') + '> ' + esc(c.name) +
      ' <span style="color:#444">(' + (c.low != null ? c.low + ' low accuracy' : '') + (c.low != null && c.over != null ? ', ' : '') + (c.over != null ? c.over + '% overconfident' : '') + ')</span></label></li>';
  }).join('');

  box.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
    '<h2 id="ci-title" style="margin:0 0 4px;color:' + C.navy + ';font-size:22px">Check-in Builder</h2>' +
    '<button type="button" id="ci-close" style="' + btn2 + '">Close (Esc)</button></div>' +
    '<p style="margin:0 0 12px">Report: <strong>' + esc(title || 'unknown') + '</strong>. Concepts read: ' + rec.concepts.length + '. Metacognition rows read: ' + rec.meta.length + '.</p>' +
    (ranked.length ? '' : '<p role="alert" style="color:' + C.warn + ';font-weight:bold">No concept table found on this page. Open the SmartBook report, choose Challenging Concepts &gt; View more, then run this again.</p>') +
    (rec.concepts.length && !rec.meta.length && !inj ? '<p style="background:' + C.soft + ';padding:8px;border-left:4px solid ' + C.navy + '">Optional: open Learners\' Metacognition &gt; View more and run this again to flag concepts students got wrong with high confidence.</p>' : '') +
    (!rec.concepts.length && rec.meta.length ? '<p style="background:' + C.soft + ';padding:8px;border-left:4px solid ' + C.navy + '">Metacognition saved. Now open Challenging Concepts &gt; View more and run this again for the full check-in.</p>' : '') +
    '<p style="margin:12px 0 4px"><label for="ci-week"><strong>Week (sets the skill item):</strong></label> <select id="ci-week" style="font:inherit;padding:4px">' + opts + '</select></p>' +
    '<p id="ci-examnote" style="margin:4px 0;color:' + C.warn + '"></p>' +
    (ranked.length ? '<fieldset style="border:1px solid ' + C.line + ';padding:8px 12px;margin:12px 0"><legend><strong>Entry items</strong> (top 2 checked; plan caps it at 2)</legend><ul id="ci-list" style="list-style:none;padding:0;margin:0">' + conceptRows + '</ul></fieldset>' : '') +
    '<h3 style="margin:16px 0 4px;color:' + C.navy + ';font-size:18px"><label for="ci-text">Check-in to project (edit freely)</label></h3>' +
    '<textarea id="ci-text" rows="16" style="width:100%;box-sizing:border-box;font:16px/1.5 Arial,Helvetica,sans-serif;padding:8px;border:1px solid #555"></textarea>' +
    '<div style="margin-top:8px"><button type="button" id="ci-present" style="' + btn + '">Present full screen</button>' +
    '<button type="button" id="ci-copy" style="' + btn + '">Copy text</button>' +
    '<button type="button" id="ci-dl" style="' + btn + '">Download for class (.html)</button>' +
    '<button type="button" id="ci-ai" style="' + btn2 + '">Copy AI prompt</button></div>' +
    '<p id="ci-status" role="status" aria-live="polite" style="margin:4px 0;min-height:1.5em"></p>' +
    '<h3 style="margin:16px 0 4px;color:' + C.navy + ';font-size:18px">Faculty notes (not projected)</h3><div id="ci-notes"></div>' +
    '<p style="font-size:14px;color:#444;margin-top:16px">Runs only in this browser. Nothing is sent anywhere, and no student names are read or saved.</p>';
  document.body.appendChild(box);

  var $ = function (id) { return box.querySelector('#' + id); };
  function week() { var v = +$('ci-week').value; for (var i = 0; i < WEEKS.length; i++) if (WEEKS[i].wk === v) return WEEKS[i]; return WEEKS[0]; }
  function picked() {
    var out = []; box.querySelectorAll('#ci-list input:checked').forEach(function (c) { out.push(ranked[+c.getAttribute('data-i')]); }); return out;
  }
  function item(c) {
    var b = findQ(c.name), text, key;
    if (b && b.c) {
      var sh = shuffled(b);
      text = b.q + '\n' + sh.opts.map(function (o, i) { return '   ' + 'ABCD'.charAt(i) + ') ' + o; }).join('\n');
      key = sh.ans + '. ' + b.why;
    } else if (b) { text = b.q; key = b.ans + '. ' + b.why; }
    else { text = fallback(c.name); key = null; }
    if (c.over != null && c.over >= 20) text += '\n   Heads up: many of you were confident here and still missed it. Commit to an answer first.';
    return { text: text, key: key, name: c.name };
  }
  function build() {
    var w = week(), items = picked().map(item), n = 1, t = 'Check-in (no notes, 15 min)\n\n';
    if (items.length) {
      t += 'Warm-up: answer on your own (1-2 min each), then compare with a neighbor.\n';
      items.forEach(function (it) { t += '\n' + (n++) + '. ' + it.text + '\n'; });
      t += '\n';
    }
    t += (n) + '. Skill: ' + w.skill + '\n' + w.q + '\n';
    $('ci-text').value = t;
    $('ci-examnote').textContent = w.afterExam ? 'Week after an exam: the plan says use the entry slot for the 1-2 most-missed exam items first.' : '';
    var notes = '<p style="margin:4px 0"><strong>Answers</strong></p><ol style="margin:0 0 8px">';
    items.forEach(function (it) { notes += '<li>' + (it.key ? esc(it.key) : 'No pre-written answer for "' + esc(it.name.replace(/\.\s*$/, '')) + '." Click Preview Sample Question in Connect to see the SmartBook item.') + '</li>'; });
    notes += '<li>' + esc(w.a) + '</li></ol>';
    if (overconf.length) notes += '<p style="margin:4px 0"><strong>Most overconfident concepts</strong> (wrong with high confidence; prime misconception targets):</p><ul style="margin:0">' +
      overconf.map(function (m) { return '<li>' + esc(m.name) + ': ' + m.over + '%</li>'; }).join('') + '</ul>';
    $('ci-notes').innerHTML = notes;
  }
  function pageHtml(text) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Check-in</title><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
      '<body style="margin:0;background:#fff;color:#1b1b1b;font:clamp(20px,3vw,40px)/1.45 Arial,Helvetica,sans-serif"><main style="max-width:1400px;margin:0 auto;padding:3vw;white-space:pre-wrap">' + esc(text) + '</main></body></html>';
  }
  function close() { box.remove(); document.removeEventListener('keydown', onKey, true); }
  function onKey(e) { if (e.key === 'Escape' && !document.getElementById('ci-present-layer')) close(); }

  box.addEventListener('change', function (e) { if (e.target.id === 'ci-week' || e.target.type === 'checkbox') build(); });
  $('ci-close').onclick = close;
  $('ci-copy').onclick = function () {
    var ta = $('ci-text');
    (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function () { $('ci-status').textContent = 'Copied.'; },
      function () { ta.select(); document.execCommand('copy'); $('ci-status').textContent = 'Copied.'; });
  };
  $('ci-ai').onclick = function () {
    var ps = picked();
    var txt = 'You write quick check-in questions for a community college non-majors biology class (BIOL 107, Benton Harbor, Michigan). Students just did a SmartBook pre-work; these learning objectives were the most missed (number = learners with low accuracy):\n' +
      ps.map(function (c) { return '- ' + c.name + (c.low != null ? ' (' + c.low + ')' : ''); }).join('\n') +
      '\n\nFor EACH objective, write one multiple-choice question students can answer in about 1 minute with no notes. Rules: 4 choices, exactly one correct; wrong choices target common misconceptions; the correct choice must NOT be the longest; vary which letter is correct; plain intro-level language; use a local example (Lake Michigan, Benton Harbor, southwest Michigan) only where natural; no "all/none of the above". Then give an answer key with a one-sentence explanation for each.';
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { $('ci-status').textContent = 'AI prompt copied. Paste it into Claude or any AI chat.'; },
      function () { $('ci-text').value = txt; $('ci-text').select(); $('ci-status').textContent = 'Clipboard blocked: the prompt is in the box above, selected. Press Ctrl+C.'; });
  };
  $('ci-dl').onclick = function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pageHtml($('ci-text').value)], { type: 'text/html' }));
    a.download = 'check-in-week-' + week().wk + '.html'; document.body.appendChild(a); a.click(); a.remove();
    $('ci-status').textContent = 'Downloaded. Open it on the classroom computer to project.';
  };
  $('ci-present').onclick = function () {
    var layer = document.createElement('div');
    layer.id = 'ci-present-layer'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', 'Check-in, presentation view');
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;color:#1b1b1b;overflow:auto;font:clamp(20px,3vw,40px)/1.45 Arial,Helvetica,sans-serif;padding:3vw;white-space:pre-wrap;text-align:left';
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Exit (Esc)';
    b.style.cssText = 'position:fixed;top:10px;right:10px;font:16px Arial,sans-serif;' + btn2;
    var body = document.createElement('div'); body.textContent = $('ci-text').value;
    layer.appendChild(b); layer.appendChild(body); document.body.appendChild(layer);
    function exit() { layer.remove(); document.removeEventListener('keydown', k, true); if (document.fullscreenElement) document.exitFullscreen(); $('ci-present').focus(); }
    function k(e) { if (e.key === 'Escape') { e.preventDefault(); exit(); } }
    b.onclick = exit; document.addEventListener('keydown', k, true); b.focus();
    if (layer.requestFullscreen) layer.requestFullscreen().catch(function () {});
    document.addEventListener('fullscreenchange', function f() { if (!document.fullscreenElement) { document.removeEventListener('fullscreenchange', f); if (layer.isConnected) exit(); } });
  };
  document.addEventListener('keydown', onKey, true);
  build();
  $('ci-close').focus();
})();
