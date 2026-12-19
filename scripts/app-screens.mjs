// These are build-time components. Only the selected skill's sample screens ship on its page.
import { symbol } from './workflow-experience.mjs';

export const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const group = (cls, items) => `<div class="sd-${cls}">${items.join('')}</div>`;
const note = (s) => `<div class="sd-note">${escape(s)}</div>`;
const code = (s) => `<pre class="sd-code">${escape(s)}</pre>`;
const stat = (label, value) =>
  `<div class="sd-stat"><small>${escape(label)}</small><b>${escape(value)}</b></div>`;
const metrics = (...pairs) =>
  group(
    'metrics',
    pairs.map((pair) => stat(...pair)),
  );
const row = (ico, key, value, hot = false) =>
  `<div class="sd-row${hot ? ' sd-hot' : ''}">${symbol(ico)}<span>${escape(key)}</span><b>${escape(value)}</b></div>`;
const rows = (...items) =>
  group(
    'rows',
    items.map((x) => row(...x)),
  );
const flow = (...items) =>
  group(
    'flow',
    items.map(([ico, text]) => `<div>${symbol(ico)}<strong>${escape(text)}</strong></div>`),
  );
const bars = (items, max) =>
  group(
    'bars',
    items.map(
      ([label, value, text]) =>
        `<div><span>${escape(label)}</span><i><em style="--value:${(value / max) * 100}%"></em></i><b>${escape(text ?? value)}</b></div>`,
    ),
  );
const quote = (author, line) =>
  `<div class="sd-say"><b>${escape(author)}</b><span>“${escape(line)}”</span></div>`;
const screen = (title, body) =>
  `<div class="sd-view"><div class="sd-title">${escape(title)}</div>${body}</div>`;
const graph = (label, body, w = 400, h = 126) =>
  `<svg class="sd-drawing" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(label)}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${body}</svg>`;
const orange = '#fd5904',
  paper = '#fffaf2',
  black = '#090908';
