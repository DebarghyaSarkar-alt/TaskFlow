const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (email, otp) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "TaskFlow <onboarding@resend.dev>",
      to: email,
      subject: "TaskFlow OTP",
      html: `
        <h2>TaskFlow Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
      `,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log("Email sent successfully:", data.id);
  } catch (error) {
    console.log("Email sending failed:", error.message);
    throw error;
  }
};

module.exports = sendEmail;