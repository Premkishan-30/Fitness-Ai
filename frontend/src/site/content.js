// Product content mirrors the app preview (src/app/AppWorkspace.jsx). All values are sample data.

export const NAV = [
  ['signals', 'Signals'], ['dashboard', 'Product'], ['coach', 'Coach'],
  ['devices', 'Devices'], ['nutrition', 'Nutrition'], ['privacy', 'Privacy'], ['faq', 'FAQ'],
];

// The first scene of the body story: the whole body, before any one signal is read.
export const OVERVIEW = {
  key: 'Overview', title: 'One body. Four signals.',
  body: 'FitnessAI is the intelligence that connects them. Scroll to move through the body and read sleep, recovery, nutrition and activity, each in the context of the others.',
};

export const STEPS = [
  {
    key: 'Sleep', title: 'Rest sets the baseline.', value: '82', unit: '/ 100', status: '24 minutes above your usual',
    body: 'Duration, efficiency and consistency show how the night actually went, against your own usual.',
    stats: [['Time asleep', '7h 42m'], ['Consistency', '76%'], ['Efficiency', '89%']],
  },
  {
    key: 'Recovery', title: 'Read what your body carried over.', value: '78', unit: '%', status: 'Within your usual range',
    body: 'Heart-rate variability and resting heart rate sit beside sleep, so a low morning has context.',
    stats: [['Respiratory rate', '15.2 / min'], ['HRV', '54 ms'], ['Resting heart rate', '58 bpm']],
  },
  {
    key: 'Nutrition', title: 'Fuel, without the guesswork.', value: '1,640', unit: 'kcal', status: 'Of a 2,200 kcal target, logged by you',
    body: 'Log meals and water, set goals, and look up what is in the products you choose.',
    stats: [['Protein', '96 / 130 g'], ['Carbohydrates', '182 / 250 g'], ['Water', '1.4 / 2.5 L']],
  },
  {
    key: 'Activity', title: 'Effort, in proportion.', value: '11.4', unit: 'strain', status: 'Moderate effort',
    body: 'Steps, active time and daily strain show how much you asked of yourself.',
    stats: [['Workouts this week', '4'], ['Steps', '8,240'], ['Active time', '58 min']],
  },
  {
    key: 'Together', title: 'One day, read as one.', value: '4', unit: 'signals', status: 'A steady day with room to move',
    body: 'A short night explains a slower morning. A hard session changes what tonight should look like. The connections are the point.',
    stats: [['Today', 'A steady start'], ['Room for', 'Easy movement'], ['Tonight', 'Wind down early']],
  },
];

export const VIEWS = {
  Today: {
    heading: 'A steady start, with room to recharge.',
    metrics: [['Sleep', '7h 42m', '+24 min'], ['Recovery', '78%', '+6%'], ['Movement', '8,240', '+12%'], ['Resting HR', '58 bpm', '−2 bpm']],
    chartTitle: 'Recovery, last seven days', unit: '%', series: [64, 72, 61, 83, 69, 74, 78],
    insight: ['A gentler start, a stronger day', 'Recovery is above your recent average. A balanced lunch and a relaxed walk after work fit the day.'],
  },
  Sleep: {
    heading: 'Your bedtime is getting steadier.',
    metrics: [['Sleep score', '82', '+4 pts'], ['Time asleep', '7h 42m', '+24 min'], ['Efficiency', '89%', '+3%'], ['Consistency', '76%', '+5%']],
    chartTitle: 'Hours asleep, last seven nights', unit: 'h', series: [6.8, 7.1, 6.5, 7.9, 7.2, 7.4, 7.7],
    insight: ['Consistency is the lever', 'A comfortable, predictable wind-down is the habit most worth keeping this week.'],
  },
  Recovery: {
    heading: 'Well placed to take on a steady day.',
    metrics: [['HRV', '54 ms', '+4 ms'], ['Resting HR', '58 bpm', '−2 bpm'], ['Respiratory rate', '15.2', 'Stable'], ['Skin temp.', '+0.1 °C', 'Stable']],
    chartTitle: 'Heart-rate variability, ms', unit: 'ms', series: [48, 51, 47, 55, 50, 52, 54],
    insight: ['Signals sit in your usual range', 'Sleep and HRV are both supportive today. Weigh that alongside how you feel.'],
  },
  Activity: {
    heading: 'Moderate effort, comfortably paced.',
    metrics: [['Daily strain', '11.4', '+1.2'], ['Steps', '8,240', '+12%'], ['Active time', '58 min', '+8 min'], ['Workouts', '4 / week', 'On plan']],
    chartTitle: 'Daily strain, last seven days', unit: '', series: [9.1, 12.4, 7.8, 8.6, 5.1, 4.2, 11.4],
    insight: ['Balance the week', 'After a strength day and a recovery ride, an easy walk keeps the rhythm without piling on.'],
  },
  Biomarkers: {
    heading: 'Lab results, kept in context.',
    markers: [
      ['Apolipoprotein B', '82 mg/dL', 'Within reference'], ['Vitamin D', '34 ng/mL', 'Within reference'],
      ['Hemoglobin A1c', '5.2 %', 'Within reference'], ['hs-CRP', '1.1 mg/L', 'Review with clinician'], ['Ferritin', '74 ng/mL', 'Within reference'],
    ],
    insight: ['For context, not diagnosis', 'Reference ranges vary by laboratory and person. Discuss results with a qualified professional.'],
  },
};

