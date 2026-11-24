import { FormEvent, useEffect, useState } from "react";
import { AuthSession, loginWithPhone, verifyOtpAndLogin } from "../lib/auth";
import { APP, SUBSCRIPTION } from "../config/app";
import { Logo } from "../components/ui";
import { bn, toAsciiDigits } from "../lib/dates";

export function normalizeBdPhone(input: string): string | null {
	let d = toAsciiDigits(input).replace(/\D/g, "");
	if (d.startsWith("880")) d = d.slice(3);
	if (d.length === 10 && d.startsWith("1")) d = "0" + d;
	return /^01[3-9]\d{8}$/.test(d) ? d : null;
}

const priceLabel = `${SUBSCRIPTION.billing} ${SUBSCRIPTION.amount}${SUBSCRIPTION.taxNote ? ` (${SUBSCRIPTION.taxNote})` : ""}`;
const disclosure = `${SUBSCRIPTION.billing} ${SUBSCRIPTION.amount} সাবস্ক্রিপশন চার্জ প্রযোজ্য।`;

const hasBengali = (s: string) => /[\u0980-\u09FF]/.test(s);

type IconName = "salah" | "quran" | "fasting" | "zikr" | "habit" | "stats";

function FeatureIcon({ name }: { name: IconName }) {
	const d: Record<IconName, string> = {
		salah: "M4 20v-7a8 8 0 0 1 16 0v7M2 20h20M12 5V2M9 20v-4a3 3 0 0 1 6 0v4",
		quran: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13M9 7h6",
		fasting: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z",
		zikr: "M12 4a1.5 1.5 0 1 0 0 .01M19 10a1.5 1.5 0 1 0 0 .01M17 18a1.5 1.5 0 1 0 0 .01M7 18a1.5 1.5 0 1 0 0 .01M5 10a1.5 1.5 0 1 0 0 .01",
		habit: "M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
		stats: "M4 20V10M10 20V4M16 20v-7M22 20H2",
	};
	return (
		<svg className="ficon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d={d[name]} />
		</svg>
	);
}

