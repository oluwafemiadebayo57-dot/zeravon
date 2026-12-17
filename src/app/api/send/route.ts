// src/app/api/send/route.ts
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error("RESEND_API_KEY is not set");
    return NextResponse.json(
      { error: 'Email service is not configured.' },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  try {
    const { to, subject, html } = await req.json();

    // Ensure 'to' is always an array
    const recipients = Array.isArray(to) ? to : [to];

    const { data, error } = await resend.emails.send({
      // Updated to use your custom domain email
      from: 'Zeravon <info@zeravon.org>',
      to: recipients,
      subject: subject,
      html: html,
    });

    if (error) {
      console.error("Resend API Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Server Error in /api/send:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}