interface Email {
  to: string;
  subject: string;
  text: string;
}

//! Send through the real email provider instead of logging to the console
export async function sendEmail(email: Email) {
  console.log(`[email] To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n`);
}
