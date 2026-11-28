import "server-only";

import { emailConfig, getResend } from "@/lib/resend";
import { submissionHash } from "@/lib/public-form";
import {
	escapeHtml,
	formatCurrency,
	formatDonationFrequency,
} from "@/lib/email-format";

export async function sendDonationReceipt({
	donorEmail,
	donorName,
	amount,
	currency,
	donationId,
	date,
	frequency = "one-time",
	programName,
	deliveryKey,
	testRecipient,
}: {
	donorEmail: string;
	donorName: string;
	amount: number;
	currency: string;
	donationId: string;
	date: string;
	frequency?: "one-time" | "monthly";
	programName?: string;
	deliveryKey: string;
	testRecipient?: string;
}) {
	try {
		const { from, key } = emailConfig(testRecipient);
		const resend = getResend(key);
		const safeDonorName = escapeHtml(donorName);
		const safeDonationId = escapeHtml(donationId);
		const safeDate = escapeHtml(date);
		const safeFrequency = escapeHtml(formatDonationFrequency(frequency));
		const safeAmount = formatCurrency(currency, amount);
		const safeProgramName = programName ? escapeHtml(programName) : "";
		const safeSubjectDonationId = donationId.replace(/[\r\n]/g, " ");
		const { data, error } = await resend.emails.send({
			from,
			to: [testRecipient ?? donorEmail],
			subject: `${testRecipient ? "[Stripe test] " : ""}Thank you for your donation - Receipt #${safeSubjectDonationId}`,
			html: `
        <h2>Thank you, ${safeDonorName}!</h2>
        <p>We have received your generous ${safeFrequency.toLowerCase()} of <strong>${safeAmount}</strong>.</p>
        ${safeProgramName ? `<p><strong>Program designation:</strong> ${safeProgramName}</p>` : ""}
        <p><strong>Donation ID:</strong> ${safeDonationId}<br/>
        <strong>Date:</strong> ${safeDate}</p>
        <p>Beacon of Blessings Charity Initiative is registered in Nigeria. Please consult your local tax adviser about whether this gift is deductible in your jurisdiction.</p>
        <p>Your contribution is making a real difference in the lives of children in Nigeria. God bless you.</p>
        <p>With gratitude,<br/>Beacon of Blessings Charity Initiative</p>
      `,
		}, { idempotencyKey: `donation-receipt/${deliveryKey}` });

		if (error || !data?.id) {
			console.error("[sendDonationReceipt]", error?.name ?? "missing message ID");
			return { success: false };
		}

		return { success: true };
	} catch {
		console.error("[sendDonationReceipt] could not send");
		return { success: false };
	}
}

export async function sendDonationNotification({
	donorName,
	donorEmail,
	amount,
	currency,
	donationId,
	date,
	frequency = "one-time",
	programName,
	deliveryKey,
	testRecipient,
}: {
	donorName: string;
	donorEmail: string;
	amount: number;
	currency: string;
	donationId: string;
	date: string;
	frequency?: "one-time" | "monthly";
	programName?: string;
	deliveryKey: string;
	testRecipient?: string;
}) {
	try {
		const { from, key, recipient } = emailConfig(testRecipient);
		const resend = getResend(key);
		const safeDonorName = escapeHtml(donorName);
		const safeDonorEmail = escapeHtml(donorEmail);
		const safeDonationId = escapeHtml(donationId);
		const safeDate = escapeHtml(date);
		const safeFrequency = escapeHtml(formatDonationFrequency(frequency));
		const safeAmount = formatCurrency(currency, amount);
		const safeProgramName = programName ? escapeHtml(programName) : "";
		const safeSubjectCurrency = currency.toUpperCase().replace(/[\r\n]/g, " ");
		const safeSubjectDonorName = donorName.replace(/[\r\n]/g, " ");
		const { data, error } = await resend.emails.send({
			from,
			to: [recipient],
			subject: `${testRecipient ? "[Stripe test] " : ""}New Donation: ${safeSubjectCurrency} ${amount.toFixed(2)} from ${safeSubjectDonorName}`,
			html: `
        <h2>New Donation Received</h2>
        <p><strong>Donor:</strong> ${safeDonorName} (${safeDonorEmail})</p>
        <p><strong>Type:</strong> ${safeFrequency}</p>
        ${safeProgramName ? `<p><strong>Program:</strong> ${safeProgramName}</p>` : ""}
        <p><strong>Amount:</strong> ${safeAmount}</p>
        <p><strong>Donation ID:</strong> ${safeDonationId}</p>
        <p><strong>Date:</strong> ${safeDate}</p>
      `,
		}, { idempotencyKey: `donation-notification/${deliveryKey}` });

		if (error || !data?.id) {
			console.error("[sendDonationNotification]", error?.name ?? "missing message ID");
			return { success: false };
		}

		return { success: true };
	} catch {
		console.error("[sendDonationNotification] could not send");
		return { success: false };
	}
}

export async function sendContactNotification({
	senderName,
	senderEmail,
	subject,
	message,
}: {
	senderName: string;
	senderEmail: string;
	subject: string;
	message: string;
}) {
	try {
		const { from, key, recipient } = emailConfig();
		const resend = getResend(key);
		const safeSenderName = escapeHtml(senderName);
		const safeSenderEmail = escapeHtml(senderEmail);
		const safeSubject = escapeHtml(subject);
		const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
		const safeEmailSubject = subject.replace(/[\r\n]/g, " ");
		const { data, error } = await resend.emails.send({
			from,
			to: [recipient],
			replyTo: senderEmail,
			subject: `Contact Form: ${safeEmailSubject}`,
			html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>From:</strong> ${safeSenderName} (${safeSenderEmail})</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <hr/>
        <p>${safeMessage}</p>
      `,
		}, { idempotencyKey: `contact/${submissionHash([senderName, senderEmail, subject, message])}` });

		if (error || !data?.id) {
			console.error("[sendContactNotification]", error?.name ?? "missing message ID");
			return { success: false };
		}

		return { success: true };
	} catch {
		console.error("[sendContactNotification] could not send");
		return { success: false };
	}
}
