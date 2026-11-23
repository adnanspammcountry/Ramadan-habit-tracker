import { bdAppsApi } from "../services/api";
import { APP } from "../config/app";

export interface AuthUser {
	phone: string;
}

export interface AuthSession {
	user: AuthUser;
	createdAt: number;
}

const STORAGE_KEY = `${APP.storagePrefix}_session`;

export function getStoredAuthSession(): AuthSession | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as AuthSession;
		if (!parsed?.user?.phone) return null;
		return parsed;
	} catch {
		return null;
	}
}

export function setStoredAuthSession(phone: string): AuthSession {
	const session: AuthSession = { user: { phone }, createdAt: Date.now() };
	localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
	return session;
}

export function clearStoredAuthSession() {
	localStorage.removeItem(STORAGE_KEY);
}

/**
 * Starts login for a phone number.
 * - Already-registered BDApps subscribers (E1351) are logged in immediately.
 * - New numbers throw an "UNREGISTERED_USER" error carrying a referenceNo,
 *   which the caller uses to show the OTP step.
 */
export async function loginWithPhone(phone: string): Promise<AuthSession> {
	const res = await bdAppsApi.requestOtp(phone);

	if (!res.success) {
		if (res.statusCode === "E1351") {
			// Already registered on BDApps — treat as an existing subscriber login.
			return setStoredAuthSession(phone);
		}
		throw new Error(res.message || "লগইন করা যায়নি, আবার চেষ্টা করুন");
	}

	if (res.referenceNo) {
		const err = new Error("UNREGISTERED_USER") as Error & {
			referenceNo: string;
		};
		err.referenceNo = res.referenceNo;
		throw err;
	}

	throw new Error("লগইন করা যায়নি, আবার চেষ্টা করুন");
}

export async function verifyOtpAndLogin(
	phone: string,
	otp: string,
	referenceNo: string,
): Promise<AuthSession> {
	await bdAppsApi.verifyOtp(referenceNo, otp);
	return setStoredAuthSession(phone);
}
