import { Card, Logo } from "../components/ui";

export function Gate({
	phase,
	status,
	message,
	onRetry,
	onLogout,
}: {
	phase: "checking" | "inactive" | "error";
	status?: string;
	message?: string;
	onRetry: () => void;
	onLogout: () => void;
}) {
	return (
		<main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
			<div style={{ maxWidth: 440, width: "100%" }}>
				<Card>
					<div className="stack" style={{ textAlign: "center", justifyItems: "center" }}>
						<Logo size={48} />
						{phase === "checking" && <p role="status">সাবস্ক্রিপশন যাচাই হচ্ছে…</p>}
						{phase === "inactive" && (
							<>
								<h2 style={{ justifyContent: "center", margin: 0 }}>
									{/PENDING/i.test(status ?? "") ? "সাবস্ক্রিপশন প্রক্রিয়াধীন" : "সাবস্ক্রিপশন সক্রিয় নয়"}
								</h2>
								<p className="muted">
									{status === "UNREGISTERED"
										? "এই নম্বরে সাবস্ক্রিপশন নেই বা বাতিল হয়েছে। সাবস্ক্রিপশন নিলে আবার যাচাই করুন।"
										: /PENDING/i.test(status ?? "")
											? "সাবস্ক্রিপশনের চার্জ প্রক্রিয়াধীন। কিছুক্ষণ পর আবার যাচাই করুন।"
											: `সাবস্ক্রিপশনের বর্তমান অবস্থা: ${status ?? "অজানা"}। এই অবস্থায় প্রবেশ করা যাবে না।`}
								</p>
							</>
						)}
						{phase === "error" && <p className="error" role="alert">{message}</p>}
						{phase !== "checking" && (
							<div className="row" style={{ justifyContent: "center" }}>
								<button className="btn btn-primary" onClick={onRetry}>আবার যাচাই করুন</button>
								<button className="btn" onClick={onLogout}>লগআউট</button>
							</div>
						)}
					</div>
				</Card>
			</div>
		</main>
	);
}
