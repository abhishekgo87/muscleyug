import { Exercise } from './types';

const make =
  (unit: Exercise['unit'], weighted: boolean) =>
  (name: string, en: string, hi: string, easier?: string): Exercise => ({
    name,
    how: { en, hi },
    unit,
    weighted,
    ...(easier && { easier })
  });

const lift = make('reps', true);
const body = make('reps', false);
const timed = make('seconds', false);

export const EXERCISES: Record<string, Exercise> = {
  // Gym: legs
  'back-squat': lift('Barbell Squat', 'Set the safety bars. Bar on your upper back, not your neck. Sit down and back, then stand up tall.', 'सेफ्टी बार लगाएं। बार ऊपरी पीठ पर रखें, गर्दन पर नहीं। कूल्हे पीछे करते हुए नीचे बैठें, फिर सीधे खड़े हों।', 'goblet-squat'),
  'goblet-squat': lift('Goblet Squat', 'Hold one dumbbell at your chest. Squat with your back straight, then stand up.', 'एक डम्बल छाती के पास पकड़ें। पीठ सीधी रखकर नीचे बैठें, फिर खड़े हों।', 'bodyweight-squat'),
  'leg-press': lift('Leg Press', 'Feet shoulder-width on the plate. Lower slowly, push without locking your knees.', 'पैर कंधे जितनी दूरी पर रखें। धीरे नीचे लाएं, घुटने लॉक किए बिना धक्का दें।', 'bodyweight-squat'),
  deadlift: lift('Deadlift', 'Bar close to your legs, back flat. Push the floor away and stand up.', 'बार पैरों के पास, पीठ सीधी। पैरों से ज़मीन को दबाते हुए खड़े हों।', 'romanian-deadlift'),
  'romanian-deadlift': lift('Romanian Deadlift', 'Soft knees, back flat. Push your hips back, lower the weight along your legs, stand up.', 'घुटने हल्के मुड़े, पीठ सीधी। कूल्हे पीछे करें, वज़न पैरों के पास नीचे लाएं, फिर खड़े हों।', 'glute-bridge'),
  'leg-curl': lift('Leg Curl', 'Pull the pad with your heels, then return slowly.', 'एड़ी से पैड खींचें, फिर धीरे वापस लाएं।', 'glute-bridge'),
  'leg-extension': lift('Leg Extension', 'Straighten your knees, pause one second, lower slowly.', 'घुटने सीधे करें, एक सेकंड रुकें, धीरे नीचे लाएं।', 'wall-sit'),
  'calf-raise': body('Calf Raise', 'Rise onto your toes, pause, lower slowly. Hold a wall for balance.', 'पंजों पर उठें, रुकें, धीरे नीचे आएं। दीवार का सहारा ले सकते हैं।')
};
