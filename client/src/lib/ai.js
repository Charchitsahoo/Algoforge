/** Friendly text for the AI endpoint's coded errors. */
export function aiErrorText(err) {
  const code = err?.details?.code;
  if (code === 'quota_user' || code === 'quota_global') return err.message;
  if (code === 'ai_not_configured') return 'The AI tutor is not switched on for this site yet.';
  return err?.message || 'Something went wrong. Please try again.';
}
