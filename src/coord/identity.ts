// Кто сидит за этой вкладкой.
//   clientId - случайный id ВКЛАДКИ (sessionStorage): переживает перезагрузку
//              страницы. Шлюз привязывает этот идентификатор к сессии TMVOS.

const ID_KEY = "coord_client_id";
const OWNER_KEY = "coord_was_owner";

function randomId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

let memoryId: string | null = null;

export function clientId(): string {
  try {
    let id = sessionStorage.getItem(ID_KEY);
    if (!id || !/^[A-Za-z0-9_-]{6,64}$/.test(id)) {
      id = randomId();
      sessionStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    memoryId ??= randomId();
    return memoryId;
  }
}

/** Помнить, что вкладка владела каналом (на случай перезапуска сервера). */
export function setWasOwner(host: string | null): void {
  try {
    if (host) sessionStorage.setItem(OWNER_KEY, host);
    else sessionStorage.removeItem(OWNER_KEY);
  } catch {
    // игнорируется
  }
}

export function wasOwner(host: string): boolean {
  try {
    return sessionStorage.getItem(OWNER_KEY) === host.trim().toLowerCase();
  } catch {
    return false;
  }
}
