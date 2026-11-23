// services/api.ts
import { API } from "../config/app";

const BACKEND_URL = API.backend; // https://appsbackend.lokhalapps.com/v1 (override: VITE_BACKEND_URL)
const APP_NAME = "Ramadan Habit tracker"; // must match the exact app slug registered on the lokhalapps backend

/**
 * Converts BD phone to correct BDApps subscriberId format: tel:8801XXXXXXXXX
 */
function toSubscriberId(phone: string): string {
	let digits = phone.replace(/\D/g, "");

	if (digits.startsWith("8801") && digits.length === 13) {
		digits = "0" + digits.slice(3);
	} else if (digits.startsWith("88") && digits.length === 12) {
		digits = "0" + digits.slice(2);
	} else if (digits.startsWith("0") && digits.length === 11) {
		// already good
	} else if (!digits.startsWith("0") && digits.length === 10) {
		digits = "0" + digits;
	}

	const tenDigits = digits.slice(1);
	return `tel:880${tenDigits}`;
}

/**
 * Base POST helper — injects appName + applicationMetaData into every request.
 * The raw BDApps endpoint requires applicationMetaData.device (confirmed via
 * Postman test: "Missing mandatory field [applicationMetaData.device]").
 */
async function post(endpoint: string, body: Record<string, unknown>) {
	const ctl = new AbortController();
	const timer = setTimeout(() => ctl.abort(), 20000);
	try {
		const res = await fetch(`${BACKEND_URL}${endpoint}`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({
				appName: APP_NAME,
				applicationMetaData: { device: "web" },
				...body,
			}),
			signal: ctl.signal,
		});

		if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
		return await res.json();
	} catch (e: any) {
		if (e?.name === "AbortError")
			throw new Error("সার্ভার সাড়া দিচ্ছে না, আবার চেষ্টা করুন");
		throw e;
	} finally {
		clearTimeout(timer);
	}
}

export const bdAppsApi = {
	/**
	 * Check subscription status (REGISTERED / UNREGISTERED)
	 */
	async checkSubscriptionStatus(userMobile: string): Promise<string> {
		const subscriberId = toSubscriberId(userMobile);
		console.log(`📤 [CHECK SUBSCRIPTION] Checking for: ${subscriberId}`);

		const data = await post("/check_subscription.php", { subscriberId });
		console.log(`✅ [CHECK SUBSCRIPTION] Response:`, data);

		if (data.statusCode === "E1951") {
			console.log("ℹ️ [CHECK SUBSCRIPTION] E1951 → treating as UNREGISTERED");
			return "UNREGISTERED";
		}

		if (data.statusCode !== "S1000") {
			console.error("❌ [CHECK SUBSCRIPTION] Failed:", data);
			throw new Error(
				data.statusDetail || "Failed to check subscription status",
			);
		}

		return data.subscriptionStatus || "UNREGISTERED";
	},

	/**
	 * Request OTP
	 */
	async requestOtp(userMobile: string): Promise<{
		success: boolean;
		message?: string;
		referenceNo?: string | null;
		statusCode?: string;
		statusDetail?: string;
	}> {
		let digits = userMobile.replace(/\D/g, "");

		if (digits.startsWith("8801") && digits.length === 13)
			digits = "0" + digits.slice(3);
		else if (digits.startsWith("88") && digits.length === 12)
			digits = "0" + digits.slice(2);
		else if (!digits.startsWith("0") && digits.length === 10)
			digits = "0" + digits;

		console.log(`📤 [REQUEST OTP] Sending to: ${digits}`);
		const data = await post("/send_otp.php", { userMobile: digits });
		console.log(`✅ [REQUEST OTP] Response:`, data);

		if (
			data.statusCode === "E1351" ||
			data.message?.toLowerCase().includes("already registered")
		) {
			console.log("ℹ️ [REQUEST OTP] User already registered on BDApps");
			return {
				success: false,
				message: data.message || "user already registered",
				referenceNo: null,
				statusCode: data.statusCode || "E1351",
			};
		}

		if (data.success && data.referenceNo) {
			return {
				success: true,
				referenceNo: data.referenceNo,
				statusCode: data.statusCode,
				statusDetail: data.statusDetail,
			};
		}

		console.error("❌ [REQUEST OTP] Failed:", data);
		throw new Error(
			data.message || data.statusDetail || "Failed to request OTP",
		);
	},

	/**
	 * Verify OTP
	 */
	async verifyOtp(referenceNo: string, otp: string): Promise<any> {
		console.log(`📤 [VERIFY OTP] ReferenceNo: ${referenceNo}`);
		const data = await post("/verify_otp.php", { referenceNo, otp });
		console.log(`✅ [VERIFY OTP] Response:`, data);

		if (data.statusCode !== "S1000") {
			throw new Error(data.statusDetail || data.message || "Invalid OTP");
		}
		return data;
	},

	/**
	 * Unsubscribe user
	 */
	async unsubscribe(userMobile: string): Promise<any> {
		const subscriberId = toSubscriberId(userMobile);
		console.log(`📤 [UNSUBSCRIBE] for: ${subscriberId}`);
		const data = await post("/unsubscribe.php", { subscriberId });
		console.log(`✅ [UNSUBSCRIBE] Response:`, data);

		if (data.statusCode !== "S1000") {
			console.error("❌ [UNSUBSCRIBE] Failed:", data);
			throw new Error(
				data.statusDetail || data.message || "সাবস্ক্রিপশন বাতিল করা যায়নি",
			);
		}

		return data;
	},
};
