import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

// Initialize Resend SMTP Transporter
// Credentials provided by user: re_WRnXmKvr_Q3p1tM542DZzrGXvd94tJsV4
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.resend.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "resend",
    pass: process.env.SMTP_PASS,
  },
});

// Initialize Supabase Admin (Required for generateLink)
// We use a getter to avoid crashing on startup if keys are missing
let supabaseAdminInstance: any = null;

function getSupabaseAdmin() {
  if (supabaseAdminInstance) return supabaseAdminInstance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.warn("⚠️ [WARN] Supabase Admin credentials missing. Auth flow will not work.");
    return null;
  }

  try {
    supabaseAdminInstance = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
    return supabaseAdminInstance;
  } catch (err) {
    console.error("❌ [ERROR] Failed to initialize Supabase Admin:", err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Auth server is reachable" });
  });

  // Diagnostic Status endpoint
  app.get("/api/auth/diagnostic-status", async (req, res) => {
    const diagnostics = {
      timestamp: new Date().toISOString(),
      environment: {
        supabase_url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabase_service_role: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        smtp_host: !!process.env.SMTP_HOST || "smtp.resend.com",
        smtp_user: !!process.env.SMTP_USER || "resend",
        smtp_pass: !!process.env.SMTP_PASS,
        node_env: process.env.NODE_ENV || "development"
      },
      smtp_test: {
        status: "pending",
        error: null as string | null
      }
    };

    try {
      await transporter.verify();
      diagnostics.smtp_test.status = "connected";
    } catch (err: any) {
      diagnostics.smtp_test.status = "failed";
      diagnostics.smtp_test.error = err.message;
    }

    res.json(diagnostics);
  });

  // Endpoint to send/resend Verification Email via Relay
  app.post("/api/auth/relay-verification", async (req, res) => {
    const { email, type = "signup" } = req.body;

    console.log(`[AUTH-RELAY] Request for ${email} (Type: ${type})`);

    const admin = getSupabaseAdmin();
    if (!admin) return res.status(500).json({ error: "Supabase Admin (Service Role) key missing in .env" });

    try {
      // Generate the verification link (signup or magiclink)
      let { data, error: linkError } = await admin.auth.admin.generateLink({
        type: type === "signup" ? "signup" : "magiclink",
        email: email,
        options: {
          redirectTo: process.env.NODE_ENV === "production"
            ? "https://snapvex.studio/auth/callback"
            : "http://localhost:3000/auth/callback"
        }
      });

      // Handle cases where signup link fails because user already exists
      if (linkError && linkError.message.includes("already been registered")) {
        console.log(`[AUTH-RELAY] User exists, falling back to magiclink for ${email}`);
        const fallback = await admin.auth.admin.generateLink({
          type: "magiclink",
          email: email,
          options: {
            redirectTo: process.env.NODE_ENV === "production"
              ? "https://snapvex.studio/auth/callback"
              : "http://localhost:3000/auth/callback"
          }
        });
        data = fallback.data;
        linkError = fallback.error;
      }

      if (linkError) {
        console.error("[AUTH-RELAY] Link generation failure:", linkError);
        return res.status(500).json({ error: linkError.message });
      }

      const relayLink = data.properties.action_link;
      const mailOptions = {
        from: process.env.SMTP_FROM || '"SnapveX Relay" <onboarding@resend.dev>',
        to: email,
        subject: "Verify your SnapveX Account",
        text: `Please verify your account here: ${relayLink}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background: #ffffff; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 20px;">
            <h2 style="color: #ea580c; margin-bottom: 20px;">Verify Your Account</h2>
            <p style="font-size: 14px; line-height: 1.6;">Welcome to SnapveX Studio! Please click the button below to confirm your email and activate your account.</p>
            <a href="${relayLink}" style="display: inline-block; padding: 14px 28px; background: #ea580c; color: white; border-radius: 12px; text-decoration: none; font-weight: bold; margin-top: 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">ACTIVATE ACCOUNT</a>
            <p style="color: #64748b; font-size: 11px; margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px;">If you didn't create an account, please ignore this email. This link expires in 2 hours.</p>
          </div>
        `
      };

      console.log(`[AUTH-RELAY] Sending email to ${email}...`);
      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: "Verification link dispatched via relay." });
    } catch (err: any) {
      console.error("[AUTH-RELAY] Critical Failure:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Test Email Endpoint
  app.post("/api/auth/test-email", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Target email is required" });

    console.log(`[AUTH-TEST] Sending test email to ${email}...`);

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"SnapveX System" <onboarding@resend.dev>',
        to: email,
        subject: "SnapveX SMTP Test",
        text: "This is a test email from your SnapveX Studio installation. SMTP is working correctly.",
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #f97316;">SnapveX Test Success</h2>
            <p>Your SMTP configuration is correctly sending emails.</p>
            <p style="font-size: 12px; color: #666;">Timestamp: ${new Date().toLocaleString()}</p>
          </div>
        `
      });
      res.json({ success: true });
    } catch (err: any) {
      console.error("[AUTH-TEST] Failed:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Endpoint to send Magic Link via Resend SMTP
  app.post("/api/auth/send-link", async (req, res) => {
    const { email } = req.body;

    // Defensive checks for environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const smtpPass = process.env.SMTP_PASS;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Missing Supabase configuration. Check your .env file.");
      return res.status(500).json({
        error: "Secure Session Link Delivery is currently in Maintenance Mode. Please use the Admin Bypass or contact support."
      });
    }

    if (!smtpPass) {
      console.error("Missing SMTP_PASS. Check your .env file.");
      return res.status(500).json({
        error: "Global Mail Relay is currently offline. Please try again later or use the bypass."
      });
    }

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    try {
      console.log(`[AUTH] Initiating link generation for ${email}...`);

      const admin = getSupabaseAdmin();
      if (!admin) {
        return res.status(500).json({ error: "Secure Session Guard is not active. Please contact system support." });
      }

      // 1. Generate the Magic Link using Supabase Admin SDK
      const { data, error: linkError } = await admin.auth.admin.generateLink({
        type: "magiclink",
        email: email,
        options: {
          redirectTo: process.env.NODE_ENV === "production"
            ? "https://snapvex.studio"
            : "http://localhost:3000"
        }
      });

      if (linkError) {
        console.error("[AUTH] Link generation error:", linkError);
        return res.status(500).json({ error: `Supabase Error: ${linkError.message}` });
      }

      const magicLink = data.properties.action_link;
      console.log("[AUTH] Magic Link generated successfully.");

      // Verify transporter before sending
      console.log("[AUTH] Verifying SMTP connection...");
      try {
        await transporter.verify();
      } catch (verifyErr) {
        console.error("[AUTH] SMTP verification failed:", verifyErr);
        return res.status(500).json({ error: "SMTP Connection failed. Check your SMTP credentials in .env" });
      }

      console.log("[AUTH] Sending email via Resend...");

      const mailOptions = {
        from: process.env.SMTP_FROM || '"SnapveX Studio" <onboarding@resend.dev>',
        to: email,
        subject: "Your SnapveX Access Link",
        text: `Welcome to SnapveX. Click here to access your dashboard: ${magicLink}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1a1a1a; border-radius: 12px; background: #030014; color: #fff;">
            <h2 style="color: #22d3ee; text-transform: uppercase; letter-spacing: 2px;">SnapveX Access</h2>
            <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">Click the button below to securely sign in to your SnapveX Studio dashboard.</p>
            <a href="${magicLink}" style="display: inline-block; padding: 12px 24px; background: linear-gradient(to right, #22d3ee, #6366f1); color: white; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 10px;">SIGN IN TO DASHBOARD</a>
            <p style="color: #64748b; font-size: 10px; margin-top: 20px; border-top: 1px solid #334155; pt: 10px;">This link is valid for 1 hour. If you didn't request this, please ignore this email.</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Email delivery error:", err);
      res.status(500).json({ error: `Email delivery failed: ${err.message}` });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
