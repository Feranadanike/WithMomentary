# 📧 Resend + Supabase Setup Guide

## Step 1: Get Your Resend API Key

1. **Log in to Resend**
   - Go to [resend.com](https://resend.com)
   - Log in to your account

2. **Navigate to API Keys**
   - Click on **API Keys** in the left sidebar
   - Or go directly to: https://resend.com/api-keys

3. **Create New API Key**
   - Click **"Create API Key"** button
   - **Name**: `Supabase SMTP` (or any name you prefer)
   - **Permission**: Leave as default (Full Access)
   - Click **"Add"**

4. **Copy Your API Key**
   - ⚠️ **IMPORTANT**: Copy the API key immediately
   - It starts with `re_` (e.g., `re_1234567890abcdef...`)
   - You won't be able to see it again after closing the modal
   - Save it somewhere safe (password manager, notes, etc.)

---

## Step 2: Configure Supabase SMTP Settings

1. **Open Supabase Dashboard**
   - Go to [supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your project: **uxdhgszfgaxqsjsmitgj**

2. **Navigate to Authentication Settings**
   - Click **Authentication** in the left sidebar
   - Click **Settings** tab
   - Scroll down to find **SMTP Settings** section

3. **Enable Custom SMTP**
   - Toggle **"Enable Custom SMTP"** to ON

4. **Fill in SMTP Details**
   ```
   SMTP Host: smtp.resend.com
   SMTP Port: 587
   SMTP User: resend
   SMTP Password: [Paste your Resend API key here]
   Sender Email: onboarding@resend.dev
   Sender Name: Momentary
   ```

   **Important Notes:**
   - **SMTP Password** = Your Resend API key (the one starting with `re_`)
   - **Sender Email**: Use `onboarding@resend.dev` for testing
   - For production, you'll want to use your own domain (see Step 4)

5. **Save Settings**
   - Click **"Save"** button at the bottom
   - Wait for confirmation message

---

## Step 3: Test Email Configuration

1. **Test SMTP Connection**
   - After saving, Supabase will test the connection
   - You should see a green checkmark if successful
   - If there's an error, double-check your API key

2. **Send Test Email**
   - Go to **Authentication** → **Email Templates**
   - Click on any template (e.g., "Confirm signup")
   - Click **"Send test email"** button
   - Enter your email address
   - Click **"Send"**
   - Check your inbox (and spam folder)

---

## Step 4: Enable Email Confirmation (Optional)

Once SMTP is working:

1. **Go to Authentication Settings**
   - **Authentication** → **Settings** → **Email Auth**

2. **Enable Email Confirmation**
   - Toggle **"Enable email confirmations"** to ON
   - This requires users to verify their email before signing in

3. **Configure Redirect URL**
   - Set **Site URL**: `http://localhost:5173` (for development)
   - For production: `https://yourdomain.com`
   - This is where users are redirected after clicking confirmation link

---

## Step 5: Customize Email Templates (Optional)

1. **Go to Email Templates**
   - **Authentication** → **Email Templates**

2. **Edit Templates**
   - Click on any template to edit
   - Customize the HTML/text
   - Available variables:
     - `{{ .ConfirmationURL }}` - Email confirmation link
     - `{{ .Email }}` - User's email
     - `{{ .Token }}` - Verification token

3. **Example Custom Template**
   ```html
   <h2>Welcome to Momentary! 🎉</h2>
   <p>Hi there!</p>
   <p>Thanks for joining Momentary. We're excited to have you!</p>
   <p>Click the link below to confirm your email address:</p>
   <p><a href="{{ .ConfirmationURL }}">Confirm Email</a></p>
   <p>If you didn't create an account, you can safely ignore this email.</p>
   <p>Best regards,<br>The Momentary Team</p>
   ```

---

## Step 6: Use Your Own Domain (Production)

For production, use your own domain instead of `onboarding@resend.dev`:

1. **Add Domain in Resend**
   - Go to Resend Dashboard → **Domains**
   - Click **"Add Domain"**
   - Enter your domain (e.g., `momentary.app`)

2. **Add DNS Records**
   - Resend will show you DNS records to add
   - Add them to your domain's DNS settings:
     - **SPF Record**: `v=spf1 include:resend.com ~all`
     - **DKIM Record**: (provided by Resend)
     - **DMARC Record**: `v=DMARC1; p=none;`

3. **Verify Domain**
   - Wait 5-10 minutes for DNS propagation
   - Click **"Verify"** in Resend dashboard
   - Once verified, you can use `noreply@yourdomain.com`

4. **Update Supabase Sender Email**
   - Go back to Supabase SMTP settings
   - Change **Sender Email** to: `noreply@yourdomain.com`
   - Save

---

## Troubleshooting

### ❌ "SMTP connection failed"
- **Check**: API key is correct (starts with `re_`)
- **Check**: Port is `587` (not 465)
- **Check**: SMTP User is `resend` (lowercase)

### ❌ "Emails not received"
- Check spam/junk folder
- Verify sender email is correct
- Check Resend dashboard for delivery status
- Make sure domain is verified (if using custom domain)

### ❌ "Rate limit still happening"
- Make sure Custom SMTP is **enabled** (toggle is ON)
- Check you're using the Resend API key, not Supabase default
- Verify settings are saved

### ✅ Success Indicators
- Green checkmark in Supabase SMTP settings
- Test email received in inbox
- No more rate limit errors
- Users receive confirmation emails

---

## Quick Checklist

- [ ] Resend account created
- [ ] API key generated and copied
- [ ] Supabase SMTP configured with Resend
- [ ] Test email sent and received
- [ ] Email confirmation enabled (optional)
- [ ] Email templates customized (optional)
- [ ] Custom domain added (for production)

---

## Next Steps

1. **Test signup flow** - Create a new account and verify email works
2. **Monitor Resend dashboard** - Check email delivery stats
3. **Set up custom domain** - For production branding
4. **Customize templates** - Make emails match your brand

---

## Resend Free Tier Limits

- ✅ **3,000 emails/month** - Free forever
- ✅ **No credit card required**
- ✅ **Unlimited API keys**
- ✅ **Email analytics**
- ✅ **Webhooks**

If you exceed 3,000 emails/month, upgrade to Pro ($20/month for 50,000 emails).


