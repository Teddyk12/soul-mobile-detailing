import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialize Resend only if API key is available
const resendApiKey = process.env.RESEND_API_KEY || '';
const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Sender address. Resend's test sender (onboarding@resend.dev) can ONLY deliver to the
// email address that owns the Resend account. After verifying soulmobiledetailingllc.com
// in Resend, set RESEND_FROM_EMAIL in Vercel, e.g. "bookings@soulmobiledetailingllc.com".
const fromAddress = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const fromHeader = `Soul Mobile Detailing <${fromAddress}>`;
const usingTestSender = fromAddress.endsWith('@resend.dev');

export async function POST(req: NextRequest) {
  // Check if Resend is configured
  if (!resend || !resendApiKey) {
    console.error('Resend API key not configured');
    return NextResponse.json({
      success: false,
      error: 'Email service not configured. Please add RESEND_API_KEY to environment variables.'
    }, { status: 503 });
  }

  try {
    const booking = await req.json();

    const businessEmail = 'soulmobiledetailingllc@gmail.com';

    // Customer confirmation email
    const customerEmailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #ffffff; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
    .details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .detail-row { margin: 10px 0; }
    .label { font-weight: bold; color: #667eea; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Booking Confirmation</h1>
      <p>Soul Mobile Detailing LLC</p>
    </div>
    <div class="content">
      <p>Dear ${booking.name},</p>
      <p>Thank you for booking with Soul Mobile Detailing LLC! We have received your booking request and will contact you shortly to confirm your appointment.</p>

      <div class="details">
        <h3 style="margin-top: 0; color: #667eea;">Booking Details</h3>
        <div class="detail-row"><span class="label">Service:</span> ${booking.service}</div>
        <div class="detail-row"><span class="label">Date:</span> ${booking.date}</div>
        <div class="detail-row"><span class="label">Time:</span> ${booking.time}</div>
        <div class="detail-row"><span class="label">Address:</span> ${booking.address}</div>
        <div class="detail-row"><span class="label">Vehicle Type:</span> ${booking.vehicleType}</div>
        ${booking.notes ? `<div class="detail-row"><span class="label">Notes:</span> ${booking.notes}</div>` : ''}
      </div>

      <p><strong>What's Next?</strong></p>
      <p>Our team will reach out to you at ${booking.phone} or ${booking.email} within 24 hours to confirm your appointment details.</p>

      <p>If you have any questions in the meantime, feel free to contact us at ${businessEmail}.</p>

      <p>We look forward to making your vehicle shine!</p>
    </div>
    <div class="footer">
      <p><strong>Soul Mobile Detailing LLC</strong></p>
      <p>Email: ${businessEmail}</p>
      <p>This is an automated confirmation email.</p>
    </div>
  </div>
</body>
</html>
    `;

    // Business notification email
    const businessEmailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #ffffff; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
    .details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .detail-row { margin: 10px 0; }
    .label { font-weight: bold; color: #667eea; }
    .urgent { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 New Booking Request</h1>
      <p>Soul Mobile Detailing LLC</p>
    </div>
    <div class="content">
      <div class="urgent">
        <strong>Action Required:</strong> A new customer has requested a detailing service. Please contact them to confirm.
      </div>

      <div class="details">
        <h3 style="margin-top: 0; color: #667eea;">Customer Information</h3>
        <div class="detail-row"><span class="label">Name:</span> ${booking.name}</div>
        <div class="detail-row"><span class="label">Phone:</span> ${booking.phone}</div>
        <div class="detail-row"><span class="label">Email:</span> ${booking.email}</div>
        <div class="detail-row"><span class="label">Address:</span> ${booking.address}</div>
      </div>

      <div class="details">
        <h3 style="margin-top: 0; color: #667eea;">Service Details</h3>
        <div class="detail-row"><span class="label">Service Requested:</span> ${booking.service}</div>
        <div class="detail-row"><span class="label">Vehicle Type:</span> ${booking.vehicleType}</div>
        <div class="detail-row"><span class="label">Preferred Date:</span> ${booking.date}</div>
        <div class="detail-row"><span class="label">Preferred Time:</span> ${booking.time}</div>
        ${booking.notes ? `<div class="detail-row"><span class="label">Additional Notes:</span> ${booking.notes}</div>` : ''}
      </div>

      <p><strong>Next Steps:</strong></p>
      <ol>
        <li>Contact the customer at ${booking.phone} to confirm the appointment</li>
        <li>Verify the service address and any specific requirements</li>
        <li>Update the booking status in the admin panel</li>
      </ol>
    </div>
  </div>
</body>
</html>
    `;

    // 1) Business notification FIRST - the owner must always hear about a new booking,
    //    even if the customer's confirmation can't be delivered.
    console.log('[EMAIL] Sending business notification to:', businessEmail, 'from:', fromAddress);
    const businessEmailResponse = await resend.emails.send({
      from: fromHeader,
      to: businessEmail,
      ...(booking.email ? { replyTo: booking.email } : {}),
      subject: `🚗 New Booking: ${booking.service} - ${booking.date} at ${booking.time}`,
      html: businessEmailHtml,
    });

    if (businessEmailResponse.error) {
      console.error('[EMAIL] Business email error:', businessEmailResponse.error);
    } else {
      console.log('[EMAIL] Business email sent successfully:', businessEmailResponse.data?.id);
    }

    // 2) Customer confirmation (email is optional on the booking form)
    let customerEmailId: string | undefined;
    let customerError: string | undefined;

    if (booking.email) {
      console.log('[EMAIL] Sending customer confirmation to:', booking.email);
      const customerEmail = await resend.emails.send({
        from: fromHeader,
        to: booking.email,
        replyTo: businessEmail,
        subject: 'Booking Confirmation - Soul Mobile Detailing LLC',
        html: customerEmailHtml,
      });

      if (customerEmail.error) {
        console.error('[EMAIL] Customer email error:', customerEmail.error);
        customerError = customerEmail.error.message;
        if (usingTestSender) {
          console.error(
            '[EMAIL] Using Resend test sender (onboarding@resend.dev), which can only send to the Resend account owner. ' +
            'Verify soulmobiledetailingllc.com at resend.com/domains and set RESEND_FROM_EMAIL in Vercel.'
          );
        }
      } else {
        customerEmailId = customerEmail.data?.id;
        console.log('[EMAIL] Customer email sent successfully:', customerEmailId);
      }
    } else {
      console.log('[EMAIL] No customer email provided - skipping confirmation email');
    }

    const businessOk = !businessEmailResponse.error;
    const customerOk = !booking.email || !customerError;

    if (customerOk && (businessOk || customerEmailId)) {
      return NextResponse.json({
        success: true,
        customerEmailSent: Boolean(customerEmailId),
        customerEmailId,
        businessEmailId: businessEmailResponse.data?.id
      });
    }

    return NextResponse.json({
      success: false,
      businessNotified: businessOk,
      error: 'the confirmation email could not be delivered',
      details: customerError || businessEmailResponse.error?.message
    }, { status: 502 });
  } catch (error) {
    console.error('[EMAIL] Email sending error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send emails'
    }, { status: 500 });
  }
}
