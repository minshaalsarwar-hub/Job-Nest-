const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    throw new Error(
      'GMAIL_USER or GMAIL_APP_PASSWORD missing in server/.env\n' +
      'Setup guide:\n' +
      '  1. Go to https://myaccount.google.com/security\n' +
      '  2. Enable 2-Step Verification\n' +
      '  3. Go to https://myaccount.google.com/apppasswords\n' +
      '  4. Create app password for "JobNest"\n' +
      '  5. Paste the 16-char password into GMAIL_APP_PASSWORD in server/.env'
    );
  }

  if (process.env.GMAIL_APP_PASSWORD === 'your_16_char_app_password_here') {
    throw new Error(
      'GMAIL_APP_PASSWORD is still the placeholder value!\n' +
      'Please replace it with your real Gmail App Password in server/.env\n' +
      'Guide: https://myaccount.google.com/apppasswords'
    );
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, '') // strip any accidental spaces
    },
    tls: { rejectUnauthorized: false }
  });

  return transporter;
};

// Generate a random 5-digit code
const generateCode = () =>
  Math.floor(10000 + Math.random() * 90000).toString();

// Test SMTP connection (called on server start)
const testMailConnection = async () => {
  try {
    if (
      !process.env.GMAIL_APP_PASSWORD ||
      process.env.GMAIL_APP_PASSWORD === 'your_16_char_app_password_here'
    ) {
      console.log('⚠️  Email: GMAIL_APP_PASSWORD not set — email verification disabled');
      return false;
    }
    const t = getTransporter();
    await t.verify();
    console.log('✅ Email: Gmail SMTP connected →', process.env.GMAIL_USER);
    return true;
  } catch (err) {
    console.error('❌ Email SMTP error:', err.message);
    console.error('   Check GMAIL_USER and GMAIL_APP_PASSWORD in server/.env');
    return false;
  }
};

// Beautiful HTML verification email
const sendVerificationEmail = async (toEmail, code, userName = '') => {
  const transport = getTransporter();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f7fa;color:#1a1d23}
    .wrap{max-width:540px;margin:40px auto;padding:0 16px}
    .card{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.09)}
    .hdr{background:#2563eb;padding:28px 36px;text-align:center}
    .hdr h1{color:#fff;font-size:22px;font-weight:800;letter-spacing:-0.5px}
    .hdr p{color:rgba(255,255,255,0.8);font-size:13px;margin-top:4px}
    .body{padding:36px}
    .greet{font-size:16px;margin-bottom:10px}
    .desc{font-size:14px;color:#475569;line-height:1.7;margin-bottom:28px}
    .box{background:#eff6ff;border:2px dashed #2563eb;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px}
    .lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#2563eb;margin-bottom:10px}
    .code{font-size:52px;font-weight:900;letter-spacing:14px;color:#2563eb;font-family:'Courier New',monospace}
    .exp{font-size:12px;color:#94a3b8;margin-top:8px}
    .warn{background:#fefce8;border-left:4px solid #d97706;padding:12px 16px;border-radius:0 8px 8px 0;font-size:13px;color:#92400e;margin-bottom:20px}
    .note{font-size:13px;color:#64748b}
    .ftr{background:#f8fafc;padding:20px 36px;text-align:center;border-top:1px solid #e2e8f0}
    .ftr p{font-size:12px;color:#94a3b8;line-height:1.6}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="hdr">
        <h1>JobNest</h1>
        <p>Global Job Portal — Email Verification</p>
      </div>
      <div class="body">
        <p class="greet">Hello${userName ? ' ' + userName : ''}!</p>
        <p class="desc">
          Thank you for registering on <strong>JobNest</strong>.
          Enter the 5-digit code below to verify your email address and complete registration.
        </p>
        <div class="box">
          <div class="lbl">Your Verification Code</div>
          <div class="code">${code}</div>
          <div class="exp">⏱ Expires in <strong>10 minutes</strong> &nbsp;·&nbsp; Max 5 attempts</div>
        </div>
        <div class="warn">
          <strong>Did not request this?</strong>
          Ignore this email — no account has been created.
        </div>
        <p class="note">This code is single-use and expires automatically. Never share it with anyone.</p>
      </div>
      <div class="ftr">
        <p><strong>JobNest Inc.</strong> — Global Job Portal<br/>Automated email — do not reply.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

  const info = await transport.sendMail({
    from:    process.env.EMAIL_FROM || `"JobNest" <${process.env.GMAIL_USER}>`,
    to:      toEmail,
    subject: `${code} — Your JobNest Verification Code`,
    html
  });

  console.log('📧 Verification email sent to:', toEmail, '| ID:', info.messageId);
  return info;
};

module.exports = { generateCode, sendVerificationEmail, testMailConnection };
