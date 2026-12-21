// All game content lives here. Edit text freely; keep the ids (the short words before the colons) unchanged.

export const ACTIVITIES = {
  spot: {
    name: 'Spot the Difference',
    skill: 'Compare a working setup with a broken one',
    minutes: 3,
    how: 'Click every difference on the customer\'s screen. +100 per find, double points after 3 in a row, -25 for a wrong click. Each team has 2 hints.',
    debrief: {
      title: 'You compared a broken setup with a known-good one',
      intro: 'The working site was your reference. Every difference you found is a real cause we see in the support queue.',
      rows: [
        ['Active only toggle was on', 'A filter or view setting hides records, so the customer thinks data is missing.', 'Check filters and view settings first'],
        ['Date range ended last month', '"The report is empty" because the date range doesn\'t include today.', 'Confirm the inputs before the output'],
        ['GST column was missing', 'A user\'s screen layout differs from the one in the guide.', 'Compare with a known-good setup'],
        ['Database showed TEST_AU', 'The customer is logged into Test, not Live.', 'Verify the environment'],
        ['Role showed Read only', 'Buttons are greyed out because of permissions, not a bug.', 'Find what changed, then isolate it']
      ],
      discuss: ['Which difference would a customer be least likely to mention on the phone?', 'What would you ask to find it without seeing their screen?']
    }
  },
  twenty: {
    name: '20 Questions: Fault Edition',
    skill: 'Narrow down a problem with yes/no questions',
    minutes: 8,
    how: 'The host is thinking of something that\'s broken and why. Ask yes/no questions (one at a time per team). Everyone sees every answer. Guess the fault: the fewer questions used, the more points. A wrong guess costs 25.',
    debrief: {
      title: 'Good questions halve the problem',
      intro: 'The best questions split the possibilities in two. "Does it have power?" rules out half the causes in one go.',
      rows: [
        ['Broad questions first ("Is it electrical?")', 'Start wide: is it one user or everyone, one screen or the whole system?', 'Scope the problem'],
        ['Questions that rule things out', 'Each answer should remove a group of causes, not just one.', 'Divide and conquer'],
        ['Learning from other teams\' questions', 'Read the ticket history and notes before you ask the customer again.', 'Use what\'s already known'],
        ['Guessing too early cost points', 'Jumping to a fix before you understand the problem wastes the customer\'s time.', 'Diagnose before you fix']
      ],
      discuss: ['Which question gave away the most information?', 'Which questions could you have skipped?']
    }
  },
  auction: {
    name: 'Question Auction',
    skill: 'Choose which questions are worth asking',
    minutes: 8,
    how: 'Your team has 100 points to spend. Buy questions to reveal the answers, then pick the root cause. Correct diagnosis: 100 + the points you have left. A wrong diagnosis costs 20.',
    debrief: {
      title: 'Every question costs the customer\'s time',
      intro: 'The teams that won didn\'t ask the most questions. They asked the ones that pointed at the cause.',
      rows: [
        ['Cheap questions that confirmed the obvious', 'Questions the customer already answered in their first message.', 'Read before you ask'],
        ['"What changed?" was worth buying', 'Most faults follow a change: an update, a new setting, a new person.', 'Find what changed'],
        ['Asking another device or person to test', 'Getting a colleague or another user to try it isolates the cause.', 'Isolate the variable'],
        ['Wrong diagnosis cost points', 'A wrong fix means a reopened ticket and a frustrated customer.', 'Verify before you close']
      ],
      discuss: ['Which question would you buy first next time, and why?', 'What would the "What changed?" question sound like on a real call?']
    }
  },
  vague: {
    name: 'The Vague Customer',
    skill: 'Draw out the details the customer doesn\'t know matter',
    minutes: 10,
    how: 'The host plays a customer who only answers exactly what you ask. Ask questions to find the real problem, then send your diagnosis. Great questions earn a star (+25). A correct diagnosis earns 100, and the first team gets 50 extra.',
    debrief: {
      title: 'Customers don\'t know which details matter',
      intro: '"It\'s broken" is where every conversation starts. Your questions turn it into a problem you can solve.',
      rows: [
        ['Closed questions got one-word answers', 'Yes/no questions confirm, but they don\'t uncover new facts.', 'Open questions to explore'],
        ['"When did it start?" unlocked the story', 'Timing points to what changed.', 'Build a timeline'],
        ['"Is it everywhere or just one place?"', 'Scope tells you if it\'s the user, the device or the system.', 'Scope the problem'],
        ['Starred questions', 'Questions that are specific, neutral and easy for the customer to answer.', 'Ask one thing at a time']
      ],
      discuss: ['Which of your questions got the most useful answer?', 'How would you rephrase a question that only got "I don\'t know"?']
    }
  }
};
export const ACTIVITY_ORDER = ['spot', 'twenty', 'auction', 'vague'];

