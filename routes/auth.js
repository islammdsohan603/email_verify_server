import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js'; // .js যোগ করা হয়েছে
import { sendOTP } from '../utils/sendEmail.js'; // .js যোগ করা হয়েছে

const router = express.Router();

// ১. সাইনআপ এপিআই (Sign up & send OTP)
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'ইমেলটি ইতিপূর্বে ব্যবহৃত হয়েছে' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // ৬ ডিজিটের OTP

    const user = new User({
      name,
      email,
      password: hashedPassword,
      otp,
      otpExpires: Date.now() + 10 * 60 * 1000, // ১০ মিনিট
    });

    await user.save();
    await sendOTP(email, otp);

    res.status(201).json({ message: 'সাইনআপ সফল! ইমেলে ওটিপি পাঠানো হয়েছে।' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'সার্ভার সমস্যা হয়েছে' });
  }
});

// ২. ওটিপি ভেরিফাই এপিআই (Verify OTP)
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'ইউজার পাওয়া যায়নি' });

    if (user.isVerified) return res.status(400).json({ message: 'অ্যাকাউন্ট ইতিমধ্যেই ভেরিফাইড' });

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'ভুল বা মেয়াদোত্তীর্ণ ওটিপি!' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'ভেরিফিকেশন সফল হয়েছে!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'সার্ভার সমস্যা হয়েছে' });
  }
});

// ৩. লগইন এপিআই (Login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'ইউজার পাওয়া যায়নি' });

    if (!user.isVerified) {
      return res.status(403).json({ message: 'আপনার অ্যাকাউন্ট ভেরিফাইড নয়। আগে ইমেল ভেরিফাই করুন।' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(400).json({ message: 'ভুল পাসওয়ার্ড!' });

    res.status(200).json({ message: 'লগইন সফল হয়েছে!', user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'সার্ভার সমস্যা হয়েছে' });
  }
});

export default router;