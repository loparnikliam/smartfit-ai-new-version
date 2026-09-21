import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const email = user.email;

  // Delete all tracking/progress data but keep the account
  const entities = [
    'FoodLog', 'WeightLog',
    'WorkoutLog', 'MealPlan', 'CustomWorkout', 'ProgressPhoto',
  ];

  for (const entityName of entities) {
    const records = await base44.asServiceRole.entities[entityName].filter({ created_by: email });
    for (const record of records) {
      await base44.asServiceRole.entities[entityName].delete(record.id);
    }
  }

  // Reset tracking fields on UserProfile, keep subscription but mark onboarding incomplete so user re-enters it
  const profiles = await base44.asServiceRole.entities.UserProfile.filter({ created_by: email });
  for (const profile of profiles) {
    await base44.asServiceRole.entities.UserProfile.update(profile.id, {
      current_streak: 0,
      longest_streak: 0,
      last_active_date: null,
      total_workouts: 0,
      badges: [],
      onboarding_complete: false,
    });
  }

  return Response.json({ success: true });
});