function LoginCard({ onAuthed }: { onAuthed: (s: AuthSession) => void }) {
	const [step, setStep] = useState<"phone" | "otp">("phone");
	const [phone, setPhone] = useState("");
	const [otp, setOtp] = useState("");
	const [refNo, setRefNo] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [cooldown, setCooldown] = useState(0);

	useEffect(() => {
		if (cooldown <= 0) return;
		const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
		return () => clearTimeout(t);
	}, [cooldown]);

	const requestLogin = async (normalized: string) => {
		setBusy(true);
		setError(null);
		try {
			onAuthed(await loginWithPhone(normalized));
		} catch (e) {
			const err = e as Error & { referenceNo?: string };
			if (err.message === "UNREGISTERED_USER" && err.referenceNo) {
				setRefNo(err.referenceNo);
				setOtp("");
				setStep("otp");
				setCooldown(60);
			} else {
				setError(
					hasBengali(err.message)
						? err.message
						: "লগইন করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।",
				);
			}
		} finally {
			setBusy(false);
		}
	};

	const submitPhone = (e: FormEvent) => {
		e.preventDefault();
		const normalized = normalizeBdPhone(phone);
		if (!normalized) {
			setError("সঠিক মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)।");
			return;
		}
		void requestLogin(normalized);
	};

	const submitOtp = async (e: FormEvent) => {
		e.preventDefault();
		const code = toAsciiDigits(otp).replace(/\D/g, "");
		const normalized = normalizeBdPhone(phone);
		if (!normalized || code.length < 4) {
			setError("ওটিপি কোডটি সঠিকভাবে লিখুন।");
			return;
		}
		setBusy(true);
		setError(null);
		try {
			onAuthed(await verifyOtpAndLogin(normalized, code, refNo));
		} catch (e2) {
			const msg = (e2 as Error).message;
			setError(hasBengali(msg) ? msg : "ওটিপি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে।");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="card login-card">
			<div className="login-head">
				<Logo size={44} />
				<span className="login-brand">{APP.name}</span>
				<h2>
					{step === "phone" ? "লগইন করুন" : "ওটিপি দিন"}
				</h2>
				<p className="muted">
					{step === "phone"
						? "আপনার মোবাইল নম্বর দিয়ে শুরু করুন।"
						: `${phone} নম্বরে পাঠানো কোডটি লিখুন।`}
				</p>
			</div>

			{step === "phone" ? (
				<form className="stack" onSubmit={submitPhone} noValidate>
					<label className="field">
						মোবাইল নম্বর
						<div className="phone-row">
							<span className="cc" aria-label="বাংলাদেশের কান্ট্রি কোড">+৮৮০</span>
							<input
								className="input"
								type="tel"
								inputMode="tel"
								autoComplete="tel-national"
								placeholder="01XXXXXXXXX"
								value={phone}
								onChange={(e) => setPhone(e.target.value)}
								aria-invalid={!!error}
							/>
						</div>
					</label>
					{error && <p className="error" role="alert">{error}</p>}
					<button className="btn btn-primary" disabled={busy}>
						{busy ? "অপেক্ষা করুন…" : "চালিয়ে যান"}
					</button>
					<p className="muted" style={{ textAlign: "center", fontSize: "0.85rem" }}>{disclosure}</p>
				</form>
			) : (
				<form className="stack" onSubmit={submitOtp} noValidate>
					<label className="field">
						ওটিপি কোড
						<input
							className="input"
							inputMode="numeric"
							autoComplete="one-time-code"
							maxLength={8}
							value={otp}
							onChange={(e) => setOtp(e.target.value)}
							aria-invalid={!!error}
							autoFocus
						/>
					</label>
					{error && <p className="error" role="alert">{error}</p>}
					<button className="btn btn-primary" disabled={busy}>
						{busy ? "যাচাই হচ্ছে…" : "যাচাই করে প্রবেশ করুন"}
					</button>
					<p className="muted" style={{ textAlign: "center", fontSize: "0.85rem" }}>{disclosure}</p>
					<div className="row" style={{ justifyContent: "space-between" }}>
						<button type="button" className="btn btn-sm" onClick={() => { setStep("phone"); setError(null); }}>
							নম্বর পরিবর্তন
						</button>
						<button
							type="button"
							className="btn btn-sm"
							disabled={busy || cooldown > 0}
							onClick={() => { const n = normalizeBdPhone(phone); if (n) void requestLogin(n); }}
						>
							{cooldown > 0 ? `আবার পাঠান (${bn(cooldown)})` : "আবার ওটিপি পাঠান"}
						</button>
					</div>
				</form>
			)}

			<div className="muted" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
				<p>
					<b>সাবস্ক্রিপশন:</b>{" "}
					{priceLabel}
				</p>
				<p className="eligibility" style={{ marginTop: 6 }}>
					{SUBSCRIPTION.eligibilityBn}
					<br />
					<span lang="en">{SUBSCRIPTION.eligibilityEn}</span>
				</p>
				<p style={{ marginTop: 6 }}>আপনার আমলের তথ্য শুধু আপনার ডিভাইসে সংরক্ষিত থাকে।</p>
				{(SUBSCRIPTION.termsUrl || SUBSCRIPTION.privacyUrl) && (
					<p style={{ marginTop: 6 }}>
						{SUBSCRIPTION.termsUrl && <a href={SUBSCRIPTION.termsUrl} target="_blank" rel="noreferrer">শর্তাবলি</a>}
						{SUBSCRIPTION.termsUrl && SUBSCRIPTION.privacyUrl && " · "}
						{SUBSCRIPTION.privacyUrl && <a href={SUBSCRIPTION.privacyUrl} target="_blank" rel="noreferrer">গোপনীয়তা নীতি</a>}
					</p>
				)}
			</div>
		</div>
	);
}

export function Landing({ onAuthed }: { onAuthed: (s: AuthSession) => void }) {
	return (
		<main className="landing">
			<section className="landing-left">
				<div className="brand"><Logo size={40} />{APP.name}</div>
				<img className="hero-art" src="/assets/ramadan-hero.svg" alt="" aria-hidden="true" />
				<div className="stack">
					<h1>এই রমজানে <span className="accent">নিজের আমলগুলো গুছিয়ে রাখুন</span></h1>
					<p>নামাজ, কুরআন তিলাওয়াত, জিকির এবং প্রতিদিনের আমল—সবকিছুর অগ্রগতি এক জায়গায় ট্র্যাক করুন।</p>
				</div>
				<ul className="features">
					<li><FeatureIcon name="salah" />পাঁচ ওয়াক্ত নামাজের হিসাব</li>
					<li><FeatureIcon name="quran" />কুরআন পড়া ও খতমের অগ্রগতি</li>
					<li><FeatureIcon name="fasting" />রোজার ক্যালেন্ডার</li>
					<li><FeatureIcon name="zikr" />ডিজিটাল তাসবিহ</li>
					<li><FeatureIcon name="habit" />নিজের অভ্যাস যোগ করুন</li>
					<li><FeatureIcon name="stats" />রমজানের পরিসংখ্যান</li>
				</ul>
				<div className="preview" aria-label="ড্যাশবোর্ডের নমুনা">
					<div className="row" style={{ justifyContent: "space-between" }}>
						<b>আজকের অগ্রগতি</b>
						<span style={{ fontSize: "0.8rem", color: "#eaf5ef" }}>নমুনা</span>
					</div>
					<div className="bar"><span style={{ width: "70%" }} /></div>
					<div className="row" style={{ gap: 6 }}>
						{["ফজর", "যোহর", "আসর", "মাগরিব", "এশা"].map((p, i) => (
							<span key={p} className="chip" style={{ background: i < 3 ? "#8bcbb1" : "transparent", color: i < 3 ? "#0b4a3c" : "#eaf5ef", borderColor: "rgba(255,255,255,.3)" }}>{p}</span>
						))}
					</div>
				</div>
				<div className="price-box">
					<b>সাবস্ক্রিপশন:</b>{" "}
					{priceLabel}
					<p className="eligibility" style={{ marginTop: 6 }}>
						{SUBSCRIPTION.eligibilityBn}
						<br />
						<span lang="en">{SUBSCRIPTION.eligibilityEn}</span>
					</p>
				</div>
			</section>
			<section className="landing-right">
				<LoginCard onAuthed={onAuthed} />
			</section>
		</main>
	);
}