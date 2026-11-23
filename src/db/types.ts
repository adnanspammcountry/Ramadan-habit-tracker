export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type Prayer = (typeof PRAYERS)[number];

export const PRAYER_LABELS: Record<Prayer, string> = {
	fajr: "ফজর",
	dhuhr: "যোহর",
	asr: "আসর",
	maghrib: "মাগরিব",
	isha: "এশা",
};

export type FastStatus = "fasted" | "missed" | "excused";

export const FAST_LABELS: Record<FastStatus, string> = {
	fasted: "রোজা রেখেছি",
	missed: "রাখা হয়নি",
	excused: "শরয়ী ওজর",
};

export type ZikrId = "subhanallah" | "alhamdulillah" | "allahuakbar" | "custom";
export const ZIKR_IDS: ZikrId[] = [
	"subhanallah",
	"alhamdulillah",
	"allahuakbar",
	"custom",
];

export interface DayRecord {
	date: string;
	salah: Partial<Record<Prayer, boolean>>;
	quranPages: number;
	fasting?: FastStatus;
	zikr: Partial<Record<ZikrId, number>>;
	habits: Record<string, boolean>;
}

export interface Habit {
	id: string;
	name: string;
	createdOn: string;
	deletedOn?: string;
}

export interface Settings {
	ramadanStart: string | null;
	ramadanLength: 29 | 30;
	quranGoalPages: number;
	quranTotalPages: number;
	zikrTarget: number;
	customZikrName: string;
}

export const DEFAULT_SETTINGS: Settings = {
	ramadanStart: null,
	ramadanLength: 30,
	quranGoalPages: 20,
	quranTotalPages: 604,
	zikrTarget: 100,
	customZikrName: "নিজের জিকির",
};

export const emptyDay = (date: string): DayRecord => ({
	date,
	salah: {},
	quranPages: 0,
	zikr: {},
	habits: {},
});