// Each answer carries the seven days behind every number it cites, today last.
export const QUESTIONS = [
  {
    q: 'What does my recovery score mean?',
    answer: 'Recovery is an estimate built from your sleep and heart signals. Today it reads 78%. Your HRV is 54 ms, above your recent average, and your resting heart rate is 58 bpm, a little below it. Both support a steady day.',
    signals: [
      { label: 'Recovery', unit: '%', series: [64, 72, 61, 83, 69, 74, 78] },
      { label: 'Heart-rate variability', unit: ' ms', series: [48, 51, 47, 55, 50, 52, 54] },
      { label: 'Resting heart rate', unit: ' bpm', series: [61, 60, 62, 59, 60, 59, 58] },
    ],
    note: 'It is not a diagnosis. Use it alongside how you feel.',
  },
  {
    q: 'How can I support better sleep tonight?',
    answer: 'You slept 7.7 hours, more than your recent average. Consistency is 76%, so that is where a small change would show. Try dimming the lights, putting screens away and keeping the same bedtime tonight.',
    signals: [
      { label: 'Time asleep', unit: ' h', series: [6.8, 7.1, 6.5, 7.9, 7.2, 7.4, 7.7] },
      { label: 'Consistency', unit: '%', series: [68, 70, 69, 73, 71, 74, 76] },
      { label: 'Efficiency', unit: '%', series: [84, 86, 85, 88, 87, 86, 89] },
    ],
    note: 'General wellness guidance, not a medical recommendation.',
  },
  {
    q: 'Suggest a gentle activity for today.',
    answer: 'A relaxed walk or an easy mobility session would fit. Your strain is already 11.4, above your recent average, and you are at 8,240 steps, so there is no need to chase more.',
    signals: [
      { label: 'Daily strain', unit: '', series: [9.1, 12.4, 7.8, 8.6, 5.1, 4.2, 11.4] },
      { label: 'Steps', unit: '', series: [7200, 9100, 6400, 7800, 5200, 4800, 8240] },
      { label: 'Recovery', unit: '%', series: [64, 72, 61, 83, 69, 74, 78] },
    ],
    note: 'Keep the effort comfortable and pause if anything does not feel right.',
  },
];

export const DEVICES = [
  { id: 'apple', name: 'Apple Watch', via: 'via Apple Health', role: 'Activity and heart health', where: 'Worn on the wrist', adds: ['Steps and active time', 'Resting heart rate', 'Workouts'], values: ['8,240', '58 bpm', '4 / week'] },
  { id: 'oura', name: 'Oura Ring', via: 'Ring', role: 'Sleep and recovery', where: 'Worn on the finger', adds: ['Sleep window and score', 'Heart-rate variability', 'Skin temperature change'], values: ['82', '54 ms', '+0.1 °C'] },
  { id: 'whoop', name: 'WHOOP', via: 'Screen-free band', role: 'Recovery and strain', where: 'Worn on the wrist', adds: ['Daily strain', 'Recovery signals', 'Respiratory rate'], values: ['11.4', '78%', '15.2'] },
  { id: 'garmin', name: 'Garmin', via: 'Watch', role: 'Activity and training', where: 'Worn on the wrist', adds: ['Training sessions', 'Daily movement', 'Effort over time'], values: ['4 / week', '58 min', '11.4'] },
];

export const PRIVACY = [
  { id: 'sleep', name: 'Sleep', detail: 'Duration, window and score', used: 'Explaining your mornings', on: true },
  { id: 'recovery', name: 'Recovery', detail: 'HRV and resting heart rate', used: 'Readiness context', on: true },
  { id: 'nutrition', name: 'Nutrition', detail: 'Meal, macro and water logs', used: 'Daily goals', on: true },
  { id: 'activity', name: 'Activity', detail: 'Steps, strain and active time', used: 'Balancing effort and rest', on: true },
  { id: 'biomarkers', name: 'Biomarkers', detail: 'Lab results you add', used: 'Longer-term context', on: false },
];

export const FAQS = [
  ['Do I need a wearable?', 'No. You can start with habits, manual nutrition logs and goals. Device-based numbers stay unavailable until you connect one.'],
  ['Is this medical advice?', 'No. FitnessAI offers general wellness information. Take medical concerns to a qualified professional.'],
  ['Can I change what I share?', 'Yes. You choose which categories you connect, and you can change that choice whenever you need to.'],
  ['Is this connected to my data today?', 'No. This is a preview that runs on sample data. No health provider or device is connected.'],
];
