import nodemailer from "nodemailer";

export async function sendOTPEmail(email: string, otp: string) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"OKGS Quiz Portal" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Reset Your Password - OKGS Quiz Portal",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>OKGS OTP Verification</title>
      </head>

      <body style="margin:0; padding:0; background:#f1f3f4; font-family:Arial, Helvetica, sans-serif;">

        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f4; padding:40px 0;">
          <tr>
            <td align="center">

              <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08);">

                <tr>
                  <td align="center" style="padding:40px 40px 20px 40px; background:#ffffff;">

                    <img 
                      src="cid:okgslogo"
                      alt="OKGS Logo"
                      width="90"
                      style="display:block; margin-bottom:20px;"
                    />

                    <h1 style="
                      margin:0;
                      font-size:32px;
                      color:#202124;
                      font-weight:700;
                      letter-spacing:-1px;
                    ">
                      OKGS Quiz Portal
                    </h1>

                    <p style="
                      margin-top:10px;
                      color:#5f6368;
                      font-size:16px;
                      line-height:26px;
                    ">
                      Password Reset Verification
                    </p>

                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 40px 40px 40px;">

                    <p style="
                      font-size:16px;
                      color:#3c4043;
                      line-height:28px;
                      margin:0 0 20px 0;
                    ">
                      Hello,
                    </p>

                    <p style="
                      font-size:16px;
                      color:#5f6368;
                      line-height:28px;
                      margin:0 0 30px 0;
                    ">
                      We received a request to reset your password for your 
                      <strong>OKGS Quiz Portal</strong> account.
                      Use the verification code below to continue.
                    </p>

                    <div style="
                      background:linear-gradient(135deg,#1a73e8,#4285f4);
                      border-radius:20px;
                      padding:35px 20px;
                      text-align:center;
                      margin:35px 0;
                    ">

                      <p style="
                        margin:0;
                        color:#dbeafe;
                        font-size:14px;
                        letter-spacing:2px;
                        text-transform:uppercase;
                      ">
                        Your OTP Code
                      </p>

                      <div style="
                        margin-top:12px;
                        font-size:42px;
                        font-weight:800;
                        letter-spacing:12px;
                        color:#ffffff;
                      ">
                        ${otp}
                      </div>

                    </div>

                    <p style="
                      font-size:14px;
                      color:#5f6368;
                      line-height:24px;
                      margin-top:0;
                    ">
                      This OTP is valid for 
                      <strong>10 minutes</strong>.
                    </p>

                    <p style="
                      font-size:14px;
                      color:#5f6368;
                      line-height:24px;
                    ">
                      If you didn’t request a password reset, you can safely ignore this email.
                    </p>

                  </td>
                </tr>

                <tr>
                  <td style="
                    padding:30px 40px;
                    background:#f8f9fa;
                    text-align:center;
                    border-top:1px solid #e8eaed;
                  ">

                    <p style="
                      margin:0;
                      font-size:13px;
                      color:#80868b;
                      line-height:22px;
                    ">
                      © ${new Date().getFullYear()} Omar Kinder Garten School (OKGS)
                    </p>

                    <p style="
                      margin:8px 0 0 0;
                      font-size:12px;
                      color:#9aa0a6;
                    ">
                      Secure Authentication System
                    </p>

                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>

      </body>
      </html>
    `,
    // লোগোটিকে টেমপ্লেটের সাথে লিঙ্ক করার জন্য attachments অ্যারে
    attachments: [
      {
        filename: "logo.png",
        path: "https://omarkgschool.com/backend/public/assets/upload_images/logo/429756_911278.png",
        cid: "okgslogo", // এই নামটাই HTML এর ভেতরে src="cid:okgslogo" হিসেবে কাজ করবে
      },
    ],
  };

  await transporter.sendMail(mailOptions);
}