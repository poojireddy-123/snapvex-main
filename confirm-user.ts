import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Missing environment variables (VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function confirmUser(email: string) {
    console.log(`Searching for user: ${email}`);

    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
        console.error("Error listing users:", listError.message);
        return;
    }

    const user = users.find(u => u.email === email);

    if (!user) {
        console.log("User not found.");
        return;
    }

    const { data, error } = await supabase.auth.admin.updateUserById(
        user.id,
        { email_confirm: true }
    );

    if (error) {
        console.error("Error confirming user:", error.message);
    } else {
        console.log(`User ${email} has been manually confirmed! You can now log in.`);
    }
}

const email = process.argv[2];
if (!email) {
    console.log("Usage: npx tsx confirm-user.ts <email>");
} else {
    confirmUser(email);
}
