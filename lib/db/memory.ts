interface MemBooking { [key: string]: unknown }
const store = new Map<string, MemBooking>();
const list: MemBooking[] = [];

function memSave(b: MemBooking) {
  const id = String(b.bookingId);
  store.set(id, b);
  list.unshift(b);
  return b;
}
export function memFind(id: string) { return store.get(id) || null; }
function memFindByPhone(phone: string, id: string) {
  return list.find((b) => b.phone === phone && b.bookingId === id) || null;
}
function memAll() { return [...list]; }
