import { createStore, uid } from './store';

export type Sender = 'me' | 'doctor' | 'nurse';
export type Message = {
  id: string;
  from: Sender;
  text: string;
  at: string; // ISO
  topic?: string;
  diaryId?: string; // shared seizure diary entry
  via?: 'ask'; // forwarded automatically from Ask Rafeeq
  status?: 'sent' | 'read';
};

export const careTeam = {
  doctor: { name: 'Dr. Aisha Hassan', role: 'Pediatric Neurologist', short: 'Dr. Aisha' },
  nurse: { name: 'Nurse Mariam', role: 'Epilepsy nurse', short: 'Nurse Mariam' },
  clinic: { name: 'Neurology Clinic', phone: '+97120000000', hours: 'Sun–Thu, 8 AM – 4 PM' },
  replyTime: 'within 1 working day',
};

export const TOPICS = [
  { key: 'seizure', label: 'Seizure update', icon: 'activity' },
  { key: 'medication', label: 'Medication', icon: 'package' },
  { key: 'side-effects', label: 'Side effects', icon: 'alert-circle' },
  { key: 'other', label: 'Other', icon: 'message-circle' },
];

const at = (day: number, h: number, m: number) => new Date(2026, 10, day, h, m).toISOString();

const seed: Message[] = [
  { id: 'm1', from: 'me', topic: 'side-effects', text: 'Hi Dr. Aisha, Lina has been more irritable in the evenings since the dose went up. Is that expected?', at: at(18, 19, 5), status: 'read' },
  { id: 'm2', from: 'doctor', text: 'Hi Sara, irritability can happen with levetiracetam, especially in the first weeks. Please note it in the daily journal and we will review it at the next visit. Call the clinic if it gets worse.', at: at(19, 10, 12) },
  { id: 'm3', from: 'me', topic: 'medication', text: 'Thank you. We are running low on medicine. Could you send a new prescription to the pharmacy?', at: at(27, 21, 40), status: 'read' },
  { id: 'm4', from: 'doctor', text: 'Hi Sara, I’ve sent a new prescription to the pharmacy. You can collect it from tomorrow. Keep logging her sleep in the journal.', at: new Date(Date.now() - 40 * 60000).toISOString() },
];

export const messagesStore = createStore<Message[]>(seed, 'messages');

export const messages = {
  send(m: Omit<Message, 'id' | 'at' | 'from' | 'status'>) {
    const msg: Message = { ...m, id: uid('m'), at: new Date().toISOString(), from: 'me', status: 'sent' };
    messagesStore.set((l) => [...l, msg]);
    // Prototype: the care team acknowledges automatically.
    setTimeout(() => {
      messagesStore.set((l) => [
        ...l.map((x) => (x.id === msg.id ? { ...x, status: 'read' as const } : x)),
        {
          id: uid('m'), from: 'nurse', at: new Date().toISOString(),
          text: `Thanks, Sara. ${careTeam.doctor.short} has your message and will reply ${careTeam.replyTime}. If a seizure lasts 5 minutes or more, give rescue medicine and call 998.`,
        },
      ]);
    }, 2500);
  },
};

/** Questions still waiting for a doctor reply: messages from me after the doctor's last message. */
export function pendingCount(list: Message[]) {
  let lastDoc = -1;
  list.forEach((m, i) => { if (m.from === 'doctor') lastDoc = i; });
  return list.slice(lastDoc + 1).filter((m) => m.from === 'me').length;
}

/** When the caregiver last opened the care-team chat; replies after this are unread. */
export const messagesSeenStore = createStore<string>(new Date(2026, 10, 28, 0, 0).toISOString(), 'messagesSeen');
export const markMessagesSeen = () => messagesSeenStore.set(new Date().toISOString());
export const unreadMessages = (list: Message[], seen: string) => list.filter((m) => m.from !== 'me' && m.at > seen).length;
