export function useCurrentUser() {
  return { principal: "", role: "member" as const };
}
