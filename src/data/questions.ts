import type { CategoryId, Question } from '@/types';

/**
 * QuizVerse Question Bank (30 curated questions: 10 per category).
 * To add or edit questions, simply append or update entries following the `Question` interface.
 * Ensure every item has exactly 4 options and one unambiguous `correctIndex` (0-3).
 */
export const QUESTIONS: readonly Question[] = [
  // =========================================================================
  // RELATIONAL (10) — Personal life, EQ, communication, trust, boundaries
  // =========================================================================
  {
    id: 'rel-1',
    category: 'relational',
    topic: 'Communication',
    difficulty: 'Easy',
    question:
      'Your close friend seems unusually quiet and distracted during lunch. What is the most supportive way to open the conversation?',
    options: [
      'Say, "You seem quiet today—everything okay? I’m here if you want to talk."',
      'Tell them to cheer up and stop bringing down the mood.',
      'Immediately guess what is wrong and start giving unsolicited advice.',
      'Ignore it completely and change the topic to your own day.',
    ],
    correctIndex: 0,
    explanation:
      'Gently noticing their mood while offering an open, pressure-free invitation creates psychological safety without forcing disclosure or dismissing their feelings.',
  },
  {
    id: 'rel-2',
    category: 'relational',
    topic: 'Empathy',
    difficulty: 'Easy',
    question:
      'A teammate is upset after their proposal was rejected in a meeting. Which response best demonstrates genuine empathy?',
    options: [
      '“That sounds really disappointing—you put a lot of thought into it. Want to grab coffee or unpack it together?”',
      '“At least you still have a job; other people have it much worse.”',
      '“I told you beforehand that the committee wouldn’t approve it.”',
      '“Don’t take it personally—just move on right away.”',
    ],
    correctIndex: 0,
    explanation:
      'Validating the emotion before offering support or next steps shows true empathy, whereas minimizing, blaming, or rushing past feelings leaves people feeling unheard.',
  },
  {
    id: 'rel-3',
    category: 'relational',
    topic: 'Trust',
    difficulty: 'Medium',
    question:
      'You accidentally forgot a promise you made to send a family member important documents before Friday. What builds the most trust moving forward?',
    options: [
      'Own the mistake promptly, apologize sincerely, send the documents with a clear ETA, and set a safeguard so it doesn’t repeat.',
      'Blame your busy week and hope they forgot about the deadline.',
      'Wait until they ask, then say you thought they meant next Friday.',
      'Over-apologize repeatedly without taking any concrete action to fix it.',
    ],
    correctIndex: 0,
    explanation:
      'Trust is rebuilt through accountability, prompt repair, and changed behavior—not excuses, avoidance, or hollow apologies.',
  },
  {
    id: 'rel-4',
    category: 'relational',
    topic: 'Conflict Resolution',
    difficulty: 'Medium',
    question:
      'During a heated disagreement with your partner over household chores, emotions begin to spike. What is the healthiest next step?',
    options: [
      'Propose a short 20-minute pause to cool down, agree on when to resume, and revisit the issue using “I” statements.',
      'Walk out silently without saying when or whether you will return.',
      'Bring up every past mistake they have made to prove your point.',
      'Keep arguing louder until one person finally gives up.',
    ],
    correctIndex: 0,
    explanation:
      'A timed pause prevents emotional flooding while reassuring the other person that you remain committed to resolving the issue calmly.',
  },
  {
    id: 'rel-5',
    category: 'relational',
    topic: 'Family',
    difficulty: 'Medium',
    question:
      'A parent keeps criticizing your career choice during family dinners, leaving you drained. How do you handle it constructively?',
    options: [
      'Calmly share that you value their care, state that criticism at dinner hurts, and ask to keep career debates off the table unless you ask for advice.',
      'Stop attending all family gatherings permanently without explaining why.',
      'Snap back sarcastically about their own career decisions.',
      'Secretly resent them while pretending everything is completely fine.',
    ],
    correctIndex: 0,
    explanation:
      'Pairing warmth with a clear, respectful boundary protects the relationship while establishing what behavior works for you.',
  },
  {
    id: 'rel-6',
    category: 'relational',
    topic: 'Friendship',
    difficulty: 'Medium',
    question:
      'A friend casually shares a private secret you confided in them with a mutual acquaintance. What is the wisest response?',
    options: [
      'Have a direct, private conversation explaining how the breach affected your trust and clarify what you expect going forward.',
      'Share one of their secrets in return so things feel “even.”',
      'Subtly post an angry quote on social media without naming them.',
      'Pretend nothing happened and keep sharing sensitive details as before.',
    ],
    correctIndex: 0,
    explanation:
      'Addressing the breach calmly and directly gives the friendship a real chance to repair—or gives you clear information about whether to limit vulnerability.',
  },
  {
    id: 'rel-7',
    category: 'relational',
    topic: 'Emotional Intelligence',
    difficulty: 'Hard',
    question:
      'You receive tough critical feedback on a project you worked nights to finish, and your first impulse is to defend yourself. What reflects high emotional intelligence?',
    options: [
      'Pause, take a breath, ask clarifying questions to understand the specifics, and thank them for the perspective before deciding what to adjust.',
      'Immediately list every constraint and blame teammates for any shortcomings.',
      'Internalize it as proof that you are incompetent and disengage from the project.',
      'Politely nod, ignore the feedback entirely, and keep doing the exact same thing.',
    ],
    correctIndex: 0,
    explanation:
      'Emotional self-regulation lets you separate your self-worth from your work, turn defensiveness into curiosity, and extract actionable insights.',
  },
  {
    id: 'rel-8',
    category: 'relational',
    topic: 'Boundaries',
    difficulty: 'Easy',
    question:
      'A coworker repeatedly asks you to cover non-urgent tasks late on Friday evenings, cutting into your personal time. What is the healthiest way to decline?',
    options: [
      '“I’m wrapping up for the week and can’t take this on tonight, but I can look at it Monday morning if it still needs help.”',
      'Say yes again while quietly burning out and resenting them.',
      'Leave their message unread until Tuesday and pretend you didn’t see it.',
      'Reply aggressively that they are terrible at time management.',
    ],
    correctIndex: 0,
    explanation:
      'Healthy boundaries are brief, polite, firm, and offer a realistic alternative without unnecessary guilt or hostility.',
  },
  {
    id: 'rel-9',
    category: 'relational',
    topic: 'Teamwork',
    difficulty: 'Hard',
    question:
      'Two colleagues on your project team strongly disagree on the technical direction, stalling progress. As a peer facilitator, what helps most?',
    options: [
      'Summarize the goals both sides share, surface each option’s trade-offs transparently, and propose a quick time-boxed experiment or decision criteria.',
      'Pick whichever colleague is louder so the meeting ends faster.',
      'Avoid the conflict and let both colleagues secretly build incompatible versions.',
      'Escalate immediately to senior leadership without discussing it with the team first.',
    ],
    correctIndex: 0,
    explanation:
      'Reframing a personal clash around shared objectives and objective criteria helps teams disagree productively and converge on strong decisions.',
  },
  {
    id: 'rel-10',
    category: 'relational',
    topic: 'Work-Life Balance',
    difficulty: 'Easy',
    question:
      'You realize you have been answering work messages during dinner with loved ones every night for weeks. What small habit creates the strongest reset?',
    options: [
      'Set a clear evening notification mute window, leave your phone in another room during meals, and communicate your offline hours to your team.',
      'Wait for your next annual vacation to rest and change nothing daily.',
      'Keep checking your phone under the table so nobody notices.',
      'Tell yourself you will “be more present” without changing any notifications or habits.',
    ],
    correctIndex: 0,
    explanation:
      'Environment design and clear expectations make boundaries automatic and sustainable—protecting both your focus at work and your presence at home.',
  },

  // =========================================================================
  // TECHNICAL (10) — CS, AI/ML, Electronics, Robotics, IoT, Modern Software
  // =========================================================================
  {
    id: 'tech-1',
    category: 'technical',
    topic: 'Data Structures & Algorithms',
    difficulty: 'Easy',
    question: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(1)'],
    correctIndex: 0,
    explanation:
      'Binary search halves the remaining search space on each comparison, guaranteeing at most ⌈log₂(n + 1)⌉ steps in the worst case.',
  },
  {
    id: 'tech-2',
    category: 'technical',
    topic: 'Operating Systems',
    difficulty: 'Medium',
    question:
      'In Operating Systems, which of the following is NOT one of the four Coffman conditions required for a deadlock to occur?',
    options: ['Preemption', 'Mutual Exclusion', 'Hold and Wait', 'Circular Wait'],
    correctIndex: 0,
    explanation:
      'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Allowing preemption actually prevents deadlock.',
  },
  {
    id: 'tech-3',
    category: 'technical',
    topic: 'Networking',
    difficulty: 'Easy',
    question:
      'Which HTTP status code indicates that the server successfully processed a request and created a new resource?',
    options: ['201 Created', '200 OK', '204 No Content', '304 Not Modified'],
    correctIndex: 0,
    explanation:
      'HTTP 201 Created specifically confirms that a request succeeded and resulted in one or more new resources being created (commonly returned by POST endpoints).',
  },
  {
    id: 'tech-4',
    category: 'technical',
    topic: 'Databases',
    difficulty: 'Medium',
    question: 'In database transactions, what does the "I" in ACID stand for?',
    options: ['Isolation', 'Integrity', 'Indexing', 'Idempotency'],
    correctIndex: 0,
    explanation:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability. Isolation ensures concurrent transactions do not interfere improperly with each other.',
  },
  {
    id: 'tech-5',
    category: 'technical',
    topic: 'AI / ML',
    difficulty: 'Hard',
    question:
      'In the Transformer architecture’s scaled dot-product attention, why is QKᵀ divided by √dₖ before applying softmax?',
    options: [
      'To keep dot-product magnitudes from growing large and pushing softmax into regions with vanishingly small gradients.',
      'To reduce the number of trainable weights in the feed-forward layer by half.',
      'To enforce causal masking so tokens cannot attend to future positions.',
      'To convert continuous token embeddings directly into discrete one-hot vectors.',
    ],
    correctIndex: 0,
    explanation:
      'As the key dimension dₖ grows, the variance of QKᵀ scales proportionally to dₖ. Scaling by 1/√dₖ keeps variance near 1 so softmax stays responsive with healthy gradients.',
  },
  {
    id: 'tech-6',
    category: 'technical',
    topic: 'AI / ML',
    difficulty: 'Medium',
    question:
      'A classifier achieves 99% accuracy on training data but only 62% accuracy on unseen validation data. What is the primary issue?',
    options: ['Overfitting (high variance)', 'Underfitting (high bias)', 'Data leakage', 'Vanishing gradients'],
    correctIndex: 0,
    explanation:
      'A large gap between high training performance and poor validation performance is the classic signature of overfitting, where the model memorizes training noise.',
  },
  {
    id: 'tech-7',
    category: 'technical',
    topic: 'Electronics',
    difficulty: 'Easy',
    question:
      'Using Ohm’s law, what current flows through a 240 Ω resistor connected across a 12 V DC supply?',
    options: ['0.05 A (50 mA)', '0.5 A (500 mA)', '20 A', '2.88 A'],
    correctIndex: 0,
    explanation: 'By Ohm’s law, I = V / R = 12 V / 240 Ω = 0.05 A, which equals 50 milliamperes (mA).',
  },
  {
    id: 'tech-8',
    category: 'technical',
    topic: 'Embedded / Microcontrollers',
    difficulty: 'Medium',
    question:
      'Which serial communication protocol uses just two open-drain lines (SDA and SCL) with pull-up resistors to connect multiple peripherals by address?',
    options: ['I²C', 'SPI', 'UART', 'USB'],
    correctIndex: 0,
    explanation:
      'I²C (Inter-Integrated Circuit) uses SDA (Serial Data) and SCL (Serial Clock) with pull-up resistors and 7- or 10-bit device addressing.',
  },
  {
    id: 'tech-9',
    category: 'technical',
    topic: 'Robotics',
    difficulty: 'Hard',
    question:
      'In a PID feedback controller for a robotic arm, what is the main role of the Integral (I) term?',
    options: [
      'Eliminating persistent steady-state error by accumulating past error over time.',
      'Damping sudden velocity spikes by reacting only to the rate of error change.',
      'Providing an immediate proportional push strictly based on the current error.',
      'Converting raw encoder pulses into forward kinematic matrices.',
    ],
    correctIndex: 0,
    explanation:
      'While P reacts to present error and D predicts future error trends to damp overshoot, the I term sums historical error to drive steady-state offset to zero.',
  },
  {
    id: 'tech-10',
    category: 'technical',
    topic: 'IoT & Modern Software',
    difficulty: 'Hard',
    question:
      'Why is MQTT widely preferred over standard HTTP for battery-powered IoT sensors operating over unreliable networks?',
    options: [
      'It uses a lightweight binary publish/subscribe protocol with minimal header overhead and configurable QoS levels.',
      'It automatically encrypts video streams at 4K without consuming any extra RAM.',
      'It replaces TCP/IP entirely with direct peer-to-peer satellite routing.',
      'It guarantees zero latency by polling the server continuously every millisecond.',
    ],
    correctIndex: 0,
    explanation:
      'MQTT’s compact binary packet headers, pub/sub broker model, keep-alive mechanism, and QoS levels (0, 1, 2) drastically reduce bandwidth and battery usage.',
  },

  // =========================================================================
  // MATHEMATICAL (10) — Arithmetic, Calculus, Geometry (rendered with KaTeX)
  // =========================================================================
  {
    id: 'math-1',
    category: 'mathematical',
    topic: 'Percentages',
    difficulty: 'Easy',
    question:
      'A jacket originally costs $\\$120$. It is discounted by $25\\%$, and then an extra $10\\%$ off the sale price is applied. What is the final price?',
    options: ['$\\$81$', '$\\$78$', '$\\$84$', '$\\$90$'],
    correctIndex: 0,
    explanation:
      'After a $25\\%$ discount: $120 \\times 0.75 = 90$. Applying an additional $10\\%$ off: $90 \\times 0.90 = 81$. The final price is $\\$81$.',
  },
  {
    id: 'math-2',
    category: 'mathematical',
    topic: 'Ratios',
    difficulty: 'Easy',
    question:
      'Two partners split a profit in the ratio $3:5$. If the total profit is $\\$4{,}000$, how much does the partner with the larger share receive?',
    options: ['$\\$2{,}500$', '$\\$1{,}500$', '$\\$2{,}400$', '$\\$2{,}800$'],
    correctIndex: 0,
    explanation:
      'The ratio has $3 + 5 = 8$ equal parts. Each part is $4000 / 8 = 500$, so the larger share is $5 \\times 500 = \\$2{,}500$.',
  },
  {
    id: 'math-3',
    category: 'mathematical',
    topic: 'Speed & Time',
    difficulty: 'Medium',
    question:
      'A train travels $180\\text{ km}$ at $60\\text{ km/h}$ and returns along the same route at $90\\text{ km/h}$. What is its average speed for the entire round trip?',
    options: [
      '$72\\text{ km/h}$',
      '$75\\text{ km/h}$',
      '$70\\text{ km/h}$',
      '$78\\text{ km/h}$',
    ],
    correctIndex: 0,
    explanation:
      'Total distance is $360\\text{ km}$. Outbound time is $180/60 = 3\\text{ h}$ and return time is $180/90 = 2\\text{ h}$, totaling $5\\text{ h}$. Average speed $= 360 / 5 = 72\\text{ km/h}$.',
  },
  {
    id: 'math-4',
    category: 'mathematical',
    topic: 'Calculus — Limits',
    difficulty: 'Easy',
    question: 'Evaluate the limit: $$\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$$',
    options: ['$6$', '$3$', '$0$', 'Does not exist'],
    correctIndex: 0,
    explanation:
      'Factor the numerator as $(x - 3)(x + 3)$. For $x \\neq 3$, the expression simplifies to $x + 3$. Taking $x \\to 3$ gives $3 + 3 = 6$.',
  },
  {
    id: 'math-5',
    category: 'mathematical',
    topic: 'Calculus — Derivatives',
    difficulty: 'Medium',
    question: 'What is the derivative of $f(x) = 3x^4 - 5x^2 + 7$?',
    options: [
      '$12x^3 - 10x$',
      '$12x^3 - 5x$',
      '$3x^3 - 10x + 7$',
      '$12x^4 - 10x^2$',
    ],
    correctIndex: 0,
    explanation:
      'Apply the power rule term by term: $\\frac{d}{dx}(3x^4) = 12x^3$, $\\frac{d}{dx}(-5x^2) = -10x$, and $\\frac{d}{dx}(7) = 0$.',
  },
  {
    id: 'math-6',
    category: 'mathematical',
    topic: 'Calculus — Integrals',
    difficulty: 'Hard',
    question: 'Evaluate the definite integral: $$\\int_{0}^{2} (3x^2 + 2x)\\,dx$$',
    options: ['$12$', '$8$', '$10$', '$16$'],
    correctIndex: 0,
    explanation:
      'An antiderivative is $F(x) = x^3 + x^2$. Evaluating from $0$ to $2$: $F(2) - F(0) = (2^3 + 2^2) - 0 = 8 + 4 = 12$.',
  },
  {
    id: 'math-7',
    category: 'mathematical',
    topic: 'Geometry — Triangles',
    difficulty: 'Easy',
    question:
      'A right triangle has perpendicular legs of length $9\\text{ cm}$ and $12\\text{ cm}$. What is the length of its hypotenuse?',
    options: [
      '$15\\text{ cm}$',
      '$14\\text{ cm}$',
      '$16\\text{ cm}$',
      '$21\\text{ cm}$',
    ],
    correctIndex: 0,
    explanation:
      'By the Pythagorean theorem, $c = \\sqrt{9^2 + 12^2} = \\sqrt{81 + 144} = \\sqrt{225} = 15\\text{ cm}$.',
  },
  {
    id: 'math-8',
    category: 'mathematical',
    topic: 'Geometry — Circles',
    difficulty: 'Medium',
    question: 'A circle has a circumference of $10\\pi\\text{ cm}$. What is its area?',
    options: [
      '$25\\pi\\text{ cm}^2$',
      '$10\\pi\\text{ cm}^2$',
      '$50\\pi\\text{ cm}^2$',
      '$100\\pi\\text{ cm}^2$',
    ],
    correctIndex: 0,
    explanation:
      'Since $C = 2\\pi r = 10\\pi$, the radius is $r = 5\\text{ cm}$. The area is $A = \\pi r^2 = \\pi (5)^2 = 25\\pi\\text{ cm}^2$.',
  },
  {
    id: 'math-9',
    category: 'mathematical',
    topic: 'Geometry — Angles',
    difficulty: 'Medium',
    question: 'What is the sum of all interior angles of a regular hexagon?',
    options: ['$720^\\circ$', '$540^\\circ$', '$900^\\circ$', '$600^\\circ$'],
    correctIndex: 0,
    explanation:
      'For an $n$-sided polygon, the interior angle sum is $(n - 2) \\times 180^\\circ$. With $n = 6$: $(6 - 2) \\times 180^\\circ = 720^\\circ$.',
  },
  {
    id: 'math-10',
    category: 'mathematical',
    topic: 'Calculus — Optimization',
    difficulty: 'Hard',
    question: 'At what value of $x$ does the function $f(x) = x^2 - 6x + 11$ reach its global minimum?',
    options: ['$x = 3$', '$x = -3$', '$x = 2$', '$x = 6$'],
    correctIndex: 0,
    explanation:
      'Set the first derivative to zero: $f\'(x) = 2x - 6 = 0 \\Rightarrow x = 3$. Since $f\'\'(x) = 2 > 0$, this stationary point is a global minimum.',
  },
];

export function getQuestionsByCategory(category: CategoryId): Question[] {
  return QUESTIONS.filter((q) => q.category === category);
}
