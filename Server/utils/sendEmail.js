import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendApprovalEmail = async (toList, user, link) => {
  await transporter.sendMail({
    from: `"MK Invoice" <${process.env.EMAIL_USER}>`,
    to: toList.join(","),
    subject: `Login approval request: ${user.name}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px">
        <h2>Login approval required</h2>
        <p><b>${user.name}</b> (${user.email}) is trying to log in to MK Invoice.</p>
        <p>Request is valid for 10 minutes. The first decision is final.</p>
        <a href="${link}"
           style="display:inline-block;padding:12px 24px;background:#1a73e8;
                  color:#fff;text-decoration:none;border-radius:6px">
          Review request
        </a>
      </div>
    `,
  });
};