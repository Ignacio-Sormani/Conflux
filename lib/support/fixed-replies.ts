// The assistant messages the control writes itself. Both offer to talk to a
// person, so the conversation shows "Hablar con una persona" under them.
export const UNRESOLVED_REPLY =
  "No pude resolver tu consulta con la información disponible. Una persona del equipo de Conflux puede revisarla.";

export const UNAVAILABLE_REPLY =
  "No puedo responder en este momento. Una persona del equipo de Conflux puede revisar tu consulta.";

// When the query is escalated: the team already has the whole conversation.
export const ESCALATION_NOTICE =
  "Tu consulta pasa al equipo de Conflux, que ya tiene toda la conversación. El equipo atiende de lunes a viernes de 9 a 17 h.";

export const OUT_OF_TERM_SUBJECT = "Cancelación fuera de plazo";

export function offersHumanHelp(text: string): boolean {
  return text === UNRESOLVED_REPLY || text === UNAVAILABLE_REPLY;
}
