import { bdAppsApi } from "../services/api";
import { APP } from "../config/app";

export type Access =
	| { state: "active"; offline: boolean }
	| { state: "inactive"; status: string }
	| { state: "error"; message: string };

/**
 * The status endpoint currently reports UNREGISTERED even for numbers BDApps
 * itself treats as subscribed. Until it is fixed the gate is OFF by default:
 * access follows the BDApps login result (already registered, or OTP verified).
 * Set VITE_ENFORCE_SUBSCRIPTION_CHECK=true to require REGISTERED again.
 */
export const ENFORCE_STATUS_CHECK =
	import.meta.env.VITE_ENFORCE_SUBSCRIPTION_CHECK === "true";

const KEY = `${APP.storagePrefix}_sub_verified`;
const GRACE_MS = 7 * 24 * 60 * 60 * 1000;

function markVerified(phone: string) {
	try {
		localStorage.setItem(KEY, JSON.stringify({ phone, at: Date.now() }));
	} catch {
		/* ignore */
	}
}

function recentlyVerified(phone: string) {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return v?.phone === phone && Date.now() - v.at < GRACE_MS;
	} catch {
		return false;
	}
}

export function clearVerification() {
	try {
		localStorage.removeItem(KEY);
	} catch {
		/* ignore */
	}
}

/**
 * Access is granted only when the backend reports REGISTERED.
 * If the device is offline (network failure, not a backend answer), a
 * successful check from the last 7 days is honoured so the app stays usable.
 */
export async function checkAccess(phone: string): Promise<Access> {
	try {
		const status = await bdAppsApi.checkSubscriptionStatus(phone);
		if (status === "REGISTERED") {
			markVerified(phone);
			return { state: "active", offline: false };
		}
		clearVerification();
		return { state: "inactive", status };
	} catch (e) {
		const network =
			!navigator.onLine ||
			(e instanceof TypeError && /fetch|network|load failed/i.test(e.message));
		if (network && recentlyVerified(phone)) return { state: "active", offline: true };
		return {
			state: "error",
			message: network
				? "ইন্টারনেট সংযোগ নেই। সংযোগ দিয়ে আবার চেষ্টা করুন।"
				: "সাবস্ক্রিপশন যাচাই করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।",
		};
	}
}
