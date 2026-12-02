import { useCallback, useEffect, useState } from "react";

const reads = new Set(["live", "history", "export", "status"]);

export function useStandAccess() {
  const read = () => {
    const { tmvosPermissions, tmvosLogin, tmvosCoordinator } = document.documentElement.dataset;
    return {
      permissions: tmvosPermissions?.split(",").filter(Boolean) ?? [],
      login: tmvosLogin ?? "",
      coordinator: tmvosCoordinator ?? "",
    };
  };
  const [session, setSession] = useState(read);
  const { permissions } = session;
  useEffect(() => {
    const update = () => setSession(read());
    update();
    document.addEventListener("tmvos-permissions", update);
    return () => document.removeEventListener("tmvos-permissions", update);
  }, []);
  const has = useCallback((permission: string) => permissions.includes(permission), [permissions]);
  const canCommand = useCallback((command: string) => {
    const verb = command.split(" ", 1)[0];
    if (["seek", "run", "start", "stop", "estop", "pause", "resume"].includes(verb)) return has("experiment");
    if (verb === "guard") return has("configuration");
    if (verb === "speed") return has("parameters");
    return has("control");
  }, [has]);
  return { ...session, has, canCommand, canWrite: permissions.some((permission) => permission && !reads.has(permission)) };
}
