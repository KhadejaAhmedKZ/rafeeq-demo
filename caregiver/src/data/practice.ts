// "Practice in real life": three story scenarios told as short illustrated stories.
// The caregiver plays Salem's parent. Unsafe choices show what would happen, then let them try that moment again.
// Clinical content comes from CDC-003 (first aid), CDC-005 (schools), YE-004 (monitors) and CDC-004 (SUDEP).
import { createStore } from './store';

export type Mood = 'happy' | 'panicked' | 'scared' | 'calm' | 'firm' | 'worried' | 'relieved' | 'confused' | 'kind' | 'tearful' | 'embarrassed';
export type Line = { who: string; mood?: Mood; text: string };
export type Effect = 'shake' | 'pulse' | 'night';

export type SceneBeat = { kind: 'scene'; img: string; narration?: string; lines?: Line[]; effect?: Effect; time?: string };
export type ChoiceBeat = {
  kind: 'choice';
  img: string;
  prompt: string;
  effect?: Effect;
  time?: string;
  critical?: boolean;
  lines?: Line[]; // shown before the choice
  choices: { text: string; correct: boolean; outcome: string; lines?: Line[]; src: string[] }[];
};
export type Beat = SceneBeat | ChoiceBeat;

export type Practice = {
  id: 'school' | 'public' | 'night';
  num: string;
  place: string;
  title: string;
  tagline: string;
  minutes: number;
  cover: string;
  beats: Beat[];
  takeaways: string[];
};

export const MOOD_EMOJI: Record<Mood, string> = {
  happy: 'smiling', panicked: 'panicking', scared: 'scared', calm: 'calm', firm: 'firm', worried: 'worried',
  relieved: 'relieved', confused: 'confused', kind: 'kindly', tearful: 'tearful', embarrassed: 'embarrassed',
};

// Illustrations live in assets/practice (made with: py video/make_video.py practice2d)
export const PRACTICE_IMAGES: Record<string, number> = {
  school_1: require('../../assets/practice/school_1.png'),
  school_2: require('../../assets/practice/school_2.png'),
  school_3: require('../../assets/practice/school_3.png'),
  school_4: require('../../assets/practice/school_4.png'),
  school_5: require('../../assets/practice/school_5.png'),
  public_1: require('../../assets/practice/public_1.png'),
  public_2: require('../../assets/practice/public_2.png'),
  public_3: require('../../assets/practice/public_3.png'),
  public_4: require('../../assets/practice/public_4.png'),
  public_5: require('../../assets/practice/public_5.png'),
  night_1: require('../../assets/practice/night_1.png'),
  night_2: require('../../assets/practice/night_2.png'),
  night_3: require('../../assets/practice/night_3.png'),
  night_4: require('../../assets/practice/night_4.png'),
  night_5: require('../../assets/practice/night_5.png'),
};

