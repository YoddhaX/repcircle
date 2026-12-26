-- RepCircle Seed Data: Beginner-Friendly Workouts & Exercises
-- Safe to run multiple times (uses fixed deterministic UUIDs with ON CONFLICT DO NOTHING)

INSERT INTO public.workouts (id, title, description, category, difficulty, duration, location) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Morning Wake-Up Flow', 'Gentle full-body movement to shake off stiffness and build your daily habit.', 'Full Body', 'Beginner', 5, 'home'),
  ('11111111-1111-1111-1111-111111111102', '10-Minute Habit Builder', 'Simple, joint-friendly full-body exercises designed for busy days and beginners.', 'Full Body', 'Beginner', 10, 'any'),
  ('11111111-1111-1111-1111-111111111103', 'Desk Reset & Stretch', 'Relieve neck, shoulder, and lower back tension with calm guided stretches.', 'Stretching', 'Beginner', 5, 'home'),
  ('11111111-1111-1111-1111-111111111104', 'Upper Body Foundations', 'Build confidence in your arms, chest, and posture with zero-pressure progressions.', 'Upper Body', 'Beginner', 10, 'any'),
  ('11111111-1111-1111-1111-111111111105', 'Lower Body Stability', 'Strengthen your legs and glutes with controlled, knee-friendly movements.', 'Lower Body', 'Beginner', 15, 'any'),
  ('11111111-1111-1111-1111-111111111106', 'Core Confidence', 'Gentle core activation to support your posture and everyday balance.', 'Core', 'Beginner', 10, 'home'),
  ('11111111-1111-1111-1111-111111111107', 'Low-Impact Cardio Boost', 'Get your heart rate up without jumping or harsh impact on your joints.', 'Cardio', 'Beginner', 10, 'home'),
  ('11111111-1111-1111-1111-111111111108', 'Steady Strength Circuit', 'A balanced 15-minute circuit to level up your strength and stamina.', 'Full Body', 'Intermediate', 15, 'any'),
  ('11111111-1111-1111-1111-111111111109', 'Power Core & Posture', 'Challenging but approachable core stability and plank variations.', 'Core', 'Intermediate', 15, 'any'),
  ('11111111-1111-1111-1111-111111111110', '20-Minute Endurance Flow', 'A complete 20-minute cardio and strength blend to celebrate showing up.', 'Cardio', 'Intermediate', 20, 'any')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.exercises (id, workout_id, order_index, title, instructions, repetitions, duration, rest_time) VALUES
  -- 1. Morning Wake-Up Flow (5 min)
  ('22222222-2222-2222-2222-222222220101', '11111111-1111-1111-1111-111111111101', 1, 'Arm Circles & Deep Breaths', 'Stand tall, inhale deeply as you sweep your arms overhead, and exhale slowly as you circle them down.', '10 slow circles', 45, 15),
  ('22222222-2222-2222-2222-222222220102', '11111111-1111-1111-1111-111111111101', 2, 'March in Place', 'Lift one knee at a time at a comfortable pace, swinging your arms naturally.', '45 seconds', 45, 15),
  ('22222222-2222-2222-2222-222222220103', '11111111-1111-1111-1111-111111111101', 3, 'Bodyweight Half Squats', 'Feet shoulder-width apart, sit back slightly as if tapping a chair, then stand tall.', '10 reps', 45, 15),
  ('22222222-2222-2222-2222-222222220104', '11111111-1111-1111-1111-111111111101', 4, 'Wall Push-Ups', 'Place hands on a wall at chest height, bend elbows gently, and press back smoothly.', '10 reps', 45, 15),
  ('22222222-2222-2222-2222-222222220105', '11111111-1111-1111-1111-111111111101', 5, 'Standing Side Reach', 'Reach one arm overhead and lean gently to the side to open your ribs.', '30s each side', 60, 0),

  -- 2. 10-Minute Habit Builder (10 min)
  ('22222222-2222-2222-2222-222222220201', '11111111-1111-1111-1111-111111111102', 1, 'Step-Touch Warmup', 'Step side to side with a soft knee bend and gentle arm swings to warm up.', '60 seconds', 60, 15),
  ('22222222-2222-2222-2222-222222220202', '11111111-1111-1111-1111-111111111102', 2, 'Chair or Bodyweight Squats', 'Lower your hips back with chest proud, pause briefly, and press through your heels.', '12 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220203', '11111111-1111-1111-1111-111111111102', 3, 'Incline Push-Ups', 'Hands on a sturdy desk, couch, or wall. Keep your body in one straight line as you press.', '10 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220204', '11111111-1111-1111-1111-111111111102', 4, 'Glute Bridges', 'Lie on your back with knees bent, squeeze your glutes, and lift your hips smoothly.', '12 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220205', '11111111-1111-1111-1111-111111111102', 5, 'Standing Knee-to-Elbow', 'Bring your right knee toward your left elbow slowly, alternating sides with control.', '16 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220206', '11111111-1111-1111-1111-111111111102', 6, 'Cool-Down Breathing', 'Hands on your belly, inhale for 4 seconds, exhale for 6 seconds. Great job showing up.', '60 seconds', 60, 0),

  -- 3. Desk Reset & Stretch (5 min)
  ('22222222-2222-2222-2222-222222220301', '11111111-1111-1111-1111-111111111103', 1, 'Neck & Shoulder Rolls', 'Roll shoulders backward in slow circles, then gently tilt ear toward each shoulder.', '60 seconds', 60, 10),
  ('22222222-2222-2222-2222-222222220302', '11111111-1111-1111-1111-111111111103', 2, 'Cat-Cow Spine Mobility', 'On hands and knees (or standing with hands on thighs), arch and round your back gently.', '10 reps', 60, 10),
  ('22222222-2222-2222-2222-222222220303', '11111111-1111-1111-1111-111111111103', 3, 'Chest Opener Stretch', 'Clasp hands behind your back or open arms wide to stretch your chest and front shoulders.', '45 seconds', 45, 10),
  ('22222222-2222-2222-2222-222222220304', '11111111-1111-1111-1111-111111111103', 4, 'Child Pose / Forward Fold', 'Sink hips back or fold forward softly with bent knees to release your lower back.', '60 seconds', 60, 0),

  -- 4. Upper Body Foundations (10 min)
  ('22222222-2222-2222-2222-222222220401', '11111111-1111-1111-1111-111111111104', 1, 'Shoulder Taps (Incline)', 'Hands on a wall or counter, tap opposite shoulder slowly without swaying your hips.', '12 taps', 60, 20),
  ('22222222-2222-2222-2222-222222220402', '11111111-1111-1111-1111-111111111104', 2, 'Incline or Knee Push-Ups', 'Keep elbows at a 45-degree angle and lower with control.', '10 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220403', '11111111-1111-1111-1111-111111111104', 3, 'Y-T-W Posture Raises', 'Hinge slightly forward and lift arms into a Y, T, and W shape to wake up your upper back.', '10 cycles', 60, 20),
  ('22222222-2222-2222-2222-222222220404', '11111111-1111-1111-1111-111111111104', 4, 'Chair Tricep Dips', 'Hands on the edge of a sturdy chair, bend elbows slightly and press back up.', '10 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220405', '11111111-1111-1111-1111-111111111104', 5, 'Arm Stretch & Shakeout', 'Cross one arm across your chest and breathe steadily.', '60 seconds', 60, 0),

  -- 5. Lower Body Stability (15 min)
  ('22222222-2222-2222-2222-222222220501', '11111111-1111-1111-1111-111111111105', 1, 'Bodyweight Squats', 'Keep heels flat and knees tracking over toes.', '12 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220502', '11111111-1111-1111-1111-111111111105', 2, 'Reverse Lunges (Assisted)', 'Step one foot back, lower gently, and push back to standing. Hold a wall if needed.', '10 each leg', 75, 20),
  ('22222222-2222-2222-2222-222222220503', '11111111-1111-1111-1111-111111111105', 3, 'Calf Raises', 'Rise onto the balls of your feet, pause for 1 second, and lower slowly.', '15 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220504', '11111111-1111-1111-1111-111111111105', 4, 'Glute Bridge Hold', 'Lift hips into a bridge and hold steady while breathing smoothly.', '45 seconds', 45, 20),
  ('22222222-2222-2222-2222-222222220505', '11111111-1111-1111-1111-111111111105', 5, 'Quad & Hamstring Stretch', 'Gently stretch the front and back of each leg.', '60 seconds', 60, 0),

  -- 6. Core Confidence (10 min)
  ('22222222-2222-2222-2222-222222220601', '11111111-1111-1111-1111-111111111106', 1, 'Dead Bug (Beginner)', 'On your back, knees bent at 90 degrees, lower one heel gently toward the floor.', '12 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220602', '11111111-1111-1111-1111-111111111106', 2, 'Bird-Dog', 'On hands and knees, extend opposite arm and leg slowly while keeping your back flat.', '10 each side', 60, 20),
  ('22222222-2222-2222-2222-222222220603', '11111111-1111-1111-1111-111111111106', 3, 'Modified Forearm Plank', 'Hold a plank on your knees or toes, keeping your core gently braced.', '30 seconds', 45, 20),
  ('22222222-2222-2222-2222-222222220604', '11111111-1111-1111-1111-111111111106', 4, 'Supine Knee Sway', 'Gently rock bent knees side to side to relax your lower back.', '60 seconds', 60, 0),

  -- 7. Low-Impact Cardio Boost (10 min)
  ('22222222-2222-2222-2222-222222220701', '11111111-1111-1111-1111-111111111107', 1, 'Brisk March & Arm Pump', 'March in place with energetic arm swings.', '60 seconds', 60, 15),
  ('22222222-2222-2222-2222-222222220702', '11111111-1111-1111-1111-111111111107', 2, 'Step Jacks (No Jump)', 'Step one foot out to the side while raising arms overhead, alternating sides.', '60 seconds', 60, 15),
  ('22222222-2222-2222-2222-222222220703', '11111111-1111-1111-1111-111111111107', 3, 'Shadow Boxing Punches', 'Light, controlled punches forward at shoulder height.', '60 seconds', 60, 15),
  ('22222222-2222-2222-2222-222222220704', '11111111-1111-1111-1111-111111111107', 4, 'Slow Walk & Deep Breaths', 'Slow down your march and let your breathing settle.', '60 seconds', 60, 0),

  -- 8. Steady Strength Circuit (15 min)
  ('22222222-2222-2222-2222-222222220801', '11111111-1111-1111-1111-111111111108', 1, 'Tempo Squats', 'Lower for 3 seconds, pause 1 second, stand up strong.', '12 reps', 75, 20),
  ('22222222-2222-2222-2222-222222220802', '11111111-1111-1111-1111-111111111108', 2, 'Standard or Knee Push-Ups', 'Keep your core tight and lower chest toward the floor.', '12 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220803', '11111111-1111-1111-1111-111111111108', 3, 'Alternating Lunges', 'Step forward or back with control, keeping torso upright.', '14 reps', 75, 20),
  ('22222222-2222-2222-2222-222222220804', '11111111-1111-1111-1111-111111111108', 4, 'Plank Shoulder Taps', 'From plank position, tap opposite shoulder with minimal hip movement.', '16 taps', 60, 20),

  -- 9. Power Core & Posture (15 min)
  ('22222222-2222-2222-2222-222222220901', '11111111-1111-1111-1111-111111111109', 1, 'Forearm Plank Hold', 'Hold steady with shoulders stacked over elbows.', '45 seconds', 45, 20),
  ('22222222-2222-2222-2222-222222220902', '11111111-1111-1111-1111-111111111109', 2, 'Bicycle Crunches (Slow)', 'Rotate ribs toward opposite knee with controlled tempo.', '16 reps', 60, 20),
  ('22222222-2222-2222-2222-222222220903', '11111111-1111-1111-1111-111111111109', 3, 'Superman Back Extensions', 'Lie face down and gently lift chest and legs a few inches.', '12 reps', 60, 20),

  -- 10. 20-Minute Endurance Flow (20 min)
  ('22222222-2222-2222-2222-222222221001', '11111111-1111-1111-1111-111111111110', 1, 'Dynamic Warmup March', 'Light jog or brisk march with shoulder rolls.', '60 seconds', 60, 15),
  ('22222222-2222-2222-2222-222222221002', '11111111-1111-1111-1111-111111111110', 2, 'Squat to Calf Raise', 'Perform a squat, then rise onto your toes at the top.', '15 reps', 75, 20),
  ('22222222-2222-2222-2222-222222221003', '11111111-1111-1111-1111-111111111110', 3, 'Mountain Climbers (Slow)', 'Drive knees toward chest at a steady, controlled rhythm.', '45 seconds', 45, 20),
  ('22222222-2222-2222-2222-222222221004', '11111111-1111-1111-1111-111111111110', 4, 'Full Body Stretch Cooldown', 'Deep breaths and gentle hamstring/chest stretches.', '90 seconds', 90, 0)
ON CONFLICT (id) DO NOTHING;
