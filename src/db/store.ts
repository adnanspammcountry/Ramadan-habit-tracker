import { APP } from "../config/app";

type StoreName = "days" | "habits" | "settings";

const wrap = <T,>(r: IDBRequest<T>) =>
	new Promise<T>((resolve, reject) => {
		r.onsuccess = () => resolve(r.result);
		r.onerror = () => reject(r.error);
	});

export interface HabitStore {
	getAll<T>(store: StoreName): Promise<T[]>;
	put(store: StoreName, value: unknown): Promise<void>;
	remove(store: StoreName, key: string): Promise<void>;
}

/** Habit data lives in its own database, separate from the auth session. */
export function openHabitStore(phone: string): Promise<HabitStore> {
	const name = `${APP.storagePrefix}_data_${phone.replace(/\D/g, "")}`;
	return new Promise((resolve, reject) => {
		const open = indexedDB.open(name, 1);
		open.onupgradeneeded = () => {
			const db = open.result;
			db.createObjectStore("days", { keyPath: "date" });
			db.createObjectStore("habits", { keyPath: "id" });
			db.createObjectStore("settings", { keyPath: "key" });
		};
		open.onerror = () => reject(open.error);
		open.onsuccess = () => {
			const db = open.result;
			const tx = (s: StoreName, mode: IDBTransactionMode) =>
				db.transaction(s, mode).objectStore(s);
			resolve({
				getAll: <T,>(s: StoreName) => wrap(tx(s, "readonly").getAll() as IDBRequest<T[]>),
				put: async (s, v) => {
					await wrap(tx(s, "readwrite").put(v));
				},
				remove: async (s, k) => {
					await wrap(tx(s, "readwrite").delete(k));
				},
			});
		};
	});
}