// ---------- Spot the Difference ----------
export const SPOT_DIFFS = {
  date: 'Date range',
  active: 'Active only toggle',
  gst: 'GST column missing',
  newbtn: 'New charge greyed out',
  db: 'Database',
  role: 'Role'
};
const GOOD_ROWS = [
  ['Unit 01', 'Blue Fern Cafe', 'Base rent', '$420.00', '$4,620.00'],
  ['Unit 02', 'Kirra Physio', 'Outgoings', '$85.00', '$935.00'],
  ['Unit 03', 'Northside Books', 'Base rent', '$310.00', '$3,410.00'],
  ['Unit 04', 'Pho Lane', 'Car park', '$12.00', '$132.00']
];
// kind: 'good' | 'cust'. state: { found:{id:true}, hinted:{id:true} } (only used for the customer screen)
export function spotPanel(kind, state = {}) {
  const c = kind === 'cust';
  const f = state.found || {}, h = state.hinted || {};
  const d = (id) => (c ? ` data-diff="${id}" class="hot${f[id] ? ' found' : ''}${h[id] && !f[id] ? ' hinted' : ''}"` : '');
  const rows = c ? [GOOD_ROWS[0], GOOD_ROWS[2]] : GOOD_ROWS;
  return `<div class="sim">
    <div class="sim-top"><span>Tenant Charges</span><span>Harbour Point Plaza</span></div>
    <div class="sim-bar">
      <span${d('date')}><span class="sim-field">${c ? '01/10/2026 to 30/11/2026' : '01/10/2026 to 31/12/2026'}</span></span>
      <span${d('active')}><span class="sim-toggle ${c ? 'on' : ''}"><i></i></span> Active only</span>
      <span class="sim-spacer"></span>
      <span${d('newbtn')}><span class="sim-btn ${c ? 'off' : ''}">New charge</span></span>
    </div>
    <table class="sim-table"><thead${d('gst')}><tr><th>Unit</th><th>Tenant</th><th>Charge</th>${c ? '' : '<th>GST</th>'}<th class="r">Amount</th></tr></thead>
    <tbody${c ? ' data-neutral="1"' : ''}>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>${c ? '' : `<td>${r[3]}</td>`}<td class="r">${r[4]}</td></tr>`).join('')}</tbody></table>
    <div class="sim-foot"><span${d('db')}>Database: ${c ? 'TEST_AU' : 'LIVE_AU'}</span><span${d('role')}>Role: ${c ? 'Read only' : 'Property Manager'}</span></div>
  </div>`;
}

// ---------- 20 Questions ----------
export const FAULTS = [
  { id: 'car', title: 'The car won\'t start', answer: 'The battery is flat because the headlights were left on overnight.' },
  { id: 'toaster', title: 'The toaster doesn\'t work', answer: 'The power point switch on the wall is turned off.' },
  { id: 'wifi', title: 'The home Wi-Fi is really slow', answer: 'Someone in the next room is streaming 4K video and downloading a game.' },
  { id: 'remote', title: 'The TV remote does nothing', answer: 'The new batteries were put in the wrong way round.' },
  { id: 'shower', title: 'The shower only runs cold', answer: 'The hot water system\'s pilot light blew out in the wind.' },
  { id: 'printer', title: 'The printer prints blank pages', answer: 'The new ink cartridge still has its protective tape on.' },
  { id: 'phone', title: 'The phone won\'t charge', answer: 'The charging port is full of pocket lint.' },
  { id: 'cake', title: 'The cake didn\'t rise', answer: 'Baking soda was used instead of baking powder.' }
];
export const TWENTY_LIMIT = 20;

// ---------- Question Auction ----------
export const AUCTIONS = [
  {
    id: 'coffee', title: 'The office coffee machine is making weak coffee',
    opening: '"The coffee machine is broken. Every coffee tastes like water."',
    questions: [
      { id: 'q1', cost: 10, q: 'When did it start?', a: 'This morning. It was fine yesterday afternoon.' },
      { id: 'q2', cost: 10, q: 'Is the water tank full?', a: 'Yes, it\'s full.' },
      { id: 'q3', cost: 10, q: 'Does it show any error lights?', a: 'No error lights at all.' },
      { id: 'q4', cost: 15, q: 'Is it every drink or only some?', a: 'Every drink, every size.' },
      { id: 'q5', cost: 15, q: 'Are the beans fresh?', a: 'Same brand as always, bag opened yesterday.' },
      { id: 'q6', cost: 25, q: 'Has anything changed since yesterday?', a: 'The cleaners gave it a deep clean last night.', key: true },
      { id: 'q7', cost: 25, q: 'What did the cleaners do?', a: 'They took the grinder out to wash it and put it back.', key: true },
      { id: 'q8', cost: 30, q: 'What does the grinder dial show?', a: 'It\'s on 9 (very coarse). It\'s normally on 3.', key: true }
    ],
    causes: ['The beans are stale', 'The water tank is empty', 'The grinder setting was changed during cleaning', 'The machine needs descaling', 'Someone pressed the wrong cup size'],
    correct: 2
  },
  {
    id: 'screen', title: 'The meeting room screen says "No signal"',
    opening: '"I plugged my laptop in and the big screen just says No signal. I\'ve got a client in 5 minutes."',
    questions: [
      { id: 'q1', cost: 10, q: 'Is the screen turned on?', a: 'Yes, it shows "No signal" on HDMI 1.' },
      { id: 'q2', cost: 10, q: 'Is the cable plugged in at both ends?', a: 'Yes, firmly at both ends.' },
      { id: 'q3', cost: 15, q: 'Which input is the screen set to?', a: 'HDMI 1, which is the port the cable is in.' },
      { id: 'q4', cost: 15, q: 'Has your laptop worked in this room before?', a: 'Yes, last week.' },
      { id: 'q5', cost: 25, q: 'Does someone else\'s laptop work with the same cable?', a: 'Yes, Sam\'s laptop works straight away.', key: true },
      { id: 'q6', cost: 25, q: 'Has anything changed on your laptop?', a: 'I presented from home yesterday and turned my second screen off.', key: true },
      { id: 'q7', cost: 30, q: 'What happens when you press Windows + P?', a: 'A menu opens and "PC screen only" is selected.', key: true },
      { id: 'q8', cost: 10, q: 'Have you restarted the screen?', a: 'No, I don\'t know where the power button is.' }
    ],
    causes: ['The HDMI cable is faulty', 'The screen is on the wrong input', 'The screen is broken', 'The laptop is set to "PC screen only"', 'The laptop\'s graphics driver crashed'],
    correct: 3
  },
  {
    id: 'garden', title: 'The garden sprinklers didn\'t run overnight',
    opening: '"The sprinklers didn\'t come on last night and my new lawn is drying out."',
    questions: [
      { id: 'q1', cost: 10, q: 'Does the controller have power?', a: 'Yes, the display is lit up.' },
      { id: 'q2', cost: 10, q: 'Did any zone run at all?', a: 'No zones ran.' },
      { id: 'q3', cost: 15, q: 'Is the water turned on at the tap?', a: 'Yes, the garden hose works fine.' },
      { id: 'q4', cost: 15, q: 'Has the schedule been changed?', a: 'The schedule looks the same as always.' },
      { id: 'q5', cost: 20, q: 'Has the weather been unusual?', a: 'We had a big storm two days ago.', key: true },
      { id: 'q6', cost: 20, q: 'Has anyone touched the controller?', a: 'My son pressed some buttons during the storm.', key: true },
      { id: 'q7', cost: 30, q: 'What exactly does the display say?', a: '"Rain delay: 48h".', key: true },
      { id: 'q8', cost: 10, q: 'How old is the controller?', a: 'About 3 years old.' }
    ],
    causes: ['There was a power outage', 'The water main is off', 'Rain delay mode is turned on', 'The schedule was deleted', 'A pipe has burst'],
    correct: 2
  }
];
export const AUCTION_BUDGET = 100;

// ---------- The Vague Customer ----------
export const PERSONAS = [
  {
    id: 'internet', customer: 'Dana', opening: 'Hi, my internet is broken. Can you fix it?',
    cause: 'The laptop has a weak Wi-Fi signal since Dana moved her desk to the back bedroom.',
    facts: ['Only the laptop is affected. Her phone works fine.', 'Started on Saturday.', 'She set up a new desk in the back bedroom on Saturday.', 'The laptop shows one Wi-Fi bar.', 'Pages just spin. No error message.', 'It works fine if she takes the laptop to the kitchen.'],
    replies: ['It just doesn\'t work.', 'I don\'t know, it\'s just broken.', 'No, my phone is fine.', 'Since Saturday.', 'Well, I moved my desk to the back bedroom.', 'One bar, I think.', 'It just spins.', 'Oh, it works in the kitchen actually.']
  },
  {
    id: 'car', customer: 'Raj', opening: 'My car is making a weird noise. It\'s really worrying me.',
    cause: 'Light surface rust on the brake discs after rain. It squeals for the first few stops and then goes away. This is normal.',
    facts: ['It\'s a high-pitched squeal.', 'Only when braking.', 'Only first thing in the morning, mostly after rain.', 'It stops after a few minutes of driving.', 'The car was serviced 2 months ago.', 'No warning lights.'],
    replies: ['It\'s just a noise.', 'A squeal, I guess?', 'When I stop.', 'Mornings, mostly.', 'It goes away after a bit.', 'It rained last night, yeah.', 'No lights on the dashboard.']
  },
  {
    id: 'login', customer: 'Mel', opening: 'The website won\'t let me log in. I\'ve tried a hundred times!',
    cause: 'IT forced a password change last week. The browser keeps auto-filling the old saved password.',
    facts: ['The error says "Incorrect password".', 'She changed her password last week when IT asked her to.', 'She doesn\'t type the password. The browser fills it in.', 'Logging in on her phone with the new password works.', 'Other websites are fine.'],
    replies: ['It just says no.', 'It says incorrect password, but it\'s right!', 'I don\'t type it, it fills in by itself.', 'Yes, IT made me change it last week.', 'My phone works, weirdly.', 'Only this website.']
  }
];
