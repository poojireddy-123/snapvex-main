# Supabase Authentication Configuration Guide

To ensure that the email verification flow works correctly, please follow these steps in your Supabase Dashboard.

## 1. Enable Email Confirmation
1. Go to **Authentication** → **Providers** → **Email**.
2. Toggle **ON** the "Confirm email" switch.
3. Click **Save**.

## 2. Obtain Service Role Key (CRITICAL for Relay)
The **Snapvex Relay** requires the Admin key to generate links when Supabase's internal SMTP fails.
1. Go to **Project Settings** → **API**.
2. Look for the **`service_role`** (secret) key. Click "Reveal" and copy it.
3. Paste it into your `.env` file as `SUPABASE_SERVICE_ROLE_KEY`.

## 3. Configure Site and Redirect URLs
1. Go to **Authentication** → **URL Configuration**.
2. **Site URL**: Enter your production domain (e.g., `https://snapvex.studio`).
3. **Redirect URLs**: Add the following URLs:
   - `http://localhost:3000/**`
   - `https://yourdomain.com/**`
   - `http://localhost:3000/auth/callback`

## 3. Set Up Custom SMTP (Recommended)
By default, Supabase has a low rate limit for emails. For production, connect a provider like **Resend**.
1. Go to **Project Settings** → **Auth**.
2. Scroll to **SMTP Settings**.
3. Toggle **ON** "Enable Custom SMTP".
4. Enter your credentials (e.g., from Resend.com):
   - **Sender email**: `onboarding@resend.dev` (or your domain)
   - **Host**: `smtp.resend.com`
   - **Port**: `587`
   - **User**: `resend`
   - **Pass**: Your API Key.

## 4. Verify Email Templates
1. Go to **Authentication** → **Email Templates**.
2. Ensure **Confirm signup** is enabled.
3. (Optional) Customize the appearance to match the SnapveX brand.

> [!IMPORTANT]
> If you are testing on `localhost`, ensure your `Site URL` or `Redirect URLs` include the local address so Supabase can send the user back to the app after they click the verification link.
