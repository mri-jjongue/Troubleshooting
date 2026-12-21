// All game content lives here. Edit text freely; keep the ids (the short words before the colons) unchanged.

export const ACTIVITIES = {
  spot: {
    name: 'Spot the Difference',
    skill: 'Compare a working setup with a broken one',
    minutes: 3,
    how: 'Click every difference on the customer\'s screen. +100 per find, double points after 3 in a row, -25 for a wrong click. Each team has 2 hints.',
    howSolo: 'Click every difference on the customer\'s screen. +100 per find, double points after 3 in a row, -25 for a wrong click. You have 2 hints.',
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
    howSolo: 'The host is thinking of something that\'s broken and why. Ask yes/no questions, one at a time each. Everyone sees every answer. Guess the fault: the fewer questions used, the more points. A wrong guess costs 25.',
    how: 'The host is thinking of something that\'s broken and why. Ask yes/no questions (one at a time per team). Everyone sees every answer. Guess the fault: the fewer questions used, the more points. A wrong guess costs 25.',
    debrief: {
      title: 'Good questions halve the problem',
      intro: 'The best questions split the possibilities in two. "Does it have power?" rules out half the causes in one go.',
      rows: [
        ['Broad questions first ("Is it electrical?")', 'Start wide: is it one user or everyone, one screen or the whole system?', 'Scope the problem'],
        ['Questions that rule things out', 'Each answer should remove a group of causes, not just one.', 'Divide and conquer'],
        ['Learning from other people\'s questions', 'Read the ticket history and notes before you ask the customer again.', 'Use what\'s already known'],
        ['Guessing too early cost points', 'Jumping to a fix before you understand the problem wastes the customer\'s time.', 'Diagnose before you fix']
      ],
      discuss: ['Which question gave away the most information?', 'Which questions could you have skipped?']
    }
  },
  auction: {
    name: 'Question Auction',
    skill: 'Choose which questions are worth asking',
    minutes: 8,
    howSolo: 'You have 100 points to spend. Buy questions to reveal the answers, then pick the root cause. Correct diagnosis: 100 + the points you have left. A wrong diagnosis costs 20.',
    how: 'Your team has 100 points to spend. Buy questions to reveal the answers, then pick the root cause. Correct diagnosis: 100 + the points you have left. A wrong diagnosis costs 20.',
    debrief: {
      title: 'Every question costs the customer\'s time',
      intro: 'The winners didn\'t ask the most questions. They asked the ones that pointed at the cause.',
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
    howSolo: 'The host plays a customer who only answers exactly what you ask. Ask questions to find the real problem, then send your diagnosis. Great questions earn a star (+25). A correct diagnosis earns 100, and the first person to get it gets 50 extra.',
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
// Three screens to choose from. Each has 6 differences. Clicking anywhere else on the customer's screen is a wrong click,
// except areas marked data-neutral (lists of records), which are ignored.
const hot = (c, f, h) => (id) => (c ? ` data-diff="${id}" class="hot${f[id] ? ' found' : ''}${h[id] && !f[id] ? ' hinted' : ''}"` : '');
const field = (d, id, label, value) => `<div class="sim-f"><span class="sim-l">${label}</span><span${id ? d(id) : ''}><span class="sim-v">${value}</span></span></div>`;
const shell = (title, site, body) => `<div class="sim"><div class="sim-top"><span>${title}</span><span>${site}</span></div>${body}</div>`;

const CHARGE_ROWS = [
  ['Unit 01', 'Blue Fern Cafe', 'Base rent', '$420.00', '$4,620.00'],
  ['Unit 02', 'Kirra Physio', 'Outgoings', '$85.00', '$935.00'],
  ['Unit 03', 'Northside Books', 'Base rent', '$310.00', '$3,410.00'],
  ['Unit 04', 'Pho Lane', 'Car park', '$12.00', '$132.00']
];

export const SPOTS = {
  charges: {
    name: 'Tenant Charges',
    quote: 'Half our tenant charges have disappeared and I can\'t add new ones.',
    diffs: { date: 'Date range', active: 'Active only toggle', gst: 'GST column missing', newbtn: 'New charge greyed out', db: 'Database', role: 'Role' },
    render(c, d) {
      const rows = c ? [CHARGE_ROWS[0], CHARGE_ROWS[2]] : CHARGE_ROWS;
      return shell('Tenant Charges', 'Harbour Point Plaza', `
        <div class="sim-bar">
          <span${d('date')}><span class="sim-field">${c ? '01/10/2026 to 30/11/2026' : '01/10/2026 to 31/12/2026'}</span></span>
          <span${d('active')}><span class="sim-toggle ${c ? 'on' : ''}"><i></i></span> Active only</span>
          <span class="sim-spacer"></span>
          <span${d('newbtn')}><span class="sim-btn ${c ? 'off' : ''}">New charge</span></span>
        </div>
        <table class="sim-table"><thead${d('gst')}><tr><th>Unit</th><th>Tenant</th><th>Charge</th>${c ? '' : '<th>GST</th>'}<th class="r">Amount</th></tr></thead>
        <tbody${c ? ' data-neutral="1"' : ''}>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>${c ? '' : `<td>${r[3]}</td>`}<td class="r">${r[4]}</td></tr>`).join('')}</tbody></table>
        <div class="sim-foot"><span${d('db')}>Database: ${c ? 'TEST_AU' : 'LIVE_AU'}</span><span${d('role')}>Role: ${c ? 'Read only' : 'Property Manager'}</span></div>`);
    },
    debrief: [
      ['Active only toggle was on', 'A filter or view setting hides records, so the customer thinks data is missing.', 'Check filters and view settings first'],
      ['Date range ended last month', '"The report is empty" because the date range doesn\'t include today.', 'Confirm the inputs before the output'],
      ['GST column was missing', 'A user\'s screen layout differs from the one in the guide.', 'Compare with a known-good setup'],
      ['Database showed TEST_AU', 'The customer is logged into Test, not Live.', 'Verify the environment'],
      ['Role showed Read only', 'Buttons are greyed out because of permissions, not a bug.', 'Find what changed, then isolate it']
    ]
  },
  workorder: {
    name: 'Work Order',
    quote: 'Our plumber says he never got the job, and the leak isn\'t showing as urgent.',
    diffs: { priority: 'Priority', contractor: 'Assigned contractor', notify: 'Email contractor turned off', email: 'Typo in the email address', due: 'Due date', status: 'Status still Draft' },
    render(c, d) {
      return shell('Work Order WO-1042', 'Riverside Apartments', `
        <div class="sim-bar"><strong>Leaking pipe under kitchen sink, Unit 12</strong><span class="sim-spacer"></span>
          <span${d('status')}><span class="sim-badge ${c ? 'draft' : 'sent'}">${c ? 'Draft' : 'Sent'}</span></span></div>
        <div class="sim-grid">
          ${field(d, 'priority', 'Priority', c ? 'Low' : 'Urgent')}
          ${field(d, 'due', 'Due date', c ? '22/01/2026' : '22/12/2026')}
          ${field(d, 'contractor', 'Assigned contractor', c ? 'Unassigned' : 'AquaFix Plumbing')}
          ${field(d, 'email', 'Contractor email', c ? 'jobs@aquafix-plumbing.cmo.au' : 'jobs@aquafix-plumbing.com.au')}
          ${field(d, '', 'Reported by', 'Tenant, Unit 12')}
          ${field(d, '', 'Category', 'Plumbing')}
        </div>
        <div class="sim-bar" style="border-top:1px solid rgba(92,93,95,.2);border-bottom:0">
          <span${d('notify')}><span class="sim-check ${c ? '' : 'on'}"></span> Email the contractor when saved</span></div>
        <div class="sim-note" data-neutral="1">Tenant reports water pooling under the sink since last night. Access via property manager, key in lockbox.</div>`);
    },
    debrief: [
      ['Priority was set to Low', 'The system did exactly what it was told. The data entered was the problem.', 'Check the data, not just the system'],
      ['No contractor was assigned', 'A workflow skipped a step, so nothing was sent.', 'Follow the process step by step'],
      ['"Email the contractor" was off', 'A setting that triggers an action was turned off.', 'Check the settings behind the action'],
      ['The email said .cmo instead of .com', 'Typos in emails, codes and IDs cause "it never arrived" tickets.', 'Read details character by character'],
      ['Status was still Draft', 'The record was never actually submitted.', 'Confirm it was saved and sent']
    ]
  },
  lease: {
    name: 'Lease Details',
    quote: 'The rent increase didn\'t happen this month and the tenant\'s invoice looks wrong.',
    diffs: { version: 'Viewing an old lease version', review: 'Rent review type', reviewdate: 'Next review year', freq: 'Billing frequency', gstflag: 'Charge GST unticked', end: 'Lease end date' },
    render(c, d) {
      return shell('Lease Details', 'Kirra Physio, Unit 02', `
        <div class="sim-bar"><span${d('version')}><span class="sim-badge ${c ? 'draft' : 'sent'}">${c ? 'Lease v2 (superseded)' : 'Lease v3 (current)'}</span></span><span class="sim-spacer"></span><span class="sim-btn">Edit lease</span></div>
        <div class="sim-grid">
          ${field(d, '', 'Lease start', '01/07/2023')}
          ${field(d, 'end', 'Lease end', c ? '30/06/2026' : '30/06/2029')}
          ${field(d, '', 'Annual rent', '$11,220.00')}
          ${field(d, 'freq', 'Billing frequency', c ? 'Quarterly' : 'Monthly')}
          ${field(d, 'review', 'Rent review type', c ? 'None' : 'CPI')}
          ${field(d, 'reviewdate', 'Next rent review', c ? '01/12/2027' : '01/12/2026')}
        </div>
        <div class="sim-bar" style="border-top:1px solid rgba(92,93,95,.2);border-bottom:0">
          <span${d('gstflag')}><span class="sim-check ${c ? '' : 'on'}"></span> Charge GST on rent</span></div>
        <div class="sim-note" data-neutral="1">Tenant contact: Priya Shah. Permitted use: allied health clinic. Car parks: 2.</div>`);
    },
    debrief: [
      ['They were viewing an old lease version', 'The customer is looking at the wrong record, so everything else looks wrong too.', 'Make sure you\'re looking at the current record'],
      ['Rent review type was None', 'The increase didn\'t run because nothing told it to.', 'Check the configuration behind the calculation'],
      ['Next review was set to 2027', 'A wrong year looks right at a glance.', 'Check dates down to the year'],
      ['Billing was Quarterly, not Monthly', 'The amount is right but the timing isn\'t, so the invoice "looks wrong".', 'Ask how often, not just how much'],
      ['Lease end had already passed', 'Expired records behave differently from active ones.', 'Check the record is still active']
    ]
  }
};
export const SPOT_ORDER = ['charges', 'workorder', 'lease'];
// kind: 'good' | 'cust'. state: { found:{id:true}, hinted:{id:true} } (used on the customer screen)
export function spotPanel(scenario, kind, state = {}) {
  const sc = SPOTS[scenario] || SPOTS.charges;
  const c = kind === 'cust';
  return sc.render(c, hot(c, state.found || {}, state.hinted || {}));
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
  { id: 'cake', title: 'The cake didn\'t rise', answer: 'Baking soda was used instead of baking powder.' },
  { id: 'alarm', title: 'The morning alarm didn\'t go off', answer: 'The alarm was set for 6:30 PM instead of 6:30 AM.' },
  { id: 'washer', title: 'The washing machine won\'t start', answer: 'The child lock was turned on by accident.' },
  { id: 'smoke', title: 'The smoke alarm keeps chirping', answer: 'Its battery is running low.' },
  { id: 'garage', title: 'The garage door won\'t close', answer: 'A broom is blocking the safety sensor at the bottom of the door.' },
  { id: 'fridge', title: 'The fridge isn\'t cold', answer: 'It was unplugged to plug in the new air fryer.' },
  { id: 'teamsmic', title: 'Nobody can hear me on the Teams call', answer: 'The headset\'s own mute button is on.' }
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
  },
  {
    id: 'parcel', title: 'An online order says "Delivered" but never arrived',
    opening: '"The tracking says my parcel was delivered yesterday but there\'s nothing here. I\'ve checked everywhere."',
    questions: [
      { id: 'q1', cost: 10, q: 'When was it delivered?', a: 'Yesterday at 2:14 PM.' },
      { id: 'q2', cost: 10, q: 'Have you checked with neighbours?', a: 'Yes, nobody has it.' },
      { id: 'q3', cost: 15, q: 'Is there a delivery photo?', a: 'Yes. It shows a blue front door. Mine is white.', key: true },
      { id: 'q4', cost: 15, q: 'Have you ordered from this shop before?', a: 'Yes, lots of times. Never a problem.' },
      { id: 'q5', cost: 25, q: 'Has anything changed recently?', a: 'I moved house three weeks ago.', key: true },
      { id: 'q6', cost: 30, q: 'What address is on the order?', a: 'Oh. It\'s my old address. It must still be my default.', key: true },
      { id: 'q7', cost: 10, q: 'Was a signature needed?', a: 'No signature needed.' },
      { id: 'q8', cost: 20, q: 'Which courier delivered it?', a: 'The same courier the shop always uses.' }
    ],
    causes: ['The courier stole it', 'A neighbour took it in', 'It was sent to the old address saved as the default', 'The shop never sent it', 'The tracking is wrong and it\'s still on its way'],
    correct: 2
  },
  {
    id: 'teams', title: 'Nobody can hear Alex in Teams meetings',
    opening: '"People keep saying they can\'t hear me in meetings. My microphone is broken."',
    questions: [
      { id: 'q1', cost: 10, q: 'Is it every meeting?', a: 'Every meeting since this morning.' },
      { id: 'q2', cost: 10, q: 'Can you hear other people?', a: 'Yes, I can hear everyone fine.' },
      { id: 'q3', cost: 15, q: 'Is the mute button in Teams off?', a: 'Yes, it shows I\'m unmuted.' },
      { id: 'q4', cost: 25, q: 'Has anything changed since yesterday?', a: 'I plugged in a new webcam this morning.', key: true },
      { id: 'q5', cost: 30, q: 'Which microphone is selected in Teams device settings?', a: 'It says "Webcam microphone". My headset is a different one.', key: true },
      { id: 'q6', cost: 20, q: 'Does your headset work on other apps?', a: 'I haven\'t tried.' },
      { id: 'q7', cost: 10, q: 'Have you restarted your computer?', a: 'Yes, twice. No change.' },
      { id: 'q8', cost: 20, q: 'Where is the webcam?', a: 'In the drawer. It\'s plugged in but I\'m not using it yet.', key: true }
    ],
    causes: ['The headset microphone is broken', 'Teams has them on mute', 'Teams is using the webcam\'s microphone, which is in a drawer', 'The internet is too slow', 'A Windows update broke the sound'],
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
  },
  {
    id: 'email', customer: 'Tom', opening: 'I\'m not getting my emails anymore. Something is wrong with Outlook.',
    cause: 'Tom accidentally clicked "Always move messages from this sender" on a supplier email, so that supplier\'s invoices now go straight to the Archive folder.',
    facts: ['Only emails from one supplier are missing, and they\'re invoices.', 'Other emails arrive fine.', 'Started on Monday.', 'On Monday he clicked "Always move messages from this sender" on a supplier email.', 'Suppliers say the emails were sent.', 'The emails are sitting in the Archive folder.'],
    replies: ['I\'m just not getting them.', 'Some emails are fine, actually.', 'Just the invoices from one supplier, I think.', 'Since Monday.', 'I didn\'t change anything. Well, I clicked something about moving emails.', 'I never look in the Archive folder.', 'They say they sent them.']
  },
  {
    id: 'battery', customer: 'Sophie', opening: 'My phone battery is dying all the time. I think the phone is broken.',
    cause: 'A fitness app she installed last week tracks her location all day in the background.',
    facts: ['The battery used to last all day. Now it\'s empty by lunch.', 'Started about a week ago.', 'She installed a running app last week.', 'The phone gets warm in her pocket.', 'Battery settings show the running app used 60% of the battery.', 'The phone is two years old.'],
    replies: ['It just dies.', 'By lunchtime, usually.', 'About a week ago.', 'I got a new running app, if that matters.', 'It gets a bit warm, yeah.', 'I don\'t know where to look for that.', 'It says the running app used most of it.']
  }
];

// ---------- Reflections ----------
export const REFLECT_PROMPTS = {
  highlight: 'A key highlight from today',
  interesting: 'Something I found interesting',
  learnt: 'One thing I\'ve learnt',
  try: 'Something I\'ll try on my next ticket'
};

// =====================================================================
// New activities (Dec 2026): Triage Tower, Escalate or Own It, Order the Steps, Blind Diagnosis, Write the Reply
// =====================================================================
Object.assign(ACTIVITIES, {
  triage: {
    name: 'Triage Tower',
    skill: 'Prioritise issues by impact and urgency',
    minutes: 6,
    howSolo: 'Give each issue a priority from P1 (critical) to P4 (low), then lock in your answers. Exact match: 25 points. One level out: 10 points.',
    how: 'Give each issue a priority from P1 (critical) to P4 (low). Agree as a team, then lock in your answers. Exact match: 25 points. One level out: 10 points.',
    debrief: {
      title: 'Priority is impact plus urgency, not who shouts loudest',
      intro: 'Every issue felt important to the person who raised it. Your job is to decide what gets fixed first.',
      rows: [
        ['Everyone blocked, or money and security at risk, was P1', 'Outages, wrong payments and data exposure come before everything else.', 'Assess impact: how many people, how badly'],
        ['A deadline pushed some issues up to P2', 'A major function down with a due date is urgent even if some people can work.', 'Assess urgency: what happens if we wait'],
        ['One user with a workaround was P3', 'Still important to that user, but it can wait behind the big ones.', 'Look for a workaround'],
        ['How-to questions and cosmetic issues were P4', 'Answer them well, just not before an outage.', 'Prioritise, then communicate the timeframe']
      ],
      discussSolo: ['Which issue was hardest to decide?', 'How would you explain a P3 to a customer who thinks it\'s urgent?'],
      discuss: ['Which issue did your team argue about most?', 'How would you explain a P3 to a customer who thinks it\'s urgent?']
    }
  },
  escalate: {
    name: 'Escalate or Own It',
    skill: 'Decide when to resolve, escalate or ask for more info',
    minutes: 6,
    howSolo: 'For each issue, choose: resolve it yourself, escalate it, or ask the customer for more info. Then lock in your answers. 25 points per correct call.',
    how: 'For each issue, choose: resolve it yourself, escalate it, or ask the customer for more info. Lock in your answers when your team agrees. 25 points per correct call.',
    debrief: {
      title: 'Know when it\'s yours to fix',
      intro: 'Good agents own what they can, escalate early when they should, and don\'t guess when the facts are missing.',
      rows: [
        ['How-to questions and settings mix-ups were yours to resolve', 'Most tickets are solved by the first person who reads them carefully.', 'Own the ticket'],
        ['Defects, security and commercial requests were escalated', 'Bugs need developers, security needs urgency, and pricing needs account managers.', 'Escalate to the right team, early'],
        ['Vague tickets needed more info first', '"It\'s not working" can\'t be resolved or escalated yet.', 'Gather the facts before you act'],
        ['Escalating isn\'t giving up', 'You still own the customer update until it\'s resolved.', 'Stay accountable after escalating']
      ],
      discussSolo: ['Which call surprised you?', 'What information should always go with an escalation?'],
      discuss: ['Which call surprised your team?', 'What information should always go with an escalation?']
    }
  },
  order: {
    name: 'Order the Steps',
    skill: 'Put a support process in the right sequence',
    minutes: 5,
    how: 'The steps are jumbled. Use the arrows to put them in the right order, then lock in. 20 points per step in the right place, plus 50 if they\'re all right.',
    debrief: {
      title: 'The order matters as much as the steps',
      intro: 'Most mistakes in support come from doing the right thing at the wrong time, like fixing before understanding.',
      rows: [
        ['Reading the ticket came first', 'The answer is often already in the history or notes.', 'Read before you ask'],
        ['Questions came before fixes', 'A fix for the wrong problem creates a second ticket.', 'Diagnose before you fix'],
        ['Testing came before closing', 'If you didn\'t check it worked, you don\'t know it worked.', 'Verify the fix'],
        ['Updating the customer was a step, not an afterthought', 'Silence feels like nothing is happening.', 'Communicate throughout']
      ],
      discuss: ['Which step do people most often skip under pressure?', 'Where would you add a step to this process?']
    }
  },
  blind: {
    name: 'Blind Diagnosis',
    skill: 'Describe and diagnose a problem you can\'t see',
    minutes: 5,
    how: 'One teammate is the describer and sees the customer\'s screen. Everyone else sees a working screen. The describer talks it through in your team chat or out loud, and the team clicks what\'s different on their screen. +100 per find, -25 for a wrong click. No screen sharing!',
    debrief: {
      title: 'Most of support is diagnosing what you can\'t see',
      intro: 'On a call, you\'re the team and the customer is the describer. The quality of your questions decides how fast you get there.',
      rows: [
        ['The describer didn\'t know what mattered', 'Customers describe what they notice, not what\'s important.', 'Guide the customer with questions'],
        ['"Read me exactly what it says" worked best', 'Exact wording, numbers and labels beat summaries.', 'Ask for specifics'],
        ['Going through the screen top to bottom', 'A structured walkthrough misses less than jumping around.', 'Work methodically'],
        ['Confirming what you heard', 'Repeat back key details to avoid assumptions.', 'Confirm understanding']
      ],
      discuss: ['What did your describer say that helped most?', 'What question would you ask a customer first next time?']
    }
  },
  reply: {
    name: 'Write the Reply',
    skill: 'Write a clear, calm customer update',
    minutes: 8,
    howSolo: 'Read the customer\'s message and what you know. Write your reply and submit it. Then everyone votes for the best reply (not your own). 25 points per vote, plus 50 for the host\'s pick.',
    how: 'Read the customer\'s message and what you know. Agree on a reply in your team chat and submit it. Then everyone votes for the best reply (not your own). 25 points per vote, plus 50 for the host\'s pick.',
    debrief: {
      title: 'A great update makes the customer feel looked after',
      intro: 'The winning replies weren\'t the longest. They were clear about what happened, what happens next and when.',
      rows: [
        ['Acknowledging how the customer feels', 'People need to feel heard before they can take in information.', 'Acknowledge first'],
        ['Explaining in plain words', 'Jargon makes customers feel shut out.', 'Write for the reader'],
        ['A clear next step and a time', '"We\'re looking into it" without a time creates another email.', 'Set expectations'],
        ['Telling them what to do now', 'Customers want to know what they can do while they wait.', 'Give a workaround or action']
      ],
      discuss: ['What made the winning reply stand out?', 'Which phrase would you steal for your own replies?']
    }
  }
});
ACTIVITY_ORDER.push('triage', 'escalate', 'order', 'blind', 'reply');
export const TEAMS_ONLY = { blind: true };

// ---------- Triage Tower and Escalate or Own It (sorting games) ----------
export const SORT_CATS = {
  triage: [{ id: 'P1', label: 'P1 Critical' }, { id: 'P2', label: 'P2 High' }, { id: 'P3', label: 'P3 Medium' }, { id: 'P4', label: 'P4 Low' }],
  escalate: [{ id: 'own', label: 'Resolve it' }, { id: 'esc', label: 'Escalate' }, { id: 'ask', label: 'Ask for more info' }]
};
export const TRIAGE_SETS = [
  {
    id: 'monday', name: 'Monday morning queue', intro: 'It\'s 9am Monday and these 8 issues are waiting. Give each one a priority.',
    items: [
      { id: 'a', text: 'Nobody at Harbour Point Plaza can log in. 40 users are affected.', answer: 'P1', why: 'A whole site can\'t work at all.' },
      { id: 'b', text: 'Rent invoices went out to 300 tenants with the wrong amounts.', answer: 'P1', why: 'Money, customer-facing and widespread. It gets worse every hour.' },
      { id: 'c', text: 'Lease renewals can\'t be saved for any property. 15 renewals are due by Friday.', answer: 'P2', why: 'A major function is broken with a deadline, but other work can continue.' },
      { id: 'd', text: 'Tomorrow\'s supplier payment file won\'t generate. Finance can enter payments by hand if needed.', answer: 'P2', why: 'Urgent deadline, but a painful workaround exists.' },
      { id: 'e', text: 'One property manager can\'t open the Work Orders screen. Her colleagues can.', answer: 'P3', why: 'One user affected and colleagues can cover.' },
      { id: 'f', text: 'A user\'s password reset email hasn\'t arrived. They\'re asking again.', answer: 'P3', why: 'One user, and support can unlock them another way.' },
      { id: 'g', text: 'A user asks how to change their email signature.', answer: 'P4', why: 'A how-to question. Answer it well, after the urgent ones.' },
      { id: 'h', text: 'A user wants the dashboard tiles in a different order.', answer: 'P4', why: 'A preference, not a problem.' }
    ]
  },
  {
    id: 'update', name: 'The afternoon after an update', intro: 'An update went live at lunchtime. These issues have come in since.',
    items: [
      { id: 'a', text: 'Every user at every site gets an error when they open the system.', answer: 'P1', why: 'Total outage for all customers.' },
      { id: 'b', text: 'A tenant says they can see other tenants\' bank details in the portal.', answer: 'P1', why: 'A data breach. Security issues always come first.' },
      { id: 'c', text: 'Automatic rent reminders didn\'t send this morning for any property.', answer: 'P2', why: 'Affects everyone and money, but reminders can be resent.' },
      { id: 'd', text: 'A CEO\'s board report won\'t export. The board meeting is in 2 hours.', answer: 'P2', why: 'One person, but high impact with a hard deadline.' },
      { id: 'e', text: 'Search is slow for one large property, but it works.', answer: 'P3', why: 'Annoying, but nobody is blocked.' },
      { id: 'f', text: 'One user\'s saved filters disappeared after the update.', answer: 'P3', why: 'One user, and they can recreate the filters.' },
      { id: 'g', text: 'A button says "Recieve payment" instead of "Receive payment".', answer: 'P4', why: 'Cosmetic. Log it for the next release.' },
      { id: 'h', text: 'A user asks for a training video on the new screen.', answer: 'P4', why: 'A request, not a fault.' }
    ]
  },
  {
    id: 'monthend', name: 'Friday at month end', intro: 'It\'s the last business day of the month. Accounts teams are under pressure.',
    items: [
      { id: 'a', text: 'Month-end close won\'t run for any entity. Accounts must close today.', answer: 'P1', why: 'Business-critical process blocked for everyone on a hard deadline.' },
      { id: 'b', text: 'Tenants\' rent payments are being taken twice from their bank accounts.', answer: 'P1', why: 'Real money leaving real people\'s accounts. Stop it now.' },
      { id: 'c', text: 'Two of eight properties can\'t generate statements. The other six are fine.', answer: 'P2', why: 'Significant, time-sensitive, but limited in scope.' },
      { id: 'd', text: 'The bank feed stopped overnight. Staff can upload bank files manually for now.', answer: 'P2', why: 'Important, with a manual workaround for today.' },
      { id: 'e', text: 'One user gets an error exporting to Excel. Exporting to CSV works.', answer: 'P3', why: 'One user with a simple workaround.' },
      { id: 'f', text: 'A new starter is missing one permission they\'ll need next week.', answer: 'P3', why: 'Needs doing, but not today.' },
      { id: 'g', text: 'A user wants the default date format changed to suit them.', answer: 'P4', why: 'A preference.' },
      { id: 'h', text: 'A user asks if dark mode is coming.', answer: 'P4', why: 'A question about the roadmap.' }
    ]
  }
];
export const ESCALATE_SETS = [
  {
    id: 'day1', name: 'Your first day on the queue', intro: 'Decide what to do with each ticket: resolve it, escalate it, or ask for more info.',
    items: [
      { id: 'a', text: 'A user asks how to add a new contact for a tenant.', answer: 'own', why: 'A how-to you can walk them through.' },
      { id: 'b', text: 'A user\'s report is empty because the date range ends last month.', answer: 'own', why: 'A settings mix-up you can fix on the spot.' },
      { id: 'c', text: 'Every user gets an error code when they open the Leases screen.', answer: 'esc', why: 'A product defect affecting everyone. Escalate fast with the details.' },
      { id: 'd', text: 'A customer asks for a refund on their subscription.', answer: 'esc', why: 'Commercial decisions belong to the account team.' },
      { id: 'e', text: 'A tenant says they can see another person\'s details in the portal.', answer: 'esc', why: 'Possible data breach. Escalate immediately.' },
      { id: 'f', text: 'Ticket says only: "It\'s not working."', answer: 'ask', why: 'You can\'t resolve or escalate without knowing what "it" is.' },
      { id: 'g', text: 'A customer says some invoices look wrong, but not which ones.', answer: 'ask', why: 'Get examples before you investigate.' },
      { id: 'h', text: 'A user is locked out after 5 wrong passwords. Support is allowed to unlock accounts.', answer: 'own', why: 'Within your permissions. Unlock it and confirm they\'re in.' }
    ]
  },
  {
    id: 'busy', name: 'A busy Wednesday', intro: 'The queue is full. Decide what to do with each ticket.',
    items: [
      { id: 'a', text: 'A user can\'t find the Export button. It\'s under the More menu.', answer: 'own', why: 'Quick win. Show them where it is.' },
      { id: 'b', text: 'A customer says "the update broke everything".', answer: 'ask', why: 'Find out what exactly is broken and for whom.' },
      { id: 'c', text: 'You\'ve reproduced a bug that needs a code change to fix.', answer: 'esc', why: 'Support can\'t change code. Escalate with your steps to reproduce.' },
      { id: 'd', text: 'A customer threatens legal action over a billing error.', answer: 'esc', why: 'Legal risk goes to your team lead or manager straight away.' },
      { id: 'e', text: 'A user\'s screen says TEST because they picked the wrong database at login.', answer: 'own', why: 'Show them how to switch to Live.' },
      { id: 'f', text: 'A customer reports "slow performance". No other details.', answer: 'ask', why: 'Where, when, how slow, and for whom?' },
      { id: 'g', text: 'A customer asks for a custom feature for their own workflow.', answer: 'esc', why: 'Feature requests go to the product team.' },
      { id: 'h', text: 'A user needs their password reset link sent again.', answer: 'own', why: 'Routine and within your role.' }
    ]
  },
  {
    id: 'tricky', name: 'Tricky tickets', intro: 'These ones are less obvious. Decide what to do with each.',
    items: [
      { id: 'a', text: 'An email with only a screenshot of an error, and no words.', answer: 'ask', why: 'Ask what they were doing and what they expected.' },
      { id: 'b', text: 'A user asks how to change the rent review date on a lease.', answer: 'own', why: 'A how-to within normal use.' },
      { id: 'c', text: 'Data is missing for a whole property after a database change last night.', answer: 'esc', why: 'Data loss needs the technical team urgently.' },
      { id: 'd', text: 'A report shows quarterly totals because the user selected Quarterly.', answer: 'own', why: 'User setting. Explain and fix it together.' },
      { id: 'e', text: 'A customer\'s director wants to talk about renewal pricing.', answer: 'esc', why: 'Pass it to the account manager.' },
      { id: 'f', text: 'A user says "the numbers don\'t match".', answer: 'ask', why: 'Which numbers, in which reports, compared with what?' },
      { id: 'g', text: 'A user\'s filter is set to Active only, so inactive tenants are hidden.', answer: 'own', why: 'A filter setting you can fix right away.' },
      { id: 'h', text: 'You\'ve tried every documented fix, and it still happens for several users.', answer: 'esc', why: 'You\'ve done your part. Escalate with everything you tried.' }
    ]
  }
];

// ---------- Order the Steps ----------
export const ORDER_SETS = [
  {
    id: 'ticket', name: 'Working a new ticket',
    steps: [
      'Read the ticket and its history in full',
      'Acknowledge the customer and say when they\'ll hear back',
      'Ask questions to understand and scope the problem',
      'Reproduce or confirm the issue',
      'Find what changed and isolate the cause',
      'Apply the fix and test it',
      'Confirm with the customer and document the ticket'
    ]
  },
  {
    id: 'login', name: 'A "can\'t log in" call',
    steps: [
      'Confirm who the caller is and which system they use',
      'Ask exactly what happens and what the message says',
      'Check if it\'s just them or other people too',
      'Check the account status: locked, expired or disabled',
      'Ask about recent changes, like a new password or device',
      'Fix the cause: unlock, reset or clear the saved password',
      'Have them log in while you\'re still on the call'
    ]
  },
  {
    id: 'escalation', name: 'Escalating an issue well',
    steps: [
      'Check the knowledge base and known issues',
      'Gather the facts: who, what, when and how many are affected',
      'Reproduce it and capture the steps and screenshots',
      'Set the right priority',
      'Escalate to the right team with a clear summary',
      'Tell the customer what\'s happening and when they\'ll hear next',
      'Follow up until it\'s resolved'
    ]
  }
];

// ---------- Blind Diagnosis ----------
export const BLIND = {
  invoice: {
    name: 'Tenant Invoice',
    quote: 'The tenant says they never got their invoice, and the total looks low.',
    diffs: { status: 'Status On hold', due: 'Due date year', gst: 'GST is $0.00', method: 'Send by Post', email: 'Email address blank' },
    render(c, d) {
      return shell('Invoice INV-20931', 'Blue Fern Cafe, Unit 01', `
        <div class="sim-bar"><strong>Monthly rent, January</strong><span class="sim-spacer"></span><span${d('status')}><span class="sim-badge ${c ? 'draft' : 'sent'}">${c ? 'On hold' : 'Approved'}</span></span></div>
        <div class="sim-grid">
          ${field(d, '', 'Invoice date', '22/12/2026')}
          ${field(d, 'due', 'Due date', c ? '01/01/2026' : '01/01/2027')}
          ${field(d, '', 'Rent', '$1,020.00')}
          ${field(d, 'gst', 'GST', c ? '$0.00' : '$102.00')}
          ${field(d, 'method', 'Send by', c ? 'Post' : 'Email')}
          ${field(d, 'email', 'Billing email', c ? '(blank)' : 'accounts@bluefern.com.au')}
        </div>
        <div class="sim-note" data-neutral="1">Payment terms: 14 days. Bank details on page 2.</div>`);
    }
  },
  user: {
    name: 'User Settings',
    quote: 'Priya can\'t see most of her properties, and her reminders arrive at strange times.',
    diffs: { role: 'Role', access: 'Property access', tz: 'Time zone', notify: 'Email reminders off', expiry: 'Account expiry date' },
    render(c, d) {
      return shell('User Settings', 'Priya Shah', `
        <div class="sim-grid">
          ${field(d, '', 'Username', 'pshah')}
          ${field(d, 'role', 'Role', c ? 'Leasing Assistant' : 'Property Manager')}
          ${field(d, 'access', 'Property access', c ? '1 of 8 properties' : 'All 8 properties')}
          ${field(d, 'tz', 'Time zone', c ? 'UTC' : 'Australia/Melbourne')}
          ${field(d, '', 'Department', 'Commercial')}
          ${field(d, 'expiry', 'Account expires', c ? '31/12/2026' : 'Never')}
        </div>
        <div class="sim-bar" style="border-top:1px solid rgba(92,93,95,.2);border-bottom:0"><span${d('notify')}><span class="sim-check ${c ? '' : 'on'}"></span> Email me reminders</span></div>
        <div class="sim-note" data-neutral="1">Last login: today, 8:42am. Two-factor sign-in is on.</div>`);
    }
  },
  property: {
    name: 'Property Setup',
    quote: 'Every report for Harbour Point looks wrong since the data migration.',
    diffs: { currency: 'Currency', fy: 'Financial year start', status: 'Property status', gstrate: 'Default GST rate', owner: 'Owner entity' },
    render(c, d) {
      return shell('Property Setup', 'Harbour Point Plaza', `
        <div class="sim-bar"><strong>HPP-001</strong><span class="sim-spacer"></span><span${d('status')}><span class="sim-badge ${c ? 'draft' : 'sent'}">${c ? 'Inactive' : 'Active'}</span></span></div>
        <div class="sim-grid">
          ${field(d, '', 'Address', '12 Harbour Rd, Docklands')}
          ${field(d, 'owner', 'Owner entity', c ? 'HPP Holdings (closed)' : 'HPP Property Trust')}
          ${field(d, 'currency', 'Currency', c ? 'USD' : 'AUD')}
          ${field(d, 'fy', 'Financial year starts', c ? 'January' : 'July')}
          ${field(d, 'gstrate', 'Default GST rate', c ? '0%' : '10%')}
          ${field(d, '', 'Units', '24')}
        </div>
        <div class="sim-note" data-neutral="1">Migrated from the old system on 14/12/2026.</div>`);
    }
  }
};
export const BLIND_ORDER = ['invoice', 'user', 'property'];
// view: 'describer' (customer screen, no clicking), 'guesser' (working screen, clickable), 'reveal' (customer screen, all marked)
export function blindPanel(screen, view, found = {}) {
  const sc = BLIND[screen] || BLIND.invoice;
  if (view === 'describer') return sc.render(true, () => '');
  if (view === 'reveal') return sc.render(true, hot(true, Object.fromEntries(Object.keys(sc.diffs).map((k) => [k, true])), {}));
  return sc.render(false, hot(true, found, {}));
}

// ---------- Write the Reply ----------
export const REPLIES = [
  {
    id: 'invoices', name: 'Wrong invoice amounts',
    message: 'Our tenants have all received invoices with the wrong amounts! This is incredibly embarrassing. What is going on?!',
    facts: ['A rent review was applied twice to 300 invoices.', 'The fix is being tested now.', 'Corrected invoices will be reissued by Thursday.', 'Tenants should not pay the current invoices.'],
    checklist: ['Acknowledges the frustration without blaming anyone', 'Explains the cause in plain words', 'Says what happens next and when (Thursday)', 'Tells them what to do now (tell tenants not to pay yet)', 'No jargon or internal terms', 'Says when they\'ll hear from you next']
  },
  {
    id: 'feature', name: 'A feature that doesn\'t exist',
    message: 'I need to update 200 leases at once. Where is the bulk edit button? I can\'t believe I have to do these one by one.',
    facts: ['There is no bulk edit for leases.', 'The lease import template can update many leases at once.', 'You can log a feature request with the product team.', 'You can share a short guide to the import template.'],
    checklist: ['Acknowledges how time-consuming this is', 'Is honest that bulk edit isn\'t available', 'Offers the import template as a workaround', 'Offers to log a feature request', 'Gives a clear next step (the guide)', 'Positive, not defensive']
  },
  {
    id: 'delay', name: 'A delayed fix',
    message: 'You told me last week this would be fixed by now. My team still can\'t print statements. When will it actually be fixed?',
    facts: ['The fix was delayed because testing found another issue.', 'The new target date is next Wednesday.', 'Statements can be exported to PDF and printed from there.', 'You\'ll update them on Monday either way.'],
    checklist: ['Apologises for the missed date and owns it', 'Explains the delay honestly and simply', 'Gives the new date (next Wednesday)', 'Offers the PDF workaround', 'Commits to an update on Monday', 'Calm and confident tone']
  }
];
