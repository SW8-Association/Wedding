export function hasReceptionPass(reply: { attendance: string; sessionChoice: string }) {
  return reply.attendance === "attending" && (reply.sessionChoice === "evening" || reply.sessionChoice === "both");
}