const tag = (x, y, t, size = 14) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="currentColor" stroke="none">${escape(t)}</text>`;
const line = (d, color = black, width = 2, cls = '') =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" class="${cls}"/>`;
const box = (x, y, w, h, fill = paper, r = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const circle = (x, y, r, fill = paper) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

function mapView(type, alt) {
  const road = type === 'road',
    shade = type === 'shade';
  const path = alt ? 'M36 98H112L156 134H277L332 77V41H365' : 'M36 98H112L165 41H365';
  const blocks = times(6, (i) =>
    box(6 + (i % 3) * 131, 6 + Math.floor(i / 3) * 77, 125, 70, ['#f6ecdd', '#f3e2cc', '#f6ecdd'][i % 3], 6),
  );
  const drawing =
    `<g stroke="none">${blocks}</g>` +
    line(
      'M6 98H112L165 41H396M35 155L171 12M112 98L156 134H277L395 10M331 8V153M81 1V150M11 41H161M213 5V149',
      paper,
      10,
    );
  if (road)
    return graph(
      'Route from Station to Park via the junction',
      drawing +
        line(alt ? 'M112 98L165 41H365' : 'M112 98L156 134H277L332 77V41H365', '#b4a999', 4) +
        line(path, black, 8) +
        line(path, orange, 4, 'sd-trace') +
        circle(36, 98, 7, orange) +
        circle(112, 98, 6) +
        circle(365, 41, 7, orange) +
        tag(43, 81, 'Station', 16) +
        tag(86, 124, 'Junction', 15) +
        tag(362, 25, 'Park', 16) +
        tag(229, 28, 'Toll road', 15) +
        tag(237, 121, 'Local road', 15),
      400,
      158,
    );
  const sites = shade ? ['North', 'West', 'East'] : ['West', 'Lake', 'Hill'];
  return graph(
    shade ? 'Park observations in three neighbourhoods' : 'Sample library locations',
    drawing +
      sites
        .map((s, i) => {
          if (!shade && alt && i !== 1) return '';
          const x = [68, 202, 336][i],
            y = [54, 78, 46][i];
          const value = shade ? (alt ? [32, 68, 46] : [6, 3, 4]) : [18, 21, 19];
          const hot = shade ? value[i] === Math.max(...value) : i === (alt ? 1 : 0);
          return (
            circle(x, y, shade ? 12 + value[i] * (alt ? 0.28 : 2.8) : 21, hot ? orange : paper) +
            tag(x, y + 5, shade ? value[i] + (alt ? '%' : '') : value[i] - 12 + 'pm') +
            tag(x, y + 47, s)
          );
        })
        .join(''),
    400,
    152,
  );
}

function seats(variant) {
  return graph(
    'Seat map experiment, two variants',
    times(2, (j) => {
      const x = 16 + j * 202;
      return (
        tag(x + 80, 17, j ? 'B · By row' : 'A · By section') +
        times(24, (i) =>
          box(
            x + 21 * (i % 8) + (i % 8 > 3 ? 5 : 0),
            30 + 23 * Math.floor(i / 8),
            15,
            15,
            (j ? i >= 8 && i < 16 : i % 8 < 4) ? orange : paper,
            3,
          ),
        ) +
        tag(x + 80, 118, variant ? 'First visits' : 'All visitors', 13)
      );
    }),
  );
}

function drawings(id, v) {
  switch (id) {
    case '21':
      return graph(
        'Two conceptual pickup forms',
        times(2, (j) => {
          const x = 46 + j * 190;
          return (
            box(x, 5, 118, 134, paper, 9) +
            line(`M${x + 45} 14h28`) +
            tag(x + 59, 35, j ? 'Repeat' : 'First visit', 13) +
            times(j ? 2 : 3, (i) => box(x + 12, 45 + i * 19, 94, 12, j && i === 0 ? '#ffdabd' : paper, 3)) +
            box(x + 12, 108, 94, 19, j === Number(v) ? orange : paper) +
            tag(x + 59, 122, j ? 'Rebook' : 'Continue', 12)
          );
        }),
        400,
        144,
      );
    case '23':
      return graph(
        'Proposed intercom messages',
        ['Visitor', 'Desk', 'Resident']
          .map((label, i) => tag(55 + i * 145, 18, label) + line(`M${55 + i * 145} 27v113`, '#ab9e8f'))
          .join('') +
          line('M55 55H200l-8 -5m8 5 -8 5M200 90H345l-8 -5m8 5 -8 5', 'currentColor', 2, 'sd-trace') +
          tag(127, 46, 'Request') +
          tag(272, 81, 'Notify') +
          line(v ? 'M200 124h50v15h-50l7 -4m-7 4 7 4' : 'M345 131H200l8 -5m-8 5 8 5', orange, 3, 'sd-trace') +
          tag(v ? 308 : 271, v ? 133 : 120, v ? 'Expired' : 'Approve'),
        400,
        152,
      );
    case '24': {
      const w = v ? 282 : 252,
        x = v ? 65 : 74;
      return graph(
        'Cabinet inside a 90 centimetre alcove',
        line('M65 151V36H335V151M65 23V7M335 23V7M65 14H152M248 14H335') +
          tag(200, 19, '90 cm') +
          box(x, 51, w, 94, paper, 0) +
          line(`M${x} 82h${w}M${x} 113h${w}M${x + w / 2} 51v94`) +
          times(5, (i) =>
            box(x + 9 + i * 13, 58 + (i % 2) * 6, 10, 23 - (i % 2) * 6, i % 2 ? orange : paper, 1),
          ) +
          tag(x + w * 0.75, 104, v ? '94 cm' : '84 cm') +
          (v ? box(335, 51, 12, 94, orange, 0) : line('M65 42h9M326 42h9', orange, 4)),
        400,
        156,
      );
    }
    case '31':
      return graph(
        'Evening electricity readings',
        [4, 3, 6, 5, 8, 4, 2]
          .map((n, i) => {
            const x = 15 + i * 55;
            return (
              box(x, 116 - n * 11, 38, n * 11, n === 8 ? orange : paper, 3) +
              tag(x + 19, 108 - n * 11, n * (v ? 6 : 1), 13) +
              tag(x + 19, 137, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], 12)
            );
          })
          .join('') + line('M6 116H394'),
        400,
        147,
      );
    case '41':
      return graph(
        'Simulated vocal and backing waveforms',
        times(2, (j) => {
          const y = v ? (j ? 94 : 32) : 43 + j * 63;
          return (
            tag(39, y + 5, j ? 'Backing' : 'Vocals', 16) +
            `<g opacity="${v && !j ? 0.2 : 1}">${times(63, (i) => {
              const h =
                (4 + Math.abs(Math.sin(i * 0.51 + j * 3.1) * Math.cos(i * 0.23 + j)) * 17) *
                (v ? (j ? 1.8 : 0.45) : 1);
              // Math.sin and Math.cos can differ in the last bit across platforms.
              // Keep subpixel precision while producing identical static SVG paths.
              return line(`M${(85 + i * 4.85).toFixed(3)} ${(y - h).toFixed(3)}v${(h * 2).toFixed(3)}`, j ? orange : black, 2.6);
            })}</g>`
          );
        }) +
          line('M229 19V140', black, 1.4) +
          tag(229, 13, '00:12 · Chorus', 15),
        400,
        147,
      );
  }
}

