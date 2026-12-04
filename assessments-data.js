/* OAA Stage 3 (Milestone 4) — Advanced Intelligence & Psychological Question Bank
 * 70 multi-step scenarios across 14 categories (7 Objective Cognitive + 7 Reflective Psychological)
 * and 5 difficulty tiers (Foundation -> Elite). Strict separation of objective vs reflective tools.
 */
(function (global) {
  'use strict';
  const CATEGORIES = [
  {
    "id": "logical",
    "kind": "cognitive",
    "name": "Logical Reasoning",
    "bn": "যৌক্তিক বিশ্লেষণ"
  },
  {
    "id": "numerical",
    "kind": "cognitive",
    "name": "Numerical Reasoning",
    "bn": "গাণিতিক যুক্তি"
  },
  {
    "id": "verbal",
    "kind": "cognitive",
    "name": "Verbal Reasoning",
    "bn": "ভাষাগত যুক্তি"
  },
  {
    "id": "pattern",
    "kind": "cognitive",
    "name": "Pattern Recognition",
    "bn": "প্যাটার্ন শনাক্তকরণ"
  },
  {
    "id": "memory",
    "kind": "cognitive",
    "name": "Working Memory",
    "bn": "ওয়ার্কিং মেমরি"
  },
  {
    "id": "strategic",
    "kind": "cognitive",
    "name": "Strategic Thinking",
    "bn": "কৌশলগত চিন্তা"
  },
  {
    "id": "decision",
    "kind": "cognitive",
    "name": "Decision-Making",
    "bn": "সিদ্ধান্ত গ্রহণ"
  },
  {
    "id": "emotional",
    "kind": "psychological",
    "name": "Emotional Regulation",
    "bn": "আবেগ নিয়ন্ত্রণ"
  },
  {
    "id": "selfaware",
    "kind": "psychological",
    "name": "Self-Awareness",
    "bn": "আত্ম-সচেতনতা"
  },
  {
    "id": "social",
    "kind": "psychological",
    "name": "Social Intelligence",
    "bn": "সামাজিক বুদ্ধিমত্তা"
  },
  {
    "id": "adapt",
    "kind": "psychological",
    "name": "Adaptability",
    "bn": "অভিযোজন ক্ষমতা"
  },
  {
    "id": "learning",
    "kind": "psychological",
    "name": "Learning Efficiency",
    "bn": "শেখার দক্ষতা"
  },
  {
    "id": "consistency",
    "kind": "psychological",
    "name": "Consistency & Follow-Through",
    "bn": "ধারাবাহিকতা ও সম্পাদন"
  },
  {
    "id": "pressure",
    "kind": "psychological",
    "name": "Handling Uncertainty & Pressure",
    "bn": "অনিশ্চয়তা ও চাপ মোকাবিলা"
  }
];
  const DIFFICULTIES = [
  {
    "level": 1,
    "name": "Foundation",
    "bn": "ফাউন্ডেশন"
  },
  {
    "level": 2,
    "name": "Intermediate",
    "bn": "ইন্টারমিডিয়েট"
  },
  {
    "level": 3,
    "name": "Advanced",
    "bn": "অ্যাডভান্সড"
  },
  {
    "level": 4,
    "name": "Expert",
    "bn": "এক্সপার্ট"
  },
  {
    "level": 5,
    "name": "Elite",
    "bn": "এলিট"
  }
];
  const QUESTIONS = [
  {
    "id": "log-1",
    "kind": "cognitive",
    "cat": "logical",
    "diff": 1,
    "q": "All licensed pilots pass an annual medical exam. Some flight instructors are not licensed pilots. Which conclusion MUST follow?",
    "opts": [
      "No flight instructors pass an annual medical exam.",
      "Some flight instructors are not guaranteed by this rule to have passed the pilot medical exam.",
      "All people who pass an annual medical exam are licensed pilots.",
      "Every licensed pilot is a flight instructor."
    ],
    "ans": 1,
    "exp": "The premise applies only to licensed pilots. Non-pilot instructors may or may not take medical exams, so the rule does not guarantee it for them. Reversing 'All A are B' into 'All B are A' is a converse fallacy."
  },
  {
    "id": "log-2",
    "kind": "cognitive",
    "cat": "logical",
    "diff": 2,
    "q": "If the server cache is stale, users see outdated prices. Either the server cache is stale or the database replica lagged. Users are NOT seeing outdated prices. What MUST be true?",
    "opts": [
      "The server cache is stale and the replica lagged.",
      "The database replica lagged.",
      "Neither the cache is stale nor did the replica lag.",
      "Users will see outdated prices after refreshing."
    ],
    "ans": 1,
    "exp": "By modus tollens, because users do not see outdated prices, the server cache is not stale. By disjunctive syllogism ('stale OR replica lagged'), the database replica must have lagged."
  },
  {
    "id": "log-3",
    "kind": "cognitive",
    "cat": "logical",
    "diff": 3,
    "q": "Four people (A, B, C, D) sit in seats 1 to 4 from left to right. A is not next to B. C sits immediately to the left of D. B sits at seat 4. Which seat MUST A occupy?",
    "opts": [
      "Seat 1",
      "Seat 2",
      "Seat 3",
      "Either Seat 1 or Seat 2"
    ],
    "ans": 0,
    "exp": "B is at seat 4, so A cannot sit at seat 3. C and D must sit adjacent with C left of D. If A took seat 2, only seats 1 and 3 remain (not adjacent). Therefore A MUST sit at seat 1, leaving C at 2 and D at 3."
  },
  {
    "id": "log-4",
    "kind": "cognitive",
    "cat": "logical",
    "diff": 4,
    "q": "Three sealed boxes are labelled 'Apples', 'Oranges', and 'Mixed'. Every single label is guaranteed to be WRONG. You may draw ONE fruit from ONE box without looking inside. Which box should you draw from to identify all three boxes with 100% certainty?",
    "opts": [
      "Draw from the box labelled 'Apples'.",
      "Draw from the box labelled 'Oranges'.",
      "Draw from the box labelled 'Mixed'.",
      "One draw is mathematically insufficient regardless of box."
    ],
    "ans": 2,
    "exp": "Because the 'Mixed' label is wrong, that box must contain purely one fruit. If you draw an Apple from 'Mixed', it is the Apples box. Then the box labelled 'Oranges' cannot be Oranges and cannot be Apples, so it MUST be Mixed, and 'Apples' MUST be Oranges."
  },
  {
    "id": "log-5",
    "kind": "cognitive",
    "cat": "logical",
    "diff": 5,
    "q": "On an island, Knights always tell the truth and Knaves always lie. You meet two residents, X and Y. X says: 'At least one of us is a Knave.' What are X and Y?",
    "opts": [
      "Both X and Y are Knaves.",
      "X is a Knave and Y is a Knight.",
      "X is a Knight and Y is a Knave.",
      "Both X and Y are Knights."
    ],
    "ans": 2,
    "exp": "If X were a Knave, X's statement 'at least one of us is a Knave' would be TRUE—impossible since Knaves always lie. Thus X must be a Knight, making X's statement true, which forces Y to be a Knave."
  },
  {
    "id": "num-1",
    "kind": "cognitive",
    "cat": "numerical",
    "diff": 1,
    "q": "A study course originally priced at ₹2,000 is discounted by 20%. Later, a 20% fee is added to the discounted price. What is the final price?",
    "opts": [
      "₹2,000",
      "₹1,920",
      "₹1,960",
      "₹2,040"
    ],
    "ans": 1,
    "exp": "20% off ₹2,000 gives ₹1,600. Adding 20% of ₹1,600 adds ₹320, resulting in ₹1,920. Equal percentage decrease followed by increase always yields a net decrease (0.8 × 1.2 = 0.96)."
  },
  {
    "id": "num-2",
    "kind": "cognitive",
    "cat": "numerical",
    "diff": 2,
    "q": "A cyclist travels uphill at 12 km/h and returns along the exact same distance downhill at 24 km/h. What is the average speed for the entire round trip?",
    "opts": [
      "18 km/h",
      "16 km/h",
      "17.5 km/h",
      "15 km/h"
    ],
    "ans": 1,
    "exp": "Average speed over equal distances is the harmonic mean: 2ab/(a+b) = (2 × 12 × 24) / (12 + 24) = 576 / 36 = 16 km/h. Twice as much time is spent at the slower speed."
  },
  {
    "id": "num-3",
    "kind": "cognitive",
    "cat": "numerical",
    "diff": 3,
    "q": "Pipe A fills a tank in 6 hours, Pipe B fills it in 4 hours, and Drain C empties a full tank in 12 hours. If all three are opened together when the tank is empty, how long does it take to fill the tank?",
    "opts": [
      "2.4 hours",
      "3.0 hours",
      "3.5 hours",
      "2.0 hours"
    ],
    "ans": 1,
    "exp": "Net fill rate per hour = 1/6 + 1/4 − 1/12 = 2/12 + 3/12 − 1/12 = 4/12 = 1/3 of the tank per hour. Therefore, the tank fills in exactly 3.0 hours."
  },
  {
    "id": "num-4",
    "kind": "cognitive",
    "cat": "numerical",
    "diff": 4,
    "q": "A diagnostic test has a 95% true-positive rate and a 5% false-positive rate. A condition affects 1% of a population of 10,000 people. If a randomly chosen person tests positive, approximately what is the probability they actually have the condition?",
    "opts": [
      "About 95%",
      "About 50%",
      "About 16%",
      "About 5%"
    ],
    "ans": 2,
    "exp": "Out of 10,000 people: 100 have the condition → 95 test positive. 9,900 do not → 5% (495) test false positive. Total positives = 590. True probability = 95 / 590 ≈ 16.1%."
  },
  {
    "id": "num-5",
    "kind": "cognitive",
    "cat": "numerical",
    "diff": 5,
    "q": "In a mock exam, +4 marks are awarded for each correct answer and −1 mark for each wrong answer (0 for skipped). A student attempts 60 questions and scores 165 marks. How many questions did the student answer correctly?",
    "opts": [
      "41",
      "43",
      "45",
      "47"
    ],
    "ans": 2,
    "exp": "Let c = correct, w = wrong. c + w = 60 and 4c − w = 165. Adding both equations gives 5c = 225, so c = 45 (and w = 15; check: 45×4 − 15 = 165)."
  },
  {
    "id": "ver-1",
    "kind": "cognitive",
    "cat": "verbal",
    "diff": 1,
    "q": "'Cities that installed more streetlights saw a 15% drop in nighttime traffic accidents. Therefore, brighter roads always prevent driver error.' Which flaw is most evident?",
    "opts": [
      "Circular reasoning",
      "Overgeneralisation from a partial reduction to an absolute claim",
      "Ad hominem attack",
      "Appeal to authority"
    ],
    "ans": 1,
    "exp": "A 15% reduction shows a partial effect or correlation, not that lighting 'always' prevents driver error (85% of accidents still occurred)."
  },
  {
    "id": "ver-2",
    "kind": "cognitive",
    "cat": "verbal",
    "diff": 2,
    "q": "Choose the pair that best mirrors the relationship in: CATALYST : REACTION",
    "opts": [
      "Friction : Heat",
      "Spark : Ignition",
      "Enzyme : Digestion",
      "Brake : Velocity"
    ],
    "ans": 2,
    "exp": "A catalyst accelerates a chemical reaction without being consumed; an enzyme is a biological catalyst that accelerates digestion."
  },
  {
    "id": "ver-3",
    "kind": "cognitive",
    "cat": "verbal",
    "diff": 3,
    "q": "Passage: 'Although rapid prototyping reduces time to market, teams that skip architectural review accumulate technical debt that doubles maintenance costs within a year.' Which statement is MOST supported?",
    "opts": [
      "Rapid prototyping should be banned in software teams.",
      "Architectural review guarantees zero maintenance costs.",
      "Short-term speed gained by skipping review can create larger downstream costs.",
      "Maintenance costs always double after one year regardless of process."
    ],
    "ans": 2,
    "exp": "The passage contrasts short-term launch speed with downstream maintenance cost caused by skipping architectural review, without making extreme universal claims."
  },
  {
    "id": "ver-4",
    "kind": "cognitive",
    "cat": "verbal",
    "diff": 4,
    "q": "Argument: 'Students who take handwritten notes score higher on conceptual exams than students who type verbatim. Thus, laptops should be banned in lectures to raise exam scores.' Which hidden assumption does this rely on?",
    "opts": [
      "Laptops are more expensive than notebooks.",
      "The score difference is caused by the note-taking medium rather than prior study habits or self-selection.",
      "All students can write faster by hand than they can type.",
      "Conceptual exams are easier than multiple-choice exams."
    ],
    "ans": 1,
    "exp": "Jumping from correlation to a policy ban assumes causation—that the medium itself, rather than self-selected study discipline, drives the score gap."
  },
  {
    "id": "ver-5",
    "kind": "cognitive",
    "cat": "verbal",
    "diff": 5,
    "q": "An analyst writes: 'Metric X improved by 40% after we rewarded teams for Metric X, proving overall product quality rose.' Which counter-argument MOST severely weakens this conclusion?",
    "opts": [
      "Some teams disliked the new reward structure.",
      "Teams optimised narrowly for Metric X by neglecting unmeasured reliability standards (Goodhart's Law).",
      "Metric X was measured weekly instead of monthly.",
      "Competitors also track Metric X."
    ],
    "ans": 1,
    "exp": "Goodhart's Law: when a measure becomes a target, it ceases to be a good measure. Gaming Metric X at the expense of unmeasured reliability breaks the link to true quality."
  },
  {
    "id": "pat-1",
    "kind": "cognitive",
    "cat": "pattern",
    "diff": 1,
    "q": "Find the next number in the sequence: 3, 7, 15, 31, 63, ?",
    "opts": [
      "95",
      "125",
      "127",
      "129"
    ],
    "ans": 2,
    "exp": "Each term follows 2n + 1: 3×2+1=7, 7×2+1=15, 15×2+1=31, 31×2+1=63, 63×2+1=127."
  },
  {
    "id": "pat-2",
    "kind": "cognitive",
    "cat": "pattern",
    "diff": 2,
    "q": "Find the missing term in the alternating sequence: 2, 10, 4, 20, 8, 40, 16, ?",
    "opts": [
      "32",
      "60",
      "80",
      "64"
    ],
    "ans": 2,
    "exp": "Two interleaved geometric progressions: odd positions double (2, 4, 8, 16) and even positions double (10, 20, 40, 80)."
  },
  {
    "id": "pat-3",
    "kind": "cognitive",
    "cat": "pattern",
    "diff": 3,
    "q": "Find the next number: 1, 2, 6, 21, 88, ?",
    "opts": [
      "355",
      "445",
      "440",
      "352"
    ],
    "ans": 1,
    "exp": "Rule: a(n) = a(n−1)×n + n: 1×1+1=2; 2×2+2=6; 6×3+3=21; 21×4+4=88; 88×5+5 = 445."
  },
  {
    "id": "pat-4",
    "kind": "cognitive",
    "cat": "pattern",
    "diff": 4,
    "q": "In a cipher, each letter shifts forward by its position in the word (1st +1, 2nd +2, 3rd +3, 4th +4). What does 'MIND' become?",
    "opts": [
      "NKQH",
      "NKQG",
      "NJQH",
      "NLQH"
    ],
    "ans": 0,
    "exp": "M(+1)=N, I(+2)=K, N(+3)=Q, D(+4)=H → NKQH."
  },
  {
    "id": "pat-5",
    "kind": "cognitive",
    "cat": "pattern",
    "diff": 5,
    "q": "Find the next number in the second-order sequence: 4, 6, 12, 26, 52, 94, ?",
    "opts": [
      "156",
      "148",
      "162",
      "152"
    ],
    "ans": 0,
    "exp": "First differences: +2, +6, +14, +26, +42. Second differences: +4, +8, +12, +16 (+4 each step). Next second diff = +20 → next first diff = 62 → 94 + 62 = 156."
  },
  {
    "id": "mem-1",
    "kind": "cognitive",
    "cat": "memory",
    "diff": 1,
    "q": "Hold this sequence mentally: 7 – 4 – 9 – 2 – 6. Add 1 to each odd digit, subtract 1 from each even digit, then read the resulting 5 numbers in REVERSE order.",
    "opts": [
      "5 – 1 – 0 – 3 – 8",
      "5 – 1 – 10 – 3 – 8",
      "7 – 3 – 8 – 1 – 5",
      "8 – 3 – 10 – 1 – 5"
    ],
    "ans": 1,
    "exp": "Transform: 7→8, 4→3, 9→10, 2→1, 6→5 → [8, 3, 10, 1, 5]. Reversed: 5 – 1 – 10 – 3 – 8."
  },
  {
    "id": "mem-2",
    "kind": "cognitive",
    "cat": "memory",
    "diff": 2,
    "q": "Start with 'PLANET'. Swap the 1st and 5th letters, then remove the 3rd letter, then move the last letter to the very front. What 5-letter string remains?",
    "opts": [
      "TELNP",
      "TEPLN",
      "TPLEN",
      "ETLPN"
    ],
    "ans": 0,
    "exp": "P(1)L(2)A(3)N(4)E(5)T(6) → swap 1 & 5 → ELANPT → remove 3rd (A) → ELNPT → move last (T) to front → TELNP."
  },
  {
    "id": "mem-3",
    "kind": "cognitive",
    "cat": "memory",
    "diff": 3,
    "q": "Track a running register starting at 10: (1) Multiply by 3, (2) Subtract 8, (3) Divide by 2, (4) Add the original starting value, (5) Subtract 7. What is the final value?",
    "opts": [
      "12",
      "14",
      "16",
      "18"
    ],
    "ans": 1,
    "exp": "10 → ×3 = 30 → −8 = 22 → ÷2 = 11 → +10 = 21 → −7 = 14."
  },
  {
    "id": "mem-4",
    "kind": "cognitive",
    "cat": "memory",
    "diff": 4,
    "q": "A 2-back check asks whether the current letter matches the letter 2 positions earlier. In the stream [K, R, K, T, R, T, M, T], how many positions are 2-back matches?",
    "opts": [
      "1",
      "2",
      "3",
      "4"
    ],
    "ans": 2,
    "exp": "Index 2: K == index 0 (K) [match 1]; Index 3: T != R; Index 4: R != K; Index 5: T == index 3 (T) [match 2]; Index 6: M != R; Index 7: T == index 5 (T) [match 3]. Total = 3 matches."
  },
  {
    "id": "mem-5",
    "kind": "cognitive",
    "cat": "memory",
    "diff": 5,
    "q": "Three accounts start at A=12, B=8, C=15. Step 1: Move 4 from C to B. Step 2: Move half of B to A. Step 3: Move 5 from A to C. What is the difference between the largest and smallest account now?",
    "opts": [
      "8",
      "9",
      "10",
      "11"
    ],
    "ans": 2,
    "exp": "Start: A=12, B=8, C=15. Step 1 (4 from C→B): A=12, B=12, C=11. Step 2 (half of B=6 → A): A=18, B=6, C=11. Step 3 (5 from A→C): A=13, B=6, C=16. Largest (16) − Smallest (6) = 10."
  },
  {
    "id": "str-1",
    "kind": "cognitive",
    "cat": "strategic",
    "diff": 1,
    "q": "You have 4 weeks before a major exam. Subject A is worth 50% of marks and you currently score 55%. Subject B is worth 15% of marks and you already score 88%. Where does an extra 10 hours of focused study yield the highest expected return?",
    "opts": [
      "Subject B, to push from 88% to 98%.",
      "Subject A, where high weight and larger room for gain multiply total marks.",
      "Split 50/50 strictly regardless of weight.",
      "Only review chapters you already know well to stay confident."
    ],
    "ans": 1,
    "exp": "Strategic resource allocation targets high-leverage bottlenecks: Subject A carries 3.3× the weight of Subject B and has far steeper marginal gains available."
  },
  {
    "id": "str-2",
    "kind": "cognitive",
    "cat": "strategic",
    "diff": 2,
    "q": "A small team has 2 weeks to ship a feature. Option 1 builds 5 polished sub-features with no user testing. Option 2 ships the 1 core workflow in 4 days, tests with real users, and iterates for 10 days. Why is Option 2 strategically superior under uncertainty?",
    "opts": [
      "It requires writing more lines of code.",
      "It reduces feedback latency and prevents investing 2 weeks in unvalidated assumptions.",
      "It avoids ever needing to build the other sub-features.",
      "It eliminates all technical risk permanently."
    ],
    "ans": 1,
    "exp": "Shortening the feedback loop converts unknown assumptions into verified data early, preventing sunk-cost investment in the wrong direction."
  },
  {
    "id": "str-3",
    "kind": "cognitive",
    "cat": "strategic",
    "diff": 3,
    "q": "Two competing shops sell identical notebooks. If both keep prices at ₹100, each earns ₹10,000 profit. If one cuts to ₹80 alone, it earns ₹13,000 while the other earns ₹4,000. If both cut to ₹80, each earns ₹6,000. What is the strategic risk of starting a price war?",
    "opts": [
      "The rival will ignore the price cut indefinitely.",
      "A rational rival will match the cut, trapping both in the lower ₹6,000 equilibrium.",
      "Lowering prices always doubles total market demand.",
      "Customers prefer paying higher prices for identical goods."
    ],
    "ans": 1,
    "exp": "In this Prisoner's Dilemma, unilateral price-cutting triggers retaliation, leaving both competitors worse off (₹6,000 vs ₹10,000). Sustainable strategy competes on differentiation or value, not easily copied price cuts."
  },
  {
    "id": "str-4",
    "kind": "cognitive",
    "cat": "strategic",
    "diff": 4,
    "q": "A study system depends on 3 sequential steps: Concept clarity (90% reliable), Formula recall (90% reliable), and Timed execution (50% reliable). Where should you invest effort first to maximise overall exam reliability?",
    "opts": [
      "Push Concept clarity from 90% to 98%.",
      "Push Formula recall from 90% to 98%.",
      "Upgrade Timed execution from 50% to 80%, because it is the binding system constraint.",
      "Add a 4th step to the workflow."
    ],
    "ans": 2,
    "exp": "In a serial system (0.9 × 0.9 × 0.5 = 40.5%), improving the bottleneck (0.5 → 0.8) jumps total reliability to 64.8%, whereas improving a 0.9 step to 0.98 only reaches 44.1% (Theory of Constraints)."
  },
  {
    "id": "str-5",
    "kind": "cognitive",
    "cat": "strategic",
    "diff": 5,
    "q": "You must choose between Strategy A (60% chance of +100 points, 40% chance of −20 points) and Strategy B (95% chance of +45 points, 5% chance of −10 points), played ONCE with a hard survival threshold of +30 points. Which choice is strategically stronger?",
    "opts": [
      "Strategy A, because its expected value (+52) is higher than B (+42.25).",
      "Strategy B, because it clears the +30 survival threshold with 95% probability vs. 60% for A.",
      "Both are identical because both have positive expected value.",
      "Neither, because any negative outcome is unacceptable."
    ],
    "ans": 1,
    "exp": "In a single-shot game with a hard survival cutoff (+30), maximising survival probability (95% vs 60%) dominates maximising raw expected value, because you cannot average out a 40% ruin event."
  },
  {
    "id": "dec-1",
    "kind": "cognitive",
    "cat": "decision",
    "diff": 1,
    "q": "You already spent ₹1,500 on a non-refundable study app you dislike, and a free alternative clearly helps you learn twice as fast. What is the rational decision?",
    "opts": [
      "Keep using the paid app so the ₹1,500 is not wasted.",
      "Switch to the free alternative, because the ₹1,500 is a sunk cost that cannot be recovered.",
      "Use both apps equally to balance the cost.",
      "Stop studying until you get a refund."
    ],
    "ans": 1,
    "exp": "Sunk costs are already gone regardless of your next choice. Rational decisions weigh only future costs and future learning returns."
  },
  {
    "id": "dec-2",
    "kind": "cognitive",
    "cat": "decision",
    "diff": 2,
    "q": "Before committing to a reversible 1-week schedule experiment vs. an irreversible 1-year contract, how should your decision process differ?",
    "opts": [
      "Spend the exact same analysis time on both.",
      "Decide fast on the reversible 1-week experiment; reserve deep pre-mortem analysis for the irreversible 1-year contract.",
      "Avoid reversible experiments altogether.",
      "Make the irreversible decision quickly to reduce stress."
    ],
    "ans": 1,
    "exp": "Two-way doors (reversible decisions) should be tested rapidly; one-way doors (irreversible commitments) warrant rigorous downside analysis and pre-mortems."
  },
  {
    "id": "dec-3",
    "kind": "cognitive",
    "cat": "decision",
    "diff": 3,
    "q": "Your group is unanimous about launching a project early, with zero objections raised. What is the highest-value decision safeguard to run before locking the launch?",
    "opts": [
      "Launch immediately to preserve momentum.",
      "Run a 15-minute pre-mortem: assume the launch failed 3 months later and list the most likely causes.",
      "Take a second vote to confirm unanimity.",
      "Ask only the project sponsor if they feel confident."
    ],
    "ans": 1,
    "exp": "Unopposed unanimity often signals groupthink. A structured pre-mortem legitimises dissent and surfaces hidden failure modes before resources are locked."
  },
  {
    "id": "dec-4",
    "kind": "cognitive",
    "cat": "decision",
    "diff": 4,
    "q": "You evaluate a decision that had a 90% chance of success, but rare bad luck caused it to fail. How should a disciplined decision-maker review it?",
    "opts": [
      "Conclude the decision process was terrible solely because the outcome was bad.",
      "Separate decision quality from outcome luck: audit whether the 90% estimate and downside protection were sound.",
      "Never take any 90% bet again.",
      "Ignore the failure completely."
    ],
    "ans": 1,
    "exp": "Avoiding 'resulting' (judging process purely by outcome) lets you refine probability calibration and risk cushions without abandoning sound decision frameworks."
  },
  {
    "id": "dec-5",
    "kind": "cognitive",
    "cat": "decision",
    "diff": 5,
    "q": "When comparing three complex career paths with conflicting trade-offs (income, autonomy, learning curve, location), which method best prevents cognitive overload and bias?",
    "opts": [
      "Choose whichever option you heard praised most recently.",
      "Define 4–5 explicit weighted criteria first, score each option against evidence, then test sensitivity to your weights.",
      "Wait until one option disappears so the choice is simpler.",
      "Optimise exclusively for the single easiest-to-measure number."
    ],
    "ans": 1,
    "exp": "A weighted decision matrix with sensitivity testing externalises trade-offs, counters recency bias, and reveals which assumptions actually drive the choice."
  },
  {
    "id": "emo-1",
    "kind": "psychological",
    "cat": "emotional",
    "diff": 1,
    "q": "You receive a much lower mock-test score than expected right before an evening study block. You feel a sharp spike of frustration. What is the most constructive immediate response?",
    "opts": [
      "Close everything for the next three days to avoid thinking about it.",
      "Take a 5-minute physical reset, label the frustration without self-attack, and review 3 specific mistakes calmly.",
      "Force yourself to study for 6 straight hours tonight to punish yourself.",
      "Convince yourself the test was unfair and ignore the paper."
    ],
    "ans": 1,
    "exp": "Brief physiological reset + affect labelling lowers reactivity so you can extract diagnostic value from the score without spiralling into avoidance or burnout."
  },
  {
    "id": "emo-2",
    "kind": "psychological",
    "cat": "emotional",
    "diff": 2,
    "q": "During a group discussion, a peer interrupts you sharply and dismisses your idea in front of others. You feel heat rising in your chest. What demonstrates strong emotional regulation?",
    "opts": [
      "Interrupt them back louder to protect your status.",
      "Pause for two breaths, keep your tone steady, and ask: 'Let me finish the second half of the logic, then I'd like to hear your critique.'",
      "Go completely silent for the rest of the project and withdraw effort.",
      "Agree immediately even though you see a major flaw."
    ],
    "ans": 1,
    "exp": "Creating a brief gap between impulse and response preserves both composure and assertiveness—neither escalating defensively nor collapsing passively."
  },
  {
    "id": "emo-3",
    "kind": "psychological",
    "cat": "emotional",
    "diff": 3,
    "q": "Notice a recurring pattern: whenever a chapter feels confusing, you suddenly feel an urge to clean your desk or check messages. What is the most accurate reflective interpretation?",
    "opts": [
      "You are naturally lazy and lack willpower.",
      "The urge is an emotional-avoidance response to cognitive discomfort; shrinking the next step to 10 minutes lowers the friction.",
      "You should wait until you feel 100% motivated before opening the book.",
      "Cleaning your desk is always the best use of study time."
    ],
    "ans": 1,
    "exp": "Procrastination is frequently emotion regulation in disguise (escaping confusion or fear of inadequacy). Naming the discomfort and starting a small bounded block breaks the loop."
  },
  {
    "id": "emo-4",
    "kind": "psychological",
    "cat": "emotional",
    "diff": 4,
    "q": "Two weeks before a major deadline, a close friend vents constant panic about failing, and you notice your own anxiety climbing sharply. How do you regulate your state while staying supportive?",
    "opts": [
      "Join in predicting worst-case scenarios together for two hours.",
      "Listen briefly with empathy, set a kind time boundary, and return to your own structured preparation plan.",
      "Cut off the friend permanently without explanation.",
      "Suppress your feelings and pretend stress does not exist."
    ],
    "ans": 1,
    "exp": "Emotional contagion is real. Compassionate boundaries let you support others without absorbing unmanaged panic into your own execution system."
  },
  {
    "id": "emo-5",
    "kind": "psychological",
    "cat": "emotional",
    "diff": 5,
    "q": "After a major public setback, an internal voice insists 'This proves I'm not cut out for this.' Which cognitive reframe is most grounded and resilient?",
    "opts": [
      "Replace it with 'I am actually brilliant and everyone else is wrong.'",
      "Separate event from identity: 'This outcome exposes specific preparation gaps I can measure and train over the next 30 days.'",
      "Repeat positive slogans while avoiding any review of what went wrong.",
      "Accept the voice as permanent truth and lower all future goals."
    ],
    "ans": 1,
    "exp": "Grounded reappraisal rejects both toxic self-condemnation and hollow denial—turning a painful event into specific, trainable feedback."
  },
  {
    "id": "sel-1",
    "kind": "psychological",
    "cat": "selfaware",
    "diff": 1,
    "q": "You feel like you 'studied all day,' yet your practice accuracy barely moved. What is the most honest self-awareness check?",
    "opts": [
      "Assume the exam syllabus is impossible.",
      "Audit actual focused output vs. passive hours (rereading, phone checks, low-effort tasks).",
      "Tell yourself effort alone guarantees results.",
      "Stop tracking study time altogether."
    ],
    "ans": 1,
    "exp": "High self-awareness distinguishes perceived busyness from verifiable, high-friction learning output."
  },
  {
    "id": "sel-2",
    "kind": "psychological",
    "cat": "selfaware",
    "diff": 2,
    "q": "Two independent mentors give you the same uncomfortable feedback: you rush explanations when you feel challenged. Your first instinct is to list excuses. What reflects genuine self-awareness?",
    "opts": [
      "Dismiss both mentors as overly critical.",
      "Notice your defensive reflex, thank them, and record/review your next two explanations to verify the pattern objectively.",
      "Apologise excessively without changing anything.",
      "Avoid asking for feedback in the future."
    ],
    "ans": 1,
    "exp": "Catching your own defensiveness in real time and testing recurring external feedback against objective evidence is a hallmark of mature self-awareness."
  },
  {
    "id": "sel-3",
    "kind": "psychological",
    "cat": "selfaware",
    "diff": 3,
    "q": "You consistently overcommit to ambitious weekly plans and then feel discouraged by Friday. What root pattern should you examine?",
    "opts": [
      "Planning fallacy and ego-driven scheduling—designing plans for an imaginary 'ideal self' instead of your real energy baseline.",
      "Not making your weekly plans ambitious enough.",
      "Other people's schedules interfering with yours.",
      "Needing a more colourful planner."
    ],
    "ans": 0,
    "exp": "Calibrating plans to your actual historical completion rate replaces fantasy scheduling with trustworthy self-knowledge."
  },
  {
    "id": "sel-4",
    "kind": "psychological",
    "cat": "selfaware",
    "diff": 4,
    "q": "You notice you feel oddly irritated whenever a classmate succeeds in a subject you care about. What is the most mature internal reflection?",
    "opts": [
      "Look for flaws in their character to feel better.",
      "Recognise envy as a signal pointing to an unfulfilled standard you value, then channel it into studying their methods.",
      "Pretend you don't care about the subject anymore.",
      "Hide your own goals so nobody can compare."
    ],
    "ans": 1,
    "exp": "Honest introspection decodes uncomfortable emotions like envy into useful information about your own values and skill gaps, without bitterness."
  },
  {
    "id": "sel-5",
    "kind": "psychological",
    "cat": "selfaware",
    "diff": 5,
    "q": "How can you best guard against the Dunning-Kruger effect (overestimating competence in areas where you are still a novice)?",
    "opts": [
      "Never feel confident about anything.",
      "Test your understanding blindly without notes, predict your score before grading, and track the calibration gap over time.",
      "Only compare yourself to beginners.",
      "Rely on how smooth a topic feels while reading it."
    ],
    "ans": 1,
    "exp": "Prediction-vs-actual calibration directly exposes illusions of fluency and builds accurate metacognition."
  },
  {
    "id": "soc-1",
    "kind": "psychological",
    "cat": "social",
    "diff": 1,
    "q": "A teammate is visibly stressed and making small mistakes on a shared task. What approach is most likely to improve both trust and output?",
    "opts": [
      "Point out every mistake publicly so they pay closer attention.",
      "Check in privately, acknowledge the pressure, and offer to split or double-check the trickiest part together.",
      "Quietly redo all their work behind their back without telling them.",
      "Complain to other teammates about their performance."
    ],
    "ans": 1,
    "exp": "Private, supportive clarity protects dignity while solving the operational problem—building long-term reliability."
  },
  {
    "id": "soc-2",
    "kind": "psychological",
    "cat": "social",
    "diff": 2,
    "q": "You need to disagree with a senior team member's proposal in a meeting. How do you express dissent most effectively?",
    "opts": [
      "Say 'That won't work' immediately without context.",
      "Summarise their goal accurately first, then raise your specific concern with evidence and a concrete alternative.",
      "Stay quiet in the meeting and criticise the plan afterwards.",
      "Agree publicly and hope the issue resolves itself."
    ],
    "ans": 1,
    "exp": "Demonstrating you understood the other person's intent removes ego friction and makes your evidence-based alternative far easier to hear."
  },
  {
    "id": "soc-3",
    "kind": "psychological",
    "cat": "social",
    "diff": 3,
    "q": "During a conversation, you realise you have been waiting for your turn to speak rather than truly listening. What adjustment shows high social intelligence?",
    "opts": [
      "Keep nodding while mentally rehearsing your next point.",
      "Shift attention fully to their meaning, ask one clarifying question, and reflect back the core point before sharing yours.",
      "Change the subject to a topic you know better.",
      "End the conversation quickly."
    ],
    "ans": 1,
    "exp": "Active listening with accurate reflection reduces misunderstandings and signals genuine respect."
  },
  {
    "id": "soc-4",
    "kind": "psychological",
    "cat": "social",
    "diff": 4,
    "q": "Two capable friends in your study group are locked in a heated argument over which method is better, stalling everyone. What is the strongest mediating move?",
    "opts": [
      "Pick the side of the friend you like more.",
      "Name the shared goal both want, list the valid strength in each method, and propose a small timed test to compare them.",
      "Tell both of them they are wasting everyone's time.",
      "Leave the group immediately."
    ],
    "ans": 1,
    "exp": "Reframing a personal clash around a shared goal and an objective test de-escalates ego battles into collaborative problem-solving."
  },
  {
    "id": "soc-5",
    "kind": "psychological",
    "cat": "social",
    "diff": 5,
    "q": "Someone repeatedly uses guilt or subtle flattery to push you into doing their work for them. What is the healthiest, most socially intelligent response?",
    "opts": [
      "Comply every time to avoid awkwardness.",
      "Recognise the manipulation calmly, decline the extra work without hostility, and offer only a clear, bounded alternative (e.g., pointing them to a resource).",
      "Expose and humiliate them in front of everyone.",
      "Promise to do it and then intentionally miss the deadline."
    ],
    "ans": 1,
    "exp": "Firm, calm boundaries resist manipulation without creating unnecessary enemies or passive-aggressive fallout."
  },
  {
    "id": "ada-1",
    "kind": "psychological",
    "cat": "adapt",
    "diff": 1,
    "q": "An unexpected family obligation takes away 2 hours of your planned 4-hour evening study block. What is the most adaptable response?",
    "opts": [
      "Declare the entire day ruined and skip the remaining 2 hours too.",
      "Compress the plan immediately: protect the single highest-impact task for the remaining 2 hours and reschedule the rest.",
      "Try to rush all 4 hours of material superficially in 2 hours.",
      "Stay up 2 hours past bedtime even though you have an early morning."
    ],
    "ans": 1,
    "exp": "Adaptability rejects all-or-nothing thinking—dynamically re-scoping to preserve high-impact output within real constraints."
  },
  {
    "id": "ada-2",
    "kind": "psychological",
    "cat": "adapt",
    "diff": 2,
    "q": "Your exam board updates the question pattern to include more application-based case studies and fewer direct definitions. How do you adapt?",
    "opts": [
      "Continue memorising definitions because that worked last year.",
      "Audit sample application questions immediately and shift practice time toward multi-concept problem sets.",
      "Wait until the final month to see what others do.",
      "Complain about the change without altering your routine."
    ],
    "ans": 1,
    "exp": "Early alignment with changed rules compounds over months; clinging to outdated habits creates silent risk."
  },
  {
    "id": "ada-3",
    "kind": "psychological",
    "cat": "adapt",
    "diff": 3,
    "q": "A study technique that helped you excel in one subject (e.g., flashcards for Biology) is producing poor results in Physics numericals. What should you do?",
    "opts": [
      "Double the number of Physics flashcards.",
      "Diagnose the mismatch between tool and task, and switch to derivation + mixed timed numericals for Physics.",
      "Assume you are simply bad at Physics.",
      "Abandon flashcards in Biology too."
    ],
    "ans": 1,
    "exp": "Method flexibility means matching the cognitive tool to the structure of the domain rather than forcing one favourite hammer everywhere."
  },
  {
    "id": "ada-4",
    "kind": "psychological",
    "cat": "adapt",
    "diff": 4,
    "q": "Halfway through a 30-day self-improvement plan, your logged data shows your chosen habit is not moving your target metric at all. What is the most adaptive decision?",
    "opts": [
      "Blindly stick to the ineffective plan just to finish 30 days.",
      "Treat the plan as a hypothesis: analyse why it stalled, adjust the mechanism, and run a refined 14-day test.",
      "Quit tracking metrics so you don't see bad news.",
      "Abandon the underlying goal completely."
    ],
    "ans": 1,
    "exp": "True adaptability stays stubborn on the destination while staying flexible and evidence-driven on the method."
  },
  {
    "id": "ada-5",
    "kind": "psychological",
    "cat": "adapt",
    "diff": 5,
    "q": "You move into a new, higher-standard academic environment where everyone is stronger than you were used to, and your usual rank drops. How do you adapt constructively?",
    "opts": [
      "Protect your ego by withdrawing effort so you have an excuse.",
      "Reframe the tougher peer group as an accelerator: observe top performers' workflows, identify your 2 biggest gaps, and iterate systematically.",
      "Obsess over rank comparisons every day.",
      "Return to an easier environment immediately."
    ],
    "ans": 1,
    "exp": "Thriving in a higher-calibre environment requires shifting from status protection to rapid learning and deliberate upgrading."
  },
  {
    "id": "lrn-1",
    "kind": "psychological",
    "cat": "learning",
    "diff": 1,
    "q": "You have 60 minutes to revise a chapter you read last week. Which method produces the strongest long-term retention?",
    "opts": [
      "Highlighting the chapter again from start to finish.",
      "Closing the book, recalling key concepts/formulas on blank paper, checking gaps, and solving 10 mixed questions.",
      "Rewriting the entire chapter neatly word for word.",
      "Watching a 60-minute summary video passively at 2× speed."
    ],
    "ans": 1,
    "exp": "Active retrieval practice plus immediate error correction outperforms passive rereading and highlighting by a wide margin."
  },
  {
    "id": "lrn-2",
    "kind": "psychological",
    "cat": "learning",
    "diff": 2,
    "q": "You solved a tough problem after peeking at the solution halfway through and think 'Okay, that makes sense.' What is the critical next step to actually lock in the skill?",
    "opts": [
      "Move on immediately since you understood the solution.",
      "Mark the problem, close the solution, and re-solve a fresh variant completely unassisted 24–48 hours later.",
      "Read the solution three more times right now.",
      "Copy the solution into a notebook."
    ],
    "ans": 1,
    "exp": "Recognising a solution creates an illusion of competence. Delayed, unassisted reconstruction proves genuine mastery."
  },
  {
    "id": "lrn-3",
    "kind": "psychological",
    "cat": "learning",
    "diff": 3,
    "q": "When preparing for a cumulative exam, why is interleaved practice (mixing problem types from 3 chapters) often more effective than blocked practice (30 identical problems from 1 chapter)?",
    "opts": [
      "It feels easier and faster in the moment.",
      "It forces your brain to practise identifying WHICH principle applies before solving, mirroring real exams.",
      "It eliminates the need to learn fundamentals first.",
      "It requires less mental effort."
    ],
    "ans": 1,
    "exp": "Blocked practice hides the hardest real-exam skill: strategy selection. Interleaving feels harder during study precisely because it builds stronger discrimination."
  },
  {
    "id": "lrn-4",
    "kind": "psychological",
    "cat": "learning",
    "diff": 4,
    "q": "You keep making 'silly mistakes' on timed tests. How should an efficient learner eliminate them?",
    "opts": [
      "Tell yourself 'be more careful next time' before each test.",
      "Classify every error in a mistake log (concept gap, misread constraint, unit slip, rushed algebra) and add a targeted 5-second verification habit for your top error type.",
      "Solve twice as many untimed questions without reviewing errors.",
      "Ignore silly mistakes because you 'knew the concept.'"
    ],
    "ans": 1,
    "exp": "'Silly mistakes' are almost always repeatable system bugs. Categorising error modes turns vague frustration into concrete checklists."
  },
  {
    "id": "lrn-5",
    "kind": "psychological",
    "cat": "learning",
    "diff": 5,
    "q": "To verify whether you truly understand a complex concept (like chemical equilibrium or recursion) rather than memorised phrasing, what is the strongest self-test?",
    "opts": [
      "Recite the textbook definition verbatim.",
      "Explain it in plain language to an imaginary beginner, derive a boundary edge case, and predict what breaks if one assumption changes.",
      "Check if you recognise the keywords on a multiple-choice list.",
      "Feel confident while skimming your notes."
    ],
    "ans": 1,
    "exp": "The Feynman test + boundary-case perturbation immediately exposes shallow verbal memorisation vs. deep structural understanding."
  },
  {
    "id": "con-1",
    "kind": "psychological",
    "cat": "consistency",
    "diff": 1,
    "q": "You miss one day of a 14-day study streak due to illness or exhaustion. What mindset preserves long-term consistency?",
    "opts": [
      "Feel guilty and give up for the rest of the week since the streak broke.",
      "Apply the 'never miss twice' rule: recover properly, then return calmly the next day with a manageable starter block.",
      "Force a 12-hour marathon the next day to punish yourself.",
      "Decide streaks are impossible for you."
    ],
    "ans": 1,
    "exp": "Long-term consistency is built by rapid, shame-free recovery after an interruption—not fragile perfectionism."
  },
  {
    "id": "con-2",
    "kind": "psychological",
    "cat": "consistency",
    "diff": 2,
    "q": "Every evening you intend to study at 7:00 PM, but you end up scrolling on your phone until 8:30 PM. What is the highest-leverage fix?",
    "opts": [
      "Rely purely on stronger willpower tomorrow at 7:00 PM.",
      "Redesign the environment: put the phone in another room before 6:55 PM, leave the exact first problem open on your desk, and commit to just the first 10 minutes.",
      "Move your start time to midnight.",
      "Watch motivational videos on your phone at 7:00 PM."
    ],
    "ans": 1,
    "exp": "Environment design and lowering activation energy reliably beat raw willpower when energy is low."
  },
  {
    "id": "con-3",
    "kind": "psychological",
    "cat": "consistency",
    "diff": 3,
    "q": "You start projects with huge enthusiasm in week 1, then lose interest in week 3 once novelty fades. What structural habit fixes follow-through?",
    "opts": [
      "Keep starting new projects whenever excitement drops.",
      "Define a small non-negotiable daily minimum ('floor') for low-motivation days and track weekly completion rate rather than mood.",
      "Wait for inspiration to return before working again.",
      "Tell everyone your big goal on social media for applause."
    ],
    "ans": 1,
    "exp": "A defined daily floor keeps momentum alive through the boring middle phase where real results are compounded."
  },
  {
    "id": "con-4",
    "kind": "psychological",
    "cat": "consistency",
    "diff": 4,
    "q": "You have 5 different self-improvement goals running at once and are failing at 4 of them. What is the most disciplined correction?",
    "opts": [
      "Add a 6th goal to stay busy.",
      "Cut back to 1–2 keystone behaviours for the next 30 days until they run on autopilot, then layer the next.",
      "Keep all 5 goals and accept 20% completion.",
      "Drop all goals for a month."
    ],
    "ans": 1,
    "exp": "Focus creates follow-through. Narrowing active commitments turns scattered intentions into reliable execution."
  },
  {
    "id": "con-5",
    "kind": "psychological",
    "cat": "consistency",
    "diff": 5,
    "q": "After 6 weeks of steady work, your progress appears to plateau even though you are doing the right habits. What distinguishes elite follow-through?",
    "opts": [
      "Quit immediately because results aren't linear.",
      "Run a calm weekly diagnostic to check whether you need a small difficulty upgrade (progressive overload) while staying consistent.",
      "Keep repeating the exact same easy drills forever.",
      "Abandon the routine for a trendy shortcut."
    ],
    "ans": 1,
    "exp": "Plateaus are normal in skill acquisition. Combining steady consistency with deliberate calibration breaks through stagnation."
  },
  {
    "id": "pre-1",
    "kind": "psychological",
    "cat": "pressure",
    "diff": 1,
    "q": "In the first 10 minutes of a major exam, you hit three consecutive questions you cannot solve immediately, and your heart starts racing. What is the best protocol?",
    "opts": [
      "Stare at Question 1 for 15 minutes until you force an answer.",
      "Take one slow exhale, mark and skip them cleanly, and build rhythm on high-confidence questions before returning.",
      "Guess randomly on all three in panic.",
      "Assume the entire paper is lost."
    ],
    "ans": 1,
    "exp": "Protecting time and psychological rhythm prevents early friction from cascading into the rest of the exam."
  },
  {
    "id": "pre-2",
    "kind": "psychological",
    "cat": "pressure",
    "diff": 2,
    "q": "An official exam date has not been announced yet, and rumours online keep changing every week. How do you handle this uncertainty?",
    "opts": [
      "Check rumour channels every hour so you don't miss anything.",
      "Anchor your preparation to a conservative editable target date, focus on controllable daily output, and check official notices once a week.",
      "Pause serious preparation until the exact date is confirmed.",
      "Panic every time a new rumour circulates."
    ],
    "ans": 1,
    "exp": "Separating controllable inputs from uncontrollable external timelines eliminates wasted cognitive load."
  },
  {
    "id": "pre-3",
    "kind": "psychological",
    "cat": "pressure",
    "diff": 3,
    "q": "You must make an important decision with only 70% of the information you wish you had, and waiting longer will close the opportunity. What is the strongest approach?",
    "opts": [
      "Freeze until 100% certainty arrives.",
      "Identify the worst-case downside, put a small safeguard in place, decide using the best available evidence, and set a review checkpoint.",
      "Flip a coin without looking at the evidence.",
      "Ask 10 people to decide for you so you avoid responsibility."
    ],
    "ans": 1,
    "exp": "Operating well under uncertainty means bounding downside risk and moving decisively with checkpoints rather than demanding impossible certainty."
  },
  {
    "id": "pre-4",
    "kind": "psychological",
    "cat": "pressure",
    "diff": 4,
    "q": "Two high-stakes deadlines land in the same week and you feel overwhelmed. What immediately restores clarity under pressure?",
    "opts": [
      "Multitask between both every 10 minutes.",
      "Externalise every sub-task onto paper, cut non-essential perfectionism, sequence by deadline and impact, and execute one block at a time.",
      "Ruminate about how unfair the schedule is.",
      "Pull an all-nighter on day 1."
    ],
    "ans": 1,
    "exp": "Externalising tasks out of working memory into a sequenced plan immediately lowers overwhelm and preserves cognitive quality."
  },
  {
    "id": "pre-5",
    "kind": "psychological",
    "cat": "pressure",
    "diff": 5,
    "q": "How do top performers prepare so they stay calm during high-pressure evaluations?",
    "opts": [
      "Avoid timed practice so they never feel nervous before exam day.",
      "Inoculate themselves through realistic timed simulations with post-test debriefs, so pressure cues feel familiar rather than threatening.",
      "Rely on last-minute adrenaline alone.",
      "Try to eliminate every trace of nervousness completely."
    ],
    "ans": 1,
    "exp": "Stress inoculation under realistic conditions trains your nervous system to execute cleanly alongside normal physiological arousal."
  }
];
  global.OAAAssessData = { CATEGORIES, DIFFICULTIES, QUESTIONS };
})(window);