export const practices: Practice[] = [
  {
    id: 'school',
    num: '01',
    place: 'At school',
    title: 'The school gate',
    tagline: 'Salem has a seizure in front of his classmates.',
    minutes: 4,
    cover: 'school_1',
    beats: [
      { kind: 'scene', img: 'school_1', time: '3:05 PM', narration: 'Home time. You wait at the school gate. Salem spots you and runs over, waving a drawing.', lines: [{ who: 'Salem', mood: 'happy', text: "Mama! Look, I drew our family, and you're the tallest!" }] },
      { kind: 'scene', img: 'school_2', effect: 'shake', narration: 'Mid-step, his eyes go blank. He drops to the ground. His arms and legs begin to jerk.', lines: [{ who: 'Ms. Noura', mood: 'panicked', text: "Salem! Oh God, somebody do something!" }, { who: 'Classmate', mood: 'scared', text: 'Is he dying?' }] },
      {
        kind: 'choice', img: 'school_2', effect: 'pulse', critical: true,
        prompt: 'Children are screaming. Your heart is pounding. What do you do first?',
        choices: [
          { text: 'Take a breath, note the time, and kneel beside him', correct: true, outcome: 'You breathe out. 3:06 PM. You kneel beside him. Staying calm and timing the seizure tells you if you will need help.', src: ['CDC-003::003'] },
          { text: 'Scoop him up and run inside', correct: false, outcome: 'As you lift him, his jerking arm strikes the gate post. Moving a child mid-seizure risks injury. Keep him where he is and make the space safe.', src: ['CDC-003::004'] },
          { text: 'Hold his shoulders and shake him awake', correct: false, outcome: 'His body fights against your grip. Holding a child down or trying to stop the movements can injure them, and you.', src: ['CDC-003::006'] },
        ],
      },
      {
        kind: 'choice', img: 'school_3', critical: true,
        lines: [{ who: 'Ms. Noura', mood: 'panicked', text: "Put this between his teeth so he doesn't bite his tongue!" }],
        prompt: 'Ms. Noura is already reaching for his mouth.',
        choices: [
          { text: 'Let her. She is trying to help', correct: false, outcome: 'The ruler cracks against his teeth. Never put anything in a child\'s mouth during a seizure. It can hurt the teeth or jaw.', src: ['CDC-003::006'] },
          { text: '"Nothing in his mouth. Please help me move the bags."', correct: true, outcome: 'Ms. Noura freezes, then nods and pulls the bags away.', lines: [{ who: 'Ms. Noura', mood: 'scared', text: 'Okay… okay. Tell me what to do.' }], src: ['CDC-003::006'] },
        ],
      },
      {
        kind: 'choice', img: 'school_4', critical: true,
        prompt: 'Salem is still jerking. His head is close to a metal bench.',
        choices: [
          { text: 'Move the bench, put his backpack under his head, and turn him gently onto his side', correct: true, outcome: 'Space cleared, head cushioned, mouth pointing to the ground. His airway is clear.', src: ['CDC-003::004'] },
          { text: 'Hold his arms down so he does not hit the bench', correct: false, outcome: 'Pinning his arms can hurt him. Move the danger away from him instead.', src: ['CDC-003::006'] },
        ],
      },
      { kind: 'scene', img: 'school_4', time: '3:08 PM', narration: 'Your phone timer reads 2 minutes. You keep your voice low.', lines: [{ who: 'You', mood: 'calm', text: "I'm right here, habibi. I'm not going anywhere." }, { who: 'Ms. Noura', mood: 'worried', text: 'Children, step back please. Give him space.' }] },
      {
        kind: 'choice', img: 'school_4', time: '3:09 PM',
        prompt: 'At 3 minutes, the jerking slows, then stops. Salem is breathing but not awake. A parent hands you a bottle of water.',
        choices: [
          { text: 'Give him a sip to help him recover', correct: false, outcome: 'He is not fully alert, so he could choke. No food or water until he is fully awake.', src: ['CDC-003::006'] },
          { text: 'Thank them, and wait beside him until he is fully alert', correct: true, outcome: 'You stay on the ground with him, one hand on his back.', src: ['CDC-003::003', 'CDC-003::006'] },
        ],
      },
      { kind: 'scene', img: 'school_5', time: '3:15 PM', lines: [{ who: 'Salem', mood: 'confused', text: 'Mama…? Why is everyone looking at me?' }, { who: 'You', mood: 'kind', text: 'You had a seizure. It is over now. You are safe.' }, { who: 'Ms. Noura', mood: 'relieved', text: "You were so calm. I didn't know what to do. Can you show me Salem's plan?" }], narration: 'Schools are safer when staff learn about epilepsy. Share Salem\'s seizure action plan with his teachers.' },
    ],
    takeaways: ['Stay calm and time it', 'Nothing in the mouth, even if someone insists', 'Make the space safe and turn him onto his side', 'No food or water until fully alert', "Share your child's seizure plan with the school"],
  },
  {
    id: 'public',
    num: '02',
    place: 'In public',
    title: 'A busy shopping mall',
    tagline: 'Strangers crowd around and everyone has advice.',
    minutes: 4,
    cover: 'public_1',
    beats: [
      { kind: 'scene', img: 'public_1', time: 'Saturday, 11:20 AM', narration: 'The mall is busy. Salem is pulling you towards the toy shop.', lines: [{ who: 'Salem', mood: 'happy', text: 'Just five minutes, Mama! Pleeease?' }] },
      { kind: 'scene', img: 'public_2', effect: 'shake', narration: 'He stiffens and falls onto the marble floor. Shoppers stop. Phones come out.', lines: [{ who: 'Woman', mood: 'scared', text: "Is he okay?! Someone call someone!" }] },
      {
        kind: 'choice', img: 'public_2', effect: 'pulse', critical: true,
        prompt: 'People are pressing in around you. What do you do?',
        choices: [
          { text: 'Clear the space, fold your scarf under his head, and start the timer', correct: true, outcome: 'You slide shopping bags away and cushion his head. The timer starts.', src: ['CDC-003::003', 'CDC-003::004'] },
          { text: 'Pin him down so he does not slide on the floor', correct: false, outcome: 'Holding him down can injure him. Clear the space around him instead.', src: ['CDC-003::006'] },
        ],
      },
      {
        kind: 'choice', img: 'public_3', critical: true,
        prompt: 'A man kneels down: "I know first aid. I\'ll give him rescue breaths!"',
        choices: [
          { text: 'Let him. He sounds confident', correct: false, outcome: 'Rescue breaths are not given during a seizure. People usually start breathing again on their own afterwards.', src: ['CDC-003::006'] },
          { text: '"Thank you, but no breaths. Can you keep people back for me?"', correct: true, outcome: 'He nods and spreads his arms to give you space.', lines: [{ who: 'Man', mood: 'kind', text: 'Of course. Everyone, give them room please.' }], src: ['CDC-003::006'] },
        ],
      },
      {
        kind: 'choice', img: 'public_4', critical: true,
        prompt: 'Salem is still jerking on his back. How should he lie?',
        choices: [
          { text: 'Turn him gently onto one side, mouth towards the floor', correct: true, outcome: 'On his side, his airway stays clear.', src: ['CDC-003::004'] },
          { text: 'Keep him flat on his back and hold his head still', correct: false, outcome: 'Turn him onto his side to keep the airway clear, and never hold him still.', src: ['CDC-003::004', 'CDC-003::006'] },
        ],
      },
      {
        kind: 'choice', img: 'public_4', time: '2 min 10 s',
        prompt: 'The seizure stops at 2 minutes. A woman holds out a juice box: "For his sugar!"',
        choices: [
          { text: '"Not yet, thank you. When he is fully awake."', correct: true, outcome: 'You wait. Slowly, his eyes focus on you.', src: ['CDC-003::006'] },
          { text: 'Give him the juice right away', correct: false, outcome: 'He is still drowsy and could choke. Wait until he is fully alert.', src: ['CDC-003::006'] },
        ],
      },
      { kind: 'scene', img: 'public_5', lines: [{ who: 'Salem', mood: 'embarrassed', text: 'Everyone saw me… Can we go home?' }, { who: 'You', mood: 'kind', text: 'They saw a brave boy. Let us sit for a bit first.' }, { who: 'Guard', mood: 'kind', text: 'Take your time. I will stay nearby.' }], narration: 'Once he was alert, you helped him sit somewhere safe, comforted him, and explained what happened.' },
    ],
    takeaways: ['Clear the space and cushion the head', 'Politely refuse rescue breaths during a seizure', 'Turn onto the side', 'No food or drink until fully alert', 'Comfort and explain once alert'],
  },
  {
    id: 'night',
    num: '03',
    place: 'At night',
    title: 'The 2 a.m. alert',
    tagline: 'Half-asleep, in the dark, alone.',
    minutes: 4,
    cover: 'night_1',
    beats: [
      {
        kind: 'choice', img: 'night_1', effect: 'night', time: '2:14 AM', critical: true,
        prompt: "Your phone lights up the dark room: Salem's seizure monitor is alerting.",
        choices: [
          { text: 'Go to his room straight away', correct: true, outcome: 'You are out of bed before you are fully awake.', src: ['YE-004::003'] },
          { text: 'Wait to see if it alerts again', correct: false, outcome: 'An alert means he may need help now. Monitors do not catch every seizure, so treat every alert seriously.', src: ['YE-004::003'] },
        ],
      },
      { kind: 'scene', img: 'night_2', effect: 'shake', narration: 'Salem is jerking in bed, right at the edge. The bedside lamp rattles. Your hands are shaking.', lines: [{ who: 'You', mood: 'scared', text: 'Salem… okay. Okay. I\'m here.' }] },
      {
        kind: 'choice', img: 'night_2', effect: 'pulse', critical: true,
        prompt: 'What do you do?',
        choices: [
          { text: 'Note the time, move the lamp away, and turn him onto his side, away from the edge', correct: true, outcome: '2:15 AM. Lamp on the floor, Salem on his side.', src: ['CDC-003::003', 'CDC-003::004'] },
          { text: 'Lie across him so he cannot fall', correct: false, outcome: 'Holding him down can injure him. Clear the space and turn him onto his side instead.', src: ['CDC-003::006'] },
        ],
      },
      { kind: 'scene', img: 'night_3', effect: 'night', time: '2:17 AM', narration: 'The jerking stops. His breathing is loud, then slows. You stroke his hair and watch his chest rise and fall.' },
      {
        kind: 'choice', img: 'night_3', effect: 'night', time: '2:19 AM', critical: true,
        prompt: 'He has not woken up yet, and his arm starts jerking again.',
        choices: [
          { text: 'Call 998 now', correct: true, outcome: 'Another seizure soon after the first, before he recovers, is an emergency.', src: ['CDC-003::005'] },
          { text: 'Let him sleep it off and call the doctor in the morning', correct: false, outcome: 'Another seizure soon after the first one, or trouble waking up, needs emergency help now.', src: ['CDC-003::005'] },
        ],
      },
      { kind: 'scene', img: 'night_4', effect: 'night', lines: [{ who: 'You', mood: 'tearful', text: 'My son is eight. He has epilepsy. He had a seizure, and another one started before he woke up.' }, { who: '998 operator', mood: 'calm', text: 'Stay with him and keep him on his side. Help is on the way.' }], narration: 'If your child has rescue medicine, follow the seizure action plan from their doctor.' },
      {
        kind: 'choice', img: 'night_5', time: 'Next morning',
        prompt: 'Salem is safe and resting. This is his third night-time seizure this month. What next?',
        choices: [
          { text: "Log both seizures, and tell his doctor he is still having seizures, including at night", correct: true, outcome: 'Seizures during sleep are a possible SUDEP risk factor. His doctor needs to know, and can talk with you about his risk.', src: ['CDC-004::005', 'CDC-004::006'] },
          { text: 'Nothing. He seems fine now', correct: false, outcome: 'Tell the doctor about ongoing seizures, especially during sleep.', src: ['CDC-004::006'] },
        ],
      },
    ],
    takeaways: ['Treat every monitor alert seriously', 'Time it, clear the space, turn onto the side', 'Another seizure before recovery means call 998', "Follow your child's seizure action plan", 'Tell the doctor about night-time seizures'],
  },
];

export const practiceById = (id: string) => practices.find((p) => p.id === id);

export type PracticeResult = { passed: boolean; mistakes: number; at: string };
export const practiceStore = createStore<Record<string, PracticeResult>>({}, 'practice');