// Each function presents the sample information and its response to a visitor choice.
const scenes = {
  '01': (v) =>
    screen(
      'Six interviews',
      v
        ? rows(
            ['messages-square', '“I only have a mat.”', 'P1'],
            ['messages-square', '“No weights here.”', 'P3'],
            ['messages-square', '“No gear at home.”', 'P6'],
          ) + note('What could you use at home?')
        : bars(
            [
              ['Equipment', 3],
              ['Timing', 2],
              ['Pace', 1],
            ],
            3,
          ) + note('Equipment · “No weights.” / Timing · “Late shift.” / Pace · “Too fast.”'),
    ),
  '02': (v) =>
    screen(
      'Lunch orders per day',
      bars(
        [
          ['Nearby', 2000],
          ['In range', 800],
          ['Trials', v ? 120 : 80],
        ],
        2000,
      ) + metrics(['Trial rate', v ? '15%' : '10%'], ['Potential orders', v ? 120 : 80]),
    ),
  '03': (v) =>
    screen(
      v ? 'Cancellation terms' : 'First fee disclosure',
      rows(
        ['globe', 'Pine Inn', v ? 'Free · 24h' : 'Search', true],
        ['globe', 'Orchard', v ? 'No refunds' : 'Room'],
        ['globe', 'Harbour House', v ? 'Unknown' : 'Checkout'],
      ) + note('Source · Three sample booking screens'),
    ),
  '04': (v) =>
    screen(
      'North School · Pilot',
      v
        ? quote('Finance · May 8', 'Can the equipment budget cover software?') +
            rows(['circle-help', 'Budget category', 'Open', true], ['user-round', 'Owner', 'Finance lead'])
        : flow(['users', 'Teacher'], ['calculator', 'Finance'], ['user-round', 'Principal']) +
            note('Request → Budget review → Approval'),
    ),
  '05': (v) =>
    screen(
      'Why was dinner skipped?',
      flow(
        ['notebook-pen', 'Skip log'],
        [v ? 'circle-help' : 'clipboard-check', v ? 'No survey' : 'Survey'],
        ['sparkles', 'Swap items'],
      ) +
        note(v ? 'Needs more evidence · Reasons unknown' : 'Survey · “We ran out of rice.”') +
        row('flask-conical', 'Ingredient swaps', v ? 'Unverified' : 'Test next', true),
    ),
  '06': (v) =>
    screen(
      'Washing machine · Index',
      v
        ? rows(
            ['file-check', 'Service coverage', 'Terms p. 2', true],
            ['book-open', 'Check drain filter', 'Manual p. 18'],
          )
        : rows(
            ['book-open', 'Owner’s manual', '24 pages'],
            ['receipt', 'Store receipt', '1 page'],
            ['file-check', 'Warranty terms', '3 pages'],
          ),
    ),
  '07': (v) =>
    screen(
      'Taxi receipt · 19 June',
      group('split', [
        group('ticket', [note('Metro Cab'), note('Trip 0092'), stat('Total', v ? '₹480' : '₹4?0')]),
        group('scan', [
          note(v ? 'Clearer crop' : 'Unclear digit'),
          stat('Recorded total', v ? '₹480' : 'Blank'),
          note(v ? 'Confirmed' : 'Review needed'),
        ]),
      ]),
    ),
  '08': (v) =>
    screen(
      'Family letters · 1976',
      v
        ? quote('Letter 1', 'My sister Asha arrived today.') +
            quote('Letter 2', 'Leela joined Asha after lunch.') +
            note('Parent not identified')
        : graph(
            'A confirmed link and a possible relationship',
            line('M74 62H194') +
              '<path d="M194 62H328" stroke-dasharray="5 6"/>' +
              [74, 194, 328]
                .map(
                  (x, i) =>
                    circle(x, 62, 31, i === 1 ? orange : paper) + tag(x, 67, ['Dev', 'Asha', 'Leela'][i]),
                )
                .join('') +
              tag(132, 23, 'Siblings', 12) +
              tag(266, 23, 'Parent?', 12),
          ),
    ),
  '09': (v) =>
    screen(
      'Milo · Grooming',
      quote('You', v ? 'When is the next visit?' : 'When was the last visit?') +
        row(
          v ? 'circle-help' : 'calendar-clock',
          v ? 'No confirmed date' : 'Last groom',
          v ? 'Unknown' : '6 May',
          true,
        ) +
        note(v ? 'Care note · “Try June”' : 'Source · Receipt 104, 6 May'),
    ),
  10: (v) =>
    screen(
      'Requirement · Split by item',
      quote('Diner', 'I only had a drink.') +
        metrics(['Tea', v ? '₹150' : '₹60'], ['Pasta', v ? '₹330' : '₹240']) +
        row('clipboard-check', v ? '₹180 shared equally' : 'Sum of shares', v ? '₹480' : '₹300', true),
    ),
  11: (v) =>
    screen(
      'Return a jacket',
      flow(
        ['package', 'Pack'],
        [v ? 'scan-text' : 'calendar-clock', v ? 'Scan code' : 'Wait'],
        ['route', 'Collect'],
      ) +
        rows(
          ['user-round', 'Shopper', v ? 'Drop at locker' : 'Missed pickup'],
          ['briefcase-business', 'Courier', v ? 'Collect later' : 'Rebook slot'],
        ),
    ),
  12: (v) =>
    screen(
      'Reading roadmap',
      rows(
        ['compass', 'Goal', v ? 'Chapters opened' : 'Books finished', true],
        ['blocks', 'First', v ? 'Chapter previews' : 'Save page'],
        ['arrow-right', 'Then', v ? 'Recommendations' : 'Reminders'],
      ) + note('Proposed order · No dates committed'),
    ),
  13: (v) =>
    screen(
      'Priority by weighted points',
      bars(
        v
          ? [
              ['Repeat orders', 2],
              ['Shared lists', 1],
              ['Scan items', 0],
            ]
          : [
              ['Shared lists', 8],
              ['Repeat orders', 7],
              ['Scan items', 6],
            ],
        8,
      ) + note(v ? 'Impact − 2 × effort' : '2 × impact − effort'),
    ),
  14: (v) =>
    screen(
      'Seat map experiment',
      seats(v) +
        note(v ? 'Record first visit → Assign A or B → Book' : 'Assign A or B → Map view → Book') +
        note('Measure · Completed bookings per visitor'),
    ),
  15: (v) =>
    screen(
      'Seat 12B · Request 842',
      code(
        v
          ? 'POST /holds  →  timeout\nGET /holds/842  →  check first'
          : 'POST /holds  →  201 Created\nholdId = 842',
      ) +
        row(
          'shield-check',
          v ? 'Check before retry' : 'Hold confirmed',
          v ? 'Pending' : 'Issue ticket',
          true,
        ),
    ),

  16: (v) =>
    screen(
      'Your basket · Corner Slice',
      group('food', [
        graph(
          'Tomato pizza',
          circle(50, 50, 45, orange) +
            circle(50, 50, 38, paper) +
            line('M9 50H91M50 9V91M21 21L79 79M21 79L79 21') +
            times(8, (i) =>
              circle(50 + 26 * Math.cos(i * 0.785 + 0.39), 50 + 26 * Math.sin(i * 0.785 + 0.39), 5, orange),
            ),
          100,
          100,
        ),
        rows(['check', 'Margherita', '₹320'], ['check', 'Iced tea', '₹60']),
      ]) +
        row(v ? 'map-pin' : 'route', v ? 'Pick up at counter' : '18 Park Road', '₹' + (v ? 0 : 40)) +
        row('receipt', 'Order total', v ? '₹380' : '₹420', true),
    ),
  17: (v) =>
    screen(
      'Episode 14 · Sample code',
      flow(['mic', 'Episode'], ['code', v ? 'remove()' : 'save()'], ['database', 'write()']) +
        code(
          v
            ? 'remove(id) {\n  write(queue.filter(ep => ep.id !== id))\n}'
            : 'save(ep) {\n  write([...queue, ep])\n}',
        ) +
        note('queue.js · Both handlers call write()'),
    ),
  18: (v) =>
    screen(
      'Photo backup · Proposed design',
      flow(
        ['panels-top-left', 'Phone'],
        ...(v ? [['list-ordered', 'Queue']] : []),
        ['database', 'Store'],
        ['files', 'Preview'],
      ) +
        row('files', 'Beach.jpg', v ? 'Waiting' : 'Stored', true) +
        note(v ? 'Retry after reconnect · Key A84' : 'Storage confirms A84 → Create thumbnail'),
    ),
  19: (v) =>
    screen(
      'Chat with Ari · Retry log',
      quote('09:41 · msg 28', 'Meet by the fountain.') +
        (v
          ? row('shield-check', 'Second copy', 'Suppressed', true)
          : quote('09:41 · msg 29', 'Meet by the fountain.')) +
        code(v ? 'Expected · ID 28 → retry 28 → 1 copy' : 'Observed · ID 28 → retry 29 → 2 copies'),
    ),
  20: (v) =>
    screen(
      'Scanner v2.4 · Release review',
      rows(
        ['circle-check', 'Valid ticket', 'Pass'],
        ['circle-check', 'Duplicate blocked', 'Pass'],
        [v ? 'bug' : 'circle-check', 'Offline entry', v ? 'Fail' : 'Pass', true],
      ) + note(v ? 'Hold · Keep v2.3 and rerun offline checks' : 'Ready for operator review'),
    ),
  21: (v) =>
    screen(
      'Pickup · Concept sketches',
      drawings('21', v) +
        note(
          v
            ? 'Repeat booking · Check saved details, then rebook'
            : 'First booking · Address, date, time, review, confirm',
        ),
    ),
  22: (v, i) =>
    screen(
      'Court 2 · Friday',
      group(
        'times',
        ['5 pm', '6 pm', '7 pm'].map(
          (t, j) =>
            `<div class="${j === (i === 2 ? 2 : 1) ? 'sd-hot' : ''}">${t}<small>${j === 0 || (j === 1 && v) ? 'Taken' : j === (i === 2 ? 2 : 1) ? 'Held' : 'Free'}</small></div>`,
        ),
      ) +
        row(
          i === 1 ? 'circle-help' : 'calendar-range',
          i === 1 ? 'Choose a new time' : 'Sample booking',
          i === 1 ? '7 pm free' : v ? '7 pm' : '6 pm',
          true,
        ) +
        note(i === 1 ? '6 pm filled up. Select “Try 7 pm” to continue.' : 'Friday · Indoor court · 60 min'),
    ),
  23: (v) =>
    screen(
      'Guest request · Proposed sequence',
      drawings('23', v) +
        note(v ? 'No reply → Desk notified → No pass' : 'Resident approves → Desk issues pass'),
    ),
  24: (v) =>
    screen(
      'Front view · Fit check',
      drawings('24', v) + row('box', 'Clearance', v ? '4 cm over' : '6 cm free', true),
    ),
  25: (v) =>
    screen(
      'Birthday · Work assignments',
      flow(
        ['users', v ? '30 guests' : '12 guests'],
        ['map-pin', 'Room · 20'],
        ['send', v ? 'On hold' : 'Invites'],
      ) +
        rows(
          ['map-pin', 'Venue brief', v ? 'Find larger room' : 'Fits', true],
          ['list-checks', 'Catering brief', v ? 'Quote 30 meals' : 'Quote 12 meals'],
        ),
    ),
  26: (v) =>
    screen(
      'Fern · Routine preview',
      flow(
        ['calendar-clock', 'Day 3'],
        ['search', v ? 'Damp' : 'Dry'],
        [v ? 'calendar-range' : 'check', v ? 'Recheck' : 'Water'],
      ) +
        row('calendar-range', 'Next action', v ? 'Tomorrow' : 'Today', true) +
        note('Reminder preview only'),
    ),
  27: (v) =>
    screen(
      'Electricity bill · May',
      rows(
        [v ? 'lock-keyhole' : 'circle-check', 'Session', v ? 'Expired' : 'Active', true],
        ['calendar-range', 'Verify May', v ? 'Waiting' : 'Matched'],
        ['download', 'May.pdf', v ? 'Blocked' : 'Check copies'],
      ) + note(v ? 'Stop · Sign in manually to continue' : 'Plan · Skip the download if the file exists'),
    ),
  28: (v) =>
    screen(
      'Flight 316 · 18 August',
      flow(
        ['file-text', 'Email'],
        [v ? 'circle-help' : 'check', 'Validate'],
        ['calendar-range', 'Calendar'],
      ) +
        rows(
          ['send', 'Departure', v ? 'Missing' : '08:40'],
          ['calendar-clock', 'Calendar draft', v ? 'Held' : 'Ready', true],
        ),
    ),
  29: (v) =>
    screen(
      'Apartment 3 · Access preview',
      rows(
        ['list-checks', 'Chores', v ? 'View only' : 'Edit', true],
        ['calendar-clock', 'House calendar', 'View'],
        ...(v ? [] : [['receipt', 'My rent', 'View']]),
      ) + note(v ? 'Rent records hidden · Guest policy' : 'Residents see their own rent only'),
    ),
  30: (v) => {
    const data = [
      ['Food', 180, false],
      ['Shopping', 400, true],
      ['Food', 120, false],
      ['Shopping', 200, false],
    ];
    const selected = data.filter((r) => !v || !r[2]);
    const sum = (key) => selected.reduce((total, [cat, n]) => total + (key === cat ? n : 0), 0);
    return screen(
      'Purchase totals · Sample data',
      code(
        'SELECT category, SUM(amount) FROM orders' +
          (v ? '\nWHERE refunded = 0' : '') +
          '\nGROUP BY category',
      ) +
        bars(
          ['Food', 'Shopping'].map((key) => [key, sum(key), '₹' + sum(key)]),
          600,
        ) +
        note('Rows · ' + selected.map((r) => '₹' + r[1] + (r[2] ? ' (refund)' : '')).join(' + ')),
    );
  },
  31: (v) =>
    screen(
      'Evening use · ' + (v ? '₹ per day' : 'kWh per day'),
      drawings('31', v) + note(v ? 'Sample tariff · ₹6 per kWh' : 'Meter records · 6 to 10 pm'),
    ),
  32: (v) =>
    screen(
      'First lesson · Weekly cohort',
      bars(
        v
          ? [
              ['Sign-ups', 60],
              ['Started', 40],
              ['Reviewed', 12],
            ]
          : [
              ['Sign-ups', 100],
              ['Started', 80],
              ['Reviewed', 40],
            ],
        v ? 60 : 100,
      ) +
        row('filter', 'Start to review', v ? '70% missing' : '50% drop', true) +
        note(v ? 'Review events missing on one app version' : 'Combined sample · Check event coverage'),
    ),
  33: (v) =>
    screen(
      'Returns · Reply check',
      quote('Section 3', 'Refunds take 3 to 5 days.') +
        rows(
          [v ? 'circle-help' : 'check', 'A · 3 to 5 days', v ? 'Add citation' : 'Accurate', true],
          ['bug', 'B · Instant', 'Unsupported'],
        ) +
        note('Illustrative policy review'),
    ),
  34: (v) =>
    screen(
      'Return flights · Budget range',
      bars(
        ['Low', 'Typical', 'High'].map((s, i) => {
          const n = (i + 2) * 2 * (v ? 4 : 2);
          return [s, n, '₹' + n + ',000'];
        }),
        32,
      ) + note((v ? '4' : '2') + ' travellers · ₹4k / ₹6k / ₹8k each'),
    ),
  35: (v) =>
    screen(
      'June pass · ₹1,200',
      flow(
        ['receipt', 'Invoice'],
        [v ? 'circle-help' : 'check', v ? 'Failed' : 'Paid'],
        ['file-check', v ? 'Open' : 'Closed'],
      ) +
        row('calculator', 'Sample balance', v ? '₹1,200' : '₹0', true) +
        note(v ? 'Next · Verify status before retrying' : 'Renewal recorded in the example'),
    ),
  36: (v) =>
    screen(
      'Chocolate cake · ₹500',
      bars(
        [
          ['Direct costs', 300, '₹300'],
          ['Delivery', v ? 80 : 50, v ? '₹80' : '₹50'],
          ['Remaining', v ? 120 : 150, v ? '₹120' : '₹150'],
        ],
        300,
      ) + metrics(['Contribution', v ? '₹120' : '₹150'], ['Share', v ? '24%' : '30%']),
    ),
  37: (v) =>
    screen(
      'Today · Service board',
      rows(
        ['calendar-clock', 'Leak · overdue', v ? 'Needs owner' : 'Dev', true],
        ['calendar-range', 'Fan · 2 pm', v ? 'Needs owner' : 'Dev'],
        ['user-round', 'Lock · 4 pm', 'Tara'],
      ) + note(v ? 'Proposed · Ravi for leak, Kim for fan' : 'First action · Check the overdue repair'),
    ),
  38: (v) =>
    screen(
      'Counter · People on shift',
      bars(
        [
          ['8 to 10', v ? 3 : 2, (v ? 3 : 2) + ' of 3'],
          ['10 to 12', 3, '3 of 3'],
          ['12 to 2', v ? 2 : 3, (v ? 2 : 3) + ' of 3'],
        ],
        3,
      ) + row('calendar-clock', 'One person short', v ? '12 to 2' : '8 to 10', true),
    ),
  39: (v) =>
    screen(
      'Book club · Sample transcript',
      rows(
        ['messages-square', 'Saturday works for us.', '00:05'],
        ['user-round', 'I’ll book the hall by Friday.', '00:14', v],
        ['check', 'Let’s meet at noon.', '00:21'],
      ) + note(v ? 'Maya · Book the hall by Friday · 00:14' : 'Decision · Saturday at noon'),
    ),
  40: (v) =>
    screen(
      'The Lantern · Timing preview',
      group(
        'phrases',
        ['Mira paused,', 'then followed', 'the tiny light', 'home.'].map(
          (s, i) =>
            `<div style="--cue:${i * (v ? 3 : 2)}s;--quick:${i * 0.8}s"><b>${i * (v ? 3 : 2)}s</b><span>${s}</span></div>`,
        ),
      ) + row('calendar-clock', 'Estimated duration', v ? '12 seconds' : '8 seconds', true),
    ),
  41: (v) =>
    screen(
      'Rehearsal · Visual simulation',
      drawings('41', v) +
        note(v ? 'Backing track highlighted · Chorus at 00:12' : 'Verse → Chorus · Two illustrated tracks'),
    ),
  42: (v) =>
    screen(
      'Tomato toast · Storyboard',
      group(
        'shots',
        (v
          ? [
              ['Chop + mix', '5s'],
              ['Toast', '5s'],
              ['Reveal', '5s'],
            ]
          : [
              ['Chop', '6s'],
              ['Mix', '8s'],
              ['Toast', '10s'],
              ['Reveal', '6s'],
            ]
        ).map(([s, t], i) => `<div>${shot(s)}<b>${s}</b><small>${t}</small></div>`),
      ),
    ),
  43: (v) =>
    screen(
      'Search preview · Meadow Loop',
      group('snippet', [
        note('TrailNotes / meadow-loop'),
        `<strong>${v ? 'Easy walks with kids · Meadow Loop' : 'Weekend hikes · Meadow Loop'}</strong>`,
        note('2 km through the orchard. Trailhead by the station.'),
      ]) + row('search', v ? 'Missing details' : 'Move up', v ? 'Terrain, stops' : 'Length, access', true),
    ),
  44: (v) =>
    screen(
      'Bike share · Launch brief',
      rows(
        ['users', 'Audience', v ? 'Students' : 'Commuters'],
        ['megaphone', 'Message', v ? 'Ride to class' : 'Skip the wait'],
        ['map-pin', 'Channel', v ? 'Campus stalls' : 'Station signs'],
      ) + note(v ? 'Before launch · Check campus parking' : 'Before launch · Confirm morning fleet size'),
    ),
  45: (v) =>
    screen(
      'Same-day flowers · Draft',
      group('snippet', [
        row(v ? 'messages-square' : 'send', v ? 'WhatsApp' : 'Email draft', 'BloomPost'),
        `<strong>${v ? 'Fresh bouquets today. Reply by 2 pm to order.' : 'A bouquet on their doorstep today'}</strong>`,
        note(
          v
            ? 'Same-day delivery'
            : 'Reply by 2 pm to order fresh flowers for delivery today.',
        ),
      ]) + note('Offer · Same-day delivery · 2 pm cutoff'),
    ),
  46: (v) =>
    screen(
      'Listing test · Proposed',
      bars(
        v
          ? [
              ['Relist opened', 90],
              ['Details ready', 35],
              ['Published', 30],
            ]
          : [
              ['Drafts', 90],
              ['Photo added', 42],
              ['Published', 39],
            ],
        90,
      ) +
        note(
          v
            ? 'Test · Reuse details. Track time to publish.'
            : 'Test · Show photo tips. Track photo completion.',
        ),
    ),
  47: (v) =>
    screen(
      'Product designer · Sample jobs',
      rows(
        ['panels-top-left', 'Nook · UI design', 'Remote', true],
        ...(v
          ? []
          : [
              ['panels-top-left', 'Spool · UX', 'On-site'],
              ['code', 'Acre · Front end', 'On-site'],
            ]),
        ['circle-help', 'Bend · Design', 'Unknown'],
      ) + note(v ? 'Nook matches · Verify Bend separately' : 'Portfolio match · Nook and Spool'),
    ),
  48: (v) =>
    screen(
      'Practice story · Sample notes',
      rows(
        ['user-round', 'Situation', 'Slow intake'],
        ['list-checks', 'Task', v ? 'Align the team' : 'Cut wait'],
        ['notebook-pen', 'Action', v ? 'Led a vote' : 'Shorter form'],
        ['chart-spline', 'Result', v ? 'Ask for evidence' : 'Wait fell 5 min', true],
      ),
    ),
  49: (v) =>
    screen(
      'Study spaces · Sample district',
      v
        ? mapView('library', true) + note('Lake · 900 m · 16 seats · Closes 9 pm')
        : mapView('library', false) +
            note('West · 450 m · 8 seats / Lake · 900 m · 16 seats / Hill · 800 m · 10 seats'),
    ),
  50: (v) =>
    screen(
      'Station to Park',
      mapView('road', v) + metrics(['Journey', v ? '36 min' : '24 min'], ['Tolls', v ? '₹0' : '₹120']),
    ),
  51: (v) =>
    screen(
      v ? 'Share of paths in shade' : 'Parks by neighbourhood',
      mapView('shade', v) + note(v ? 'Circle size · % shaded paths' : 'Circle size · Number of parks'),
    ),
  52: (v) =>
    screen(
      'Station visits · Field notes',
      v
        ? quote('North · Visit 03', 'I walked past the unmarked entrance.') +
            quote('West · Visit 07', 'The sign faces the other way.') +
            note('Test · Count unassisted arrivals with a new sign')
        : bars(
            [
              ['No signs', 5],
              ['Broken tap', 3],
              ['Working', 4],
            ],
            6,
          ) + note('12 sample observations · Three areas'),
    ),
};

function shot(s) {
  const drawing =
    s === 'Toast' || s === 'Reveal'
      ? box(17, 10, 55, 40, '#ffddbd', 9) +
        box(22, 15, 45, 30) +
        (s === 'Reveal'
          ? circle(35, 26, 8, orange) + circle(54, 34, 8, orange) + line('M45 5V1M75 11l6-5M11 11 5 5')
          : '')
      : s === 'Mix'
        ? line('M13 21Q43 76 76 21ZM49 28L64 6') + circle(34, 24, 7, orange)
        : circle(35, 31, 15, orange) + line('M36 16L30 9M35 17L42 9M52 44L71 6M58 28l9 5', black, 3);
  return graph(s, drawing, 90, 60);
}

export function sampleScreen([label, ...fields]) {
  const content =
    fields.length === 6
      ? rows(...[0, 2, 4].map((i) => ['file-text', fields[i], fields[i + 1]]))
      : group(
          'notes',
          fields.map((line) => note(line)),
        );
  return screen(label, group('source', [content]));
}

export function appScreen(id, index) {
  return scenes[id](index !== 0, index);
}
