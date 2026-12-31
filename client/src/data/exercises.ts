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
const carry = make('steps', true);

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
  'hammer-curl': lift('Hammer Curl', 'Palms facing each other. Curl up without swinging.', 'हथेलियां आमने-सामने। झूले बिना वज़न ऊपर लाएं।'),
  // Home
  'bodyweight-squat': body('Squat', 'Feet shoulder-width. Sit back as if on a chair, then stand.', 'पैर कंधे जितनी दूरी पर। जैसे कुर्सी पर बैठ रहे हों, फिर खड़े हों।', 'chair-squat'),
  'chair-squat': body('Chair Squat', 'Sit on a chair softly and stand up without using your hands.', 'कुर्सी पर धीरे बैठें और हाथ लगाए बिना खड़े हों।'),
  'push-up': body('Push-up', 'Body in one straight line. Chest close to the floor, push up.', 'शरीर एक सीधी लाइन में। छाती ज़मीन के पास लाएं, फिर ऊपर उठें।', 'knee-push-up'),
  'knee-push-up': body('Knee Push-up', 'A push-up with your knees on the floor.', 'घुटने ज़मीन पर रखकर पुश-अप करें।', 'incline-push-up'),
  'incline-push-up': body('Wall or Table Push-up', 'Hands on a wall or a steady table. Lean in and push away.', 'हाथ दीवार या मज़बूत मेज़ पर। पास जाएं, फिर धक्का दें।'),
  'pike-push-up': body('Pike Push-up', 'Hips high like a triangle. Lower your head towards the floor, push up.', 'कूल्हे ऊपर, त्रिकोण जैसा शरीर। सिर ज़मीन की ओर लाएं, ऊपर धक्का दें।', 'knee-push-up'),
  'close-push-up': body('Close-hand Push-up', 'A push-up with your hands close together under your chest, elbows near your body. Stop if your wrists hurt.', 'दोनों हाथ छाती के नीचे पास-पास रखें, कोहनी शरीर के पास, फिर पुश-अप करें। कलाई में दर्द हो तो रुक जाएं।', 'knee-push-up'),
  'chair-dip': body('Chair Dip', 'Push a strong chair against a wall. Hands on its front edge behind you, knees bent. Lower a little, push up. Stop if your shoulders hurt.', 'मज़बूत कुर्सी दीवार से सटाकर रखें। हाथ पीछे कुर्सी के किनारे पर, घुटने मुड़े। थोड़ा नीचे जाएं, फिर ऊपर उठें। कंधे में दर्द हो तो रुक जाएं।'),
  'bag-row': body('Backpack Row', 'Fill a bag with books. Lean forward, back flat. Pull the bag to your stomach, lower slowly.', 'बैग में किताबें भरें। आगे झुकें, पीठ सीधी रखें। बैग पेट तक खींचें, धीरे नीचे लाएं।', 'bird-dog'),
  'bag-curl': body('Backpack Curl', 'Put a few books in a bag and hold it with both hands. Elbows still. Curl it up, lower slowly.', 'बैग में थोड़ी किताबें रखें और दोनों हाथों से पकड़ें। कोहनी एक जगह रखें। बैग ऊपर लाएं, धीरे नीचे करें।'),
  lunge: body('Lunge', 'Step forward and lower your back knee. Count both legs together.', 'आगे कदम रखें और पीछे का घुटना नीचे लाएं। दोनों पैर मिलाकर गिनें।', 'chair-squat'),
  'glute-bridge': body('Glute Bridge', 'Lie on your back, knees bent. Lift your hips and squeeze.', 'पीठ के बल लेटें, घुटने मुड़े। कूल्हे ऊपर उठाएं और कसें।'),
  'wall-sit': timed('Wall Sit', 'Back on the wall, knees bent as if sitting. Hold.', 'पीठ दीवार से लगाएं, घुटने मोड़कर बैठने जैसी स्थिति में रुकें।', 'glute-hold'),
  'glute-hold': timed('Glute Bridge Hold', 'Lift your hips and stay there. Keep breathing.', 'कूल्हे ऊपर उठाकर रुकें। सांस लेते रहें।'),
  superman: body('Superman', 'Lie on your stomach. Lift your arms and legs a little, pause, lower.', 'पेट के बल लेटें। हाथ-पैर थोड़े उठाएं, रुकें, नीचे लाएं।', 'bird-dog'),
  'bird-dog': body('Bird Dog', 'On hands and knees. Stretch the opposite arm and leg, then switch.', 'हाथ और घुटनों के बल आएं। दायां हाथ और बायां पैर सीधा करें, फिर बदलें।'),
  plank: timed('Plank', 'On your elbows and toes, body straight. Do not let your hips drop.', 'कोहनी और पंजों पर, शरीर सीधा। कूल्हे नीचे न गिरने दें।', 'knee-plank'),
  'knee-plank': timed('Knee Plank', 'A plank with your knees on the floor.', 'घुटने ज़मीन पर रखकर प्लैंक करें।'),
  crunch: body('Crunch', 'Lift only your shoulders off the floor. Do not pull your neck.', 'सिर्फ़ कंधे ज़मीन से उठाएं। गर्दन न खींचें।', 'dead-bug'),
  'leg-raise': body('Leg Raise', 'Lie on your back, lower back pressed to the floor. Raise your legs, lower slowly. Bend your knees if your back lifts.', 'पीठ के बल लेटें, कमर ज़मीन से लगी रहे। पैर उठाएं, धीरे नीचे लाएं। कमर उठे तो घुटने मोड़ लें।', 'dead-bug'),
  'dead-bug': body('Dead Bug', 'On your back, arms and knees up. Slowly lower the opposite arm and leg, then switch.', 'पीठ के बल लेटें, हाथ और घुटने ऊपर। दायां हाथ और बायां पैर धीरे नीचे लाएं, फिर बदलें।'),
  'mountain-climber': timed('Mountain Climber', 'In a push-up position, bring your knees to your chest one by one, fast.', 'पुश-अप की स्थिति में घुटने बारी-बारी तेज़ी से छाती तक लाएं।', 'march'),
  'jumping-jack': timed('Jumping Jacks', 'Jump your feet apart and raise your arms, then return.', 'कूदकर पैर खोलें और हाथ ऊपर करें, फिर वापस आएं।', 'march'),
  march: timed('Fast March', 'March on the spot, knees high, arms moving. No jumping.', 'एक जगह तेज़ चलें, घुटने ऊपर, हाथ चलाते रहें। कूदना नहीं है।'),
  // Hybrid: power
  'jump-squat': body('Jump Squat', 'Squat, jump up, land softly with bent knees.', 'बैठें, ऊपर कूदें, घुटने मोड़कर हल्के से उतरें।', 'squat-pulse'),
  'squat-pulse': body('Squat Pulse', 'Stay low in a squat and move up and down a little. No jumping.', 'नीचे बैठी स्थिति में थोड़ा ऊपर-नीचे हों। कूदना नहीं है।', 'chair-squat'),
  'box-jump': body('Box Jump', 'Jump onto a low, steady box. Step down, do not jump down.', 'कम ऊंचाई के मज़बूत बॉक्स पर कूदें। उतरते समय कदम रखकर उतरें।', 'step-up'),
  'step-up': body('Step-up', 'Step onto a box or stair and come down. Count both legs together.', 'बॉक्स या सीढ़ी पर चढ़ें और उतरें। दोनों पैर मिलाकर गिनें।'),
  'kettlebell-swing': lift('Kettlebell Swing', 'Push your hips forward to swing the weight to chest height. Back straight.', 'कूल्हे आगे धकेलकर वज़न छाती तक झुलाएं। पीठ सीधी रखें।', 'glute-bridge'),
  'burpee-broad-jump': body('Burpee Broad Jump', 'Do a burpee, then jump forward. Land softly.', 'बर्पी करें, फिर आगे कूदें। हल्के से उतरें।', 'step-back-burpee'),
  'step-back-burpee': body('Step-back Burpee', 'Hands down, step your feet back and in, stand up. No jumping.', 'हाथ नीचे रखें, पैर एक-एक कर पीछे और आगे लाएं, खड़े हों। कूदना नहीं है।'),
  // Hybrid: circuit
  'sled-push': timed('Sled Push', 'Lean forward, arms firm, push with short fast steps.', 'आगे झुकें, हाथ मज़बूत, छोटे तेज़ कदमों से धक्का दें।', 'incline-walk'),
  'farmers-carry': carry("Farmer's Carry", 'Carry a weight in each hand. Walk tall. Count your steps.', 'दोनों हाथों में वज़न लेकर सीधे चलें। कदम गिनें।'),
  'sandbag-lunge': lift('Sandbag Lunge', 'Weight on your shoulders. Lunge forward. Count both legs together.', 'कंधों पर वज़न रखकर आगे लंज करें। दोनों पैर मिलाकर गिनें।', 'lunge'),
  'wall-ball': lift('Wall Ball', 'Squat with a ball, stand up and throw it high on the wall.', 'बॉल लेकर बैठें, खड़े होते हुए दीवार पर ऊपर फेंकें।', 'goblet-squat'),
  // Cardio
  'easy-run': timed('Easy Run', 'Slow enough to talk. Walk whenever you need to.', 'इतना धीरे कि बात कर सकें। ज़रूरत हो तो चल लें।', 'brisk-walk'),
  'fast-run': timed('Fast Run', 'Run fast but in control, then use the rest time to walk.', 'तेज़ लेकिन काबू में दौड़ें, फिर आराम के समय में चलें।', 'incline-walk'),
  'brisk-walk': timed('Brisk Walk', 'Walk fast enough that you breathe harder.', 'इतना तेज़ चलें कि सांस थोड़ी तेज़ हो।'),
  'incline-walk': timed('Incline Walk', 'Walk uphill or on an inclined treadmill.', 'चढ़ाई पर या झुके हुए ट्रेडमिल पर चलें।', 'brisk-walk'),
  rowing: timed('Rowing Machine', 'Push with your legs first, then pull with your arms.', 'पहले पैरों से धक्का दें, फिर हाथों से खींचें।', 'brisk-walk'),
  'ski-erg': timed('SkiErg', 'Pull both handles down using your stomach and arms.', 'पेट और हाथों की ताकत से दोनों हैंडल नीचे खींचें।', 'march')
};
