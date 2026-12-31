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
  'calf-raise': body('Calf Raise', 'Rise onto your toes, pause, lower slowly. Hold a wall for balance.', 'पंजों पर उठें, रुकें, धीरे नीचे आएं। दीवार का सहारा ले सकते हैं।'),
  // Gym: push
  'bench-press': lift('Bench Press', 'Set the safety bars, or ask someone to stand behind you. Lower the bar to mid-chest, feet on the floor, push up.', 'सेफ्टी बार लगाएं या किसी को पीछे खड़ा रखें। बार छाती के बीच तक लाएं, पैर ज़मीन पर रखें, फिर ऊपर धक्का दें।', 'dumbbell-press'),
  'dumbbell-press': lift('Dumbbell Bench Press', 'Lower the dumbbells beside your chest, push up together.', 'डम्बल छाती के बगल तक लाएं, फिर साथ में ऊपर धक्का दें।', 'chest-press-machine'),
  'chest-press-machine': lift('Chest Press Machine', 'Back on the pad. Push forward, return slowly.', 'पीठ पैड पर रखें। आगे धक्का दें, धीरे वापस लाएं।', 'incline-push-up'),
  'incline-press': lift('Incline Dumbbell Press', 'Bench slightly raised. Push the dumbbells up over your upper chest.', 'बेंच थोड़ी उठी हुई रखें। डम्बल को ऊपरी छाती के ऊपर धकेलें।', 'chest-press-machine'),
  'shoulder-press': lift('Shoulder Press', 'Push the weight overhead without bending your lower back.', 'कमर मोड़े बिना वज़न सिर के ऊपर उठाएं।', 'shoulder-press-machine'),
  'shoulder-press-machine': lift('Shoulder Press Machine', 'Back on the pad. Push the handles up, lower slowly.', 'पीठ पैड पर रखें। हैंडल ऊपर धकेलें, धीरे नीचे लाएं।', 'lateral-raise'),
  'lateral-raise': lift('Lateral Raise', 'Light weight. Raise your arms sideways to shoulder height.', 'हल्का वज़न। हाथ बगल से कंधे की ऊंचाई तक उठाएं।'),
  'chest-fly': lift('Chest Fly', 'Slight bend in your elbows. Open wide, then bring your hands together.', 'कोहनी हल्की मुड़ी। हाथ खोलें, फिर सामने मिलाएं।', 'chest-press-machine'),
  'triceps-pushdown': lift('Triceps Pushdown', 'Elbows at your sides. Push the cable down until your arms are straight.', 'कोहनी शरीर से लगी। केबल नीचे दबाएं जब तक हाथ सीधे न हों।'),
  // Gym: pull
  'pull-up': body('Pull-up', 'Hang from the bar and pull your chin above it.', 'बार से लटकें और ठुड्डी बार के ऊपर तक खींचें।', 'lat-pulldown'),
  'lat-pulldown': lift('Lat Pulldown', 'Pull the bar to your upper chest, return slowly.', 'बार ऊपरी छाती तक खींचें, धीरे वापस छोड़ें।', 'seated-row'),
  'barbell-row': lift('Barbell Row', 'Lean forward, back flat. Pull the bar to your stomach.', 'आगे झुकें, पीठ सीधी। बार पेट तक खींचें।', 'seated-row'),
  'seated-row': lift('Seated Cable Row', 'Sit tall. Pull the handle to your stomach, squeeze your shoulders back.', 'सीधे बैठें। हैंडल पेट तक खींचें और दोनों कंधे पीछे की ओर मिलाएं।'),
  'face-pull': lift('Face Pull', 'Pull the rope towards your face, elbows high.', 'रस्सी चेहरे की ओर खींचें, कोहनी ऊपर रखें।'),
  'biceps-curl': lift('Biceps Curl', 'Elbows still. Curl the weight up, lower slowly.', 'कोहनी एक जगह रखें। हाथ मोड़कर वज़न ऊपर लाएं, धीरे नीचे करें।'),
  'hammer-curl': lift('Hammer Curl', 'Palms facing each other. Curl up without swinging.', 'हथेलियां आमने-सामने। झूले बिना वज़न ऊपर लाएं।')
};
