export const otpEmailTemplate = (name: string, code: string) => {
  return `
  <div style="font-family: Arial, sans-serif; background:#f7f5e9; padding:20px;">
    
    <div style="max-width:600px; margin:auto; background:white; border-radius:8px; padding:30px; border:1px solid #546512;">
      
      <h2 style="color:#546512; margin-bottom:10px;">
        Kenya Wildlife Service
      </h2>

      <p style="font-size:14px; color:#555;">
        Legal Data Register
      </p>

      <hr style="margin:20px 0;" />

      <p>Dear <strong>${name}</strong>,</p>

      <p>
        Your verification code for accessing the system is:
      </p>

      <div style="
        font-size:28px;
        font-weight:bold;
        letter-spacing:6px;
        text-align:center;
        margin:20px 0;
        color:#546512;
      ">
        ${code}
      </div>

      <p style="font-size:13px; color:#555;">
        This code will expire in 5 minutes. Do not share this code with anyone.
      </p>

      <hr style="margin:20px 0;" />

      <p style="font-size:12px; color:#999;">
        If you did not request this, please ignore this email.
      </p>

      <p style="font-size:12px; color:#999;">
        © ${new Date().getFullYear()} Kenya Wildlife Service
      </p>

    </div>
  </div>
  `
}