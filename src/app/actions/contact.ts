"use server";

import { sendContactNotification } from "@/lib/emails";
import { allowSubmission, formText, isEmailAddress } from "@/lib/public-form";
import { contactFormEnabled } from "@/lib/resend";

interface ContactResult {
  success: boolean;
  error?: string;
}

export async function submitContactForm(
  formData: FormData,
): Promise<ContactResult> {
  if (!contactFormEnabled()) {
    return { success: false, error: "The contact form is currently unavailable." };
  }

  const name = formText(formData, "name", 120);
  const email = formText(formData, "email", 254);
  const subject = formText(formData, "subject", 160);
  const message = formText(formData, "message", 5_000);
  if ([name, email, subject, message].includes(null)) {
    return { success: false, error: "Check the length and format of each field." };
  }

  if (!name || !email || !subject || !message) {
    return { success: false, error: "All fields are required." };
  }

  if (!isEmailAddress(email)) {
    return { success: false, error: "Invalid email address." };
  }

  if (formText(formData, "website", 200) !== "" ||
    /\p{Cc}/u.test(name + subject)) {
    return { success: false, error: "This message could not be submitted." };
  }
  if (!await allowSubmission("contact")) {
    return { success: false, error: "Too many attempts. Please try again later." };
  }

  const result = await sendContactNotification({
    senderName: name,
    senderEmail: email,
    subject,
    message: message.replace(/\r\n?/g, "\n"),
  });

  if (!result.success) {
    return {
      success: false,
      error: "We couldn't confirm your message was sent. Please try again.",
    };
  }
  return { success: true };
}
