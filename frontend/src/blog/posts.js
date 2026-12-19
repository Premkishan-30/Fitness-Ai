import { BRAND } from '../brand.js';

const disclaimer = 'General wellness information, not medical advice.';

const post = (data) => ({
  ...data,
  author: { name: `${BRAND.name} Team`, role: 'Product editorial team' },
  coverImage: { url: null, alt: null },
  isSample: true,
  content: [...data.content, { type: 'callout', text: disclaimer }],
});

export const BLOG_POSTS = [
  post({
    id: 'connected-health-picture', slug: 'welcome-to-fitnessai-one-connected-health-picture',
    title: `Welcome to ${BRAND.name}: one connected health picture`, category: 'Product', tags: ['product', 'context', 'devices'],
    excerpt: 'A calm introduction to bringing everyday health signals into one place, with room for your own context.', publishedAt: '2026-01-14', updatedAt: '2026-01-14',
    content: [
      { type: 'heading', level: 2, text: 'Start with context' },
      { type: 'paragraph', text: `${BRAND.name} is a product preview for looking at everyday wellness information together. Instead of asking one number to explain your day, the experience is designed to put activity, sleep, recovery, nutrition, and device notes beside one another.` },
      { type: 'paragraph', text: 'That does not make the information complete or definitive. It simply gives you a place to notice what changed, add a little context, and decide which questions are worth carrying forward.' },
      { type: 'heading', level: 2, text: 'Your experience stays part of the picture' },
      { type: 'paragraph', text: 'A connected view should leave room for how you feel, what your schedule looked like, and what matters to you. A device reading can be an observation; it is not an instruction. You can review a trend, add a note, or leave a signal alone when it is not useful.' },
      { type: 'list', items: ['Review signals together', 'Add lightweight context', 'Choose the next question that feels useful'] },
      { type: 'quote', text: 'The goal is a clearer picture, not a louder dashboard.' },
    ],
  }),
  post({
    id: 'gentle-wind-down', slug: 'a-gentle-wind-down-routine-you-can-actually-keep', title: 'A gentle wind-down routine you can actually keep', category: 'Sleep', tags: ['sleep', 'routine', 'habits'],
    excerpt: 'A flexible evening cue can make it easier to notice when your day is changing pace.', publishedAt: '2026-01-28', updatedAt: '2026-01-28',
    content: [
      { type: 'heading', level: 2, text: 'Make the cue small' },
      { type: 'paragraph', text: 'A wind-down routine does not need to be elaborate. It might be dimming a screen, putting a book nearby, or taking a moment to write down tomorrow’s first task. The most useful cue is one that still feels possible on an ordinary evening.' },
      { type: 'paragraph', text: 'Try linking the cue to something you already do. When it becomes familiar, it can help mark a transition without turning the evening into another project to complete.' },
      { type: 'heading', level: 2, text: 'Leave room for real life' },
      { type: 'paragraph', text: 'Travel, late plans, caring responsibilities, and changing energy can all affect a night. A routine that can flex is easier to return to than one that depends on perfect conditions. Notice what helps, keep what fits, and let the rest go.' },
      { type: 'list', items: ['Pick one repeatable cue', 'Keep the first step easy', 'Treat an interrupted evening as information, not failure'] },
    ],
  }),
  post({
    id: 'recovery-days', slug: 'recovery-days-arent-lazy-days', title: "Recovery days aren't lazy days", category: 'Recovery', tags: ['recovery', 'activity', 'context'],
    excerpt: 'Pausing can be a practical part of keeping movement in your life, especially when your week is full.', publishedAt: '2026-02-11', updatedAt: '2026-02-11',
    content: [
      { type: 'heading', level: 2, text: 'Rest is still part of the plan' },
      { type: 'paragraph', text: 'It is easy to measure a day by what you completed. Recovery invites a different question: what would help you feel ready for what comes next? That might mean a slower walk, a quiet afternoon, or simply leaving space between demanding parts of the week.' },
      { type: 'paragraph', text: 'There is no universal recovery schedule. Your routine, recent activity, comfort, and energy all provide context. A summary can help you look back, but it cannot decide what your body needs.' },
      { type: 'heading', level: 2, text: 'Use gentler choices without judgment' },
      { type: 'paragraph', text: 'If a plan starts to feel like pressure, adjust it. A smaller version of a routine can be a useful way to stay connected to the habit while respecting the day you are having.' },
      { type: 'quote', text: 'A pause can protect the routine you want to return to.' },
    ],
  }),
  post({
    id: 'small-movement-big-streaks', slug: 'small-movement-big-streaks-building-a-habit-that-sticks', title: 'Small movement, big streaks: building a habit that sticks', category: 'Activity', tags: ['activity', 'habits', 'movement'],
    excerpt: 'A habit becomes easier to revisit when its first step belongs in your actual day.', publishedAt: '2026-02-25', updatedAt: '2026-02-25',
    content: [
      { type: 'heading', level: 2, text: 'Begin with the version you can repeat' },
      { type: 'paragraph', text: 'A movement habit can start with a short break, a walk around the block, or a few minutes of mobility. The point is not to make the first version impressive. It is to make it clear enough that you know how to begin.' },
      { type: 'paragraph', text: 'Attach the action to a stable part of your day, such as after a meeting or before you make tea. A familiar cue reduces the number of decisions between intention and action.' },
      { type: 'heading', level: 2, text: 'Let consistency look human' },
      { type: 'paragraph', text: 'Missed days happen. Instead of restarting with a bigger plan, return with the smallest version that still feels meaningful. Notes and activity summaries can help you see which cues fit your week, without turning a streak into a judgment.' },
      { type: 'list', items: ['Choose a cue you already have', 'Make the first action brief', 'Review what helped once a week'] },
    ],
  }),
  post({
    id: 'hydration-without-overthinking', slug: 'hydration-habits-without-the-overthinking', title: 'Hydration habits without the overthinking', category: 'Nutrition', tags: ['nutrition', 'hydration', 'habits'],
    excerpt: 'Simple reminders and visible cues can make drinking water feel less like another thing to optimize.', publishedAt: '2026-03-10', updatedAt: '2026-03-10',
    content: [
      { type: 'heading', level: 2, text: 'Make the choice visible' },
      { type: 'paragraph', text: 'A bottle near your desk, a glass with a meal, or a reminder before you leave home can make hydration easier to remember. Pick the cue that fits your environment instead of building a system that needs constant attention.' },
      { type: 'paragraph', text: 'Busy days and changing routines can make any habit uneven. A missed reminder is not a reason to compensate or keep score. It is simply a prompt to notice what would make the next moment easier.' },
      { type: 'heading', level: 2, text: 'Keep personal context in view' },
      { type: 'paragraph', text: 'What feels useful can vary with your day, environment, and personal circumstances. Product notes can help you remember patterns, while personal guidance should come from a qualified professional when you need it.' },
      { type: 'quote', text: 'The best reminder is the one you can live with.' },
    ],
  }),
  post({
    id: 'read-trend-line', slug: 'how-to-read-a-trend-line-without-panicking', title: 'How to read a trend line without panicking', category: 'Product', tags: ['product', 'trends', 'context'],
    excerpt: 'A line on a screen is a starting point for questions, not a verdict about you.', publishedAt: '2026-03-24', updatedAt: '2026-03-24',
    content: [
      { type: 'heading', level: 2, text: 'Zoom out before you react' },
      { type: 'paragraph', text: 'A chart can make a small change feel significant, especially when you are looking closely. Start by checking the time window, the source of the reading, and whether anything about the day was unusual. Context can make a chart easier to understand.' },
      { type: 'paragraph', text: 'One point may be incomplete, delayed, or simply different from the surrounding pattern. Looking across a wider view can help you ask a calmer question about what changed.' },
      { type: 'heading', level: 2, text: 'Write down the question' },
      { type: 'paragraph', text: 'A short note such as “different schedule” or “new device setting” gives the trend a little context. If a reading worries you or relates to how you feel, take that concern to a qualified professional rather than relying on a dashboard alone.' },
      { type: 'list', items: ['Check the range and source', 'Add a brief context note', 'Treat the chart as an observation'] },
    ],
  }),
  post({
    id: 'connected-health-devices', slug: 'what-connected-health-means-for-your-devices', title: "What 'connected health' means for your devices", category: 'Product', tags: ['devices', 'product', 'privacy'],
    excerpt: 'Connected health is less about collecting everything and more about making the information you choose easier to review.', publishedAt: '2026-04-07', updatedAt: '2026-04-07',
    content: [
      { type: 'heading', level: 2, text: 'Different devices, different context' },
      { type: 'paragraph', text: 'A watch, ring, phone, or journal may describe different parts of a day. Each source has its own timing, setup, and limits. Bringing them together can make comparison easier, as long as the differences remain visible.' },
      { type: 'paragraph', text: `${BRAND.name} is designed around that context. A device connection should support a review, not replace your own experience or turn every signal into an action item.` },
      { type: 'heading', level: 2, text: 'Choose what helps you' },
      { type: 'paragraph', text: 'More information is not always more useful. Keep the signals and notes that help you understand your routine, and leave out what adds noise. A connected picture should feel more settled, not more demanding.' },
      { type: 'quote', text: 'Connection is useful when it gives context back to you.' },
    ],
  }),
];

export const BLOG_CATEGORIES = ['All', ...new Set(BLOG_POSTS.map((item) => item.category))];
