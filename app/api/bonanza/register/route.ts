import { NextResponse } from 'next/server';
import mongoose, { Schema } from 'mongoose';
import { Resend } from 'resend';

const MONGODB_URI = process.env.MONGODB_URI || process.env.NEXT_PUBLIC_MONGODB_URI || '';

const WaitlistSchema = new Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true, index: true },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  avatarUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local', index: true },
  googleId: { type: String, trim: true, maxlength: 255, default: '', select: false, index: true, sparse: true },
  registrationSource: { type: String, default: 'bonanza_campaign', immutable: true },
  waitlistStatus: { type: String, enum: ['New', 'Contacted', 'Early Community Member', 'Launch Notified'], default: 'New' },
  welcomeEmailStatus: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
  welcomeEmailSentAt: { type: Date, default: null },
  welcomeEmailProvider: { type: String, default: 'resend' },
  welcomeEmailMessageId: { type: String, default: '' },
  welcomeEmailError: { type: String, default: '' },
  welcomeEmailAttempts: { type: Number, default: 0 },
  registeredAt: { type: Date, default: Date.now, index: true },
  existingFields: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true, collection: 'bonanza_waitlist' });

const BonanzaWaitlist = mongoose.models.BonanzaWaitlist || mongoose.model('BonanzaWaitlist', WaitlistSchema);

async function connect() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if (mongoose.connection.readyState !== 1) await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || body.name || '').trim().replace(/\s+/g, ' ');
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || body.phoneNumber || '').trim();

    if (!fullName || fullName.length > 120) return NextResponse.json({ success: false, error: 'Please enter your full name.' }, { status: 400 });
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ success: false, error: 'Please enter a valid email address.' }, { status: 400 });

    await connect();
    let record;
    try {
      record = await BonanzaWaitlist.create({
        fullName,
        email,
        phone,
        registrationSource: 'bonanza_campaign',
        existingFields: Object.fromEntries(Object.entries(body).filter(([key]) => !['fullName', 'name', 'email', 'phone', 'phoneNumber'].includes(key)).slice(0, 50)),
      });
    } catch (error: any) {
      if (error?.code === 11000) return NextResponse.json({ success: true, duplicate: true, message: 'You’re already on the Koombo list! Stay tuned for exciting updates.' });
      throw error;
    }

    record.welcomeEmailAttempts = 1;
    try {
      if (!process.env.RESEND_API_KEY) throw new Error('Missing Resend API configuration');
      if (!process.env.RESEND_GENERAL_WELCOME_TEMPLATE_ID) throw new Error('Missing RESEND_GENERAL_WELCOME_TEMPLATE_ID');
      const resend = new Resend(process.env.RESEND_API_KEY);
      const firstName = fullName.split(/\s+/)[0] || 'there';
      const result = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'Koombo Team <support@koomboapp.com>',
        to: [email],
        template: {
          id: process.env.RESEND_GENERAL_WELCOME_TEMPLATE_ID,
          variables: { FIRST_NAME: firstName, EMAIL: email },
        },
        headers: { 'Idempotency-Key': `general-welcome-${record._id}` },
      });
      if (result.error) throw new Error(result.error.message || 'Resend delivery failed');
      record.welcomeEmailStatus = 'sent';
      record.welcomeEmailSentAt = new Date();
      record.welcomeEmailMessageId = result.data?.id || '';
      record.welcomeEmailError = '';
    } catch (error) {
      record.welcomeEmailStatus = 'failed';
      record.welcomeEmailError = error instanceof Error ? error.message : 'Email delivery failed';
    }
    await record.save();

    return NextResponse.json({
      success: true,
      duplicate: false,
      emailStatus: record.welcomeEmailStatus,
      message: 'You’re officially on the Koombo list! 💜\n\nThank you for joining the Koombo Bonanza. Koombo is getting ready to introduce a new way to discover, connect and shop. You’re now part of our growing early community.\n\nKeep an eye on your inbox for updates!',
    }, { status: 201 });
  } catch (error) {
    console.error('[bonanza/register]', error);
    return NextResponse.json({ success: false, error: 'We could not save your registration. Please try again.' }, { status: 500 });
  }
}
