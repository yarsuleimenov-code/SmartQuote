// Navigation Foundation MVP: existing business routes are public.
// Admin session is used only to reveal the Administration module.
export async function onRequest(context) {
  return context.next();
}
