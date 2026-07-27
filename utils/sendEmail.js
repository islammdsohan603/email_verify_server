import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // App Password (Gmail এর ক্ষেত্রে)
  },
});

export const sendOTP = async (email, otp) => {
  const mailOptions = {
    from: `"Verification" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'আপনার অ্যাকাউন্ট ভেরিফিকেশন কোড',
    html: `<h3>আপনার ভেরিফিকেশন কোড হলো: <b style="color: #4F46E5;">${otp}</b></h3>
           <p>এই কোডটি পরবর্তী ১০ মিনিটের জন্য কার্যকর থাকবে।</p>`,
  };

  await transporter.sendMail(mailOptions);
};