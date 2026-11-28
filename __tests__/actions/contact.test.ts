import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendContactNotification } from "@/lib/emails";
import { allowSubmission } from "@/lib/public-form";
import { contactFormEnabled } from "@/lib/resend";

// Mock the emails module so no real Resend calls are made.
vi.mock("@/lib/emails", () => ({
	sendContactNotification: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("@/lib/resend", () => ({ contactFormEnabled: vi.fn() }));
vi.mock("@/lib/public-form", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/public-form")>(),
	allowSubmission: vi.fn(),
}));

// Dynamic import after mock registration so the mocked module is used.
async function getAction() {
	const mod = await import("@/app/actions/contact");
	return mod.submitContactForm;
}

function makeFormData(fields: Record<string, string>): FormData {
	const fd = new FormData();
	for (const [key, value] of Object.entries(fields)) {
		fd.append(key, value);
	}
	return fd;
}

const validFields = {
	name: "Jane Doe",
	email: "jane@example.com",
	subject: "Hello",
	message: "This is a test message.",
};

describe("submitContactForm()", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(contactFormEnabled).mockReturnValue(true);
		vi.mocked(allowSubmission).mockResolvedValue(true);
	});
	it("returns error when name field is missing", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, name: "" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("All fields are required.");
	});

	it("returns error when email field is missing", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, email: "" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("All fields are required.");
	});

	it("returns error when subject field is missing", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, subject: "" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("All fields are required.");
	});

	it("returns error when message field is missing", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, message: "" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("All fields are required.");
	});

	it("returns error for an invalid email address", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, email: "not-an-email" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("Invalid email address.");
	});

	it("returns error for email missing domain extension", async () => {
		const submitContactForm = await getAction();
		const fd = makeFormData({ ...validFields, email: "user@nodomain" });
		const result = await submitContactForm(fd);

		expect(result.success).toBe(false);
		expect(result.error).toBe("Invalid email address.");
	});

	it("returns success when all fields are valid and sendContactNotification succeeds", async () => {
		vi.mocked(sendContactNotification).mockResolvedValueOnce({ success: true });

		const submitContactForm = await getAction();
		const fd = makeFormData(validFields);
		const result = await submitContactForm(fd);

		expect(result.success).toBe(true);
		expect(result.error).toBeUndefined();
	});

	it("reports an unconfirmed send when Resend fails", async () => {
		vi.mocked(sendContactNotification).mockResolvedValueOnce({
			success: false,
		});

		const submitContactForm = await getAction();
		const fd = makeFormData(validFields);
		const result = await submitContactForm(fd);

		expect(result).toEqual({ success: false, error: expect.stringContaining("couldn't confirm") });
	});

	it("calls sendContactNotification with the correct payload", async () => {
		vi.mocked(sendContactNotification).mockResolvedValueOnce({ success: true });

		const submitContactForm = await getAction();
		const fd = makeFormData(validFields);
		await submitContactForm(fd);

		expect(sendContactNotification).toHaveBeenCalledWith({
			senderName: validFields.name,
			senderEmail: validFields.email,
			subject: validFields.subject,
			message: validFields.message,
		});
	});

	it("does not send when disabled, over limit, or filled by a bot", async () => {
		const submit = await getAction();
		vi.mocked(contactFormEnabled).mockReturnValueOnce(false);
		expect((await submit(makeFormData(validFields))).success).toBe(false);
		vi.mocked(allowSubmission).mockResolvedValueOnce(false);
		expect((await submit(makeFormData(validFields))).success).toBe(false);
		expect((await submit(makeFormData({ ...validFields, website: "spam" }))).success).toBe(false);
		expect(sendContactNotification).not.toHaveBeenCalled();
	});

	it("rejects oversized, duplicate and file fields", async () => {
		const submit = await getAction();
		const oversized = makeFormData({ ...validFields, message: "x".repeat(5_001) });
		const duplicate = makeFormData(validFields);
		duplicate.append("subject", "other subject");
		const file = makeFormData(validFields);
		file.set("name", new File(["not a name"], "name.txt"));
		for (const form of [oversized, duplicate, file]) {
			expect((await submit(form)).success).toBe(false);
		}
		expect(sendContactNotification).not.toHaveBeenCalled();
	});
});
