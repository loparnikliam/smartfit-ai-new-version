import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const email = user.email;

  const entities = [
    'UserProfile', 'FoodLog', 'WeightLog',
    'WorkoutLog', 'SupplementLog', 'MealPlan', 'CustomWorkout', 'ProgressPhoto',
  ];

  for (const entityName of entities) {
    const records = await base44.asServiceRole.entities[entityName].filter({ created_by: email });
    for (const record of records) {
      await base44.asServiceRole.entities[entityName].delete(record.id);
    }
  }

  // Delete the auth user account itself so they can sign up fresh
  await base44.asServiceRole.entities.User.delete(user.id);

  return Response.json({ success: true });
});