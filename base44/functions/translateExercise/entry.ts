import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const LANG_NAMES = {
  sl: 'Slovenian', de: 'German', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian',
  ro: 'Romanian', el: 'Greek', pl: 'Polish', cs: 'Czech', ru: 'Russian',
  tr: 'Turkish', fr: 'French', es: 'Spanish', it: 'Italian',
};

// Translates exercise description/tips into the user's language.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { exerciseName, description, tips, lang } = await req.json();
    const langName = LANG_NAMES[lang];
    if (!langName) return Response.json({ description, tips });

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Translate the following exercise information into ${langName}. Keep muscle names in English (e.g. chest, triceps, shoulders, back, biceps, legs, glutes, core, forearms). Return ONLY the JSON.

Exercise: ${exerciseName}
Description: ${description}
Tips: ${JSON.stringify(tips)}`,
      response_json_schema: {
        type: 'object',
        properties: {
          description: { type: 'string' },
          tips: { type: 'array', items: { type: 'string' } },
        },
        required: ['description', 'tips'],
      },
    });

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}