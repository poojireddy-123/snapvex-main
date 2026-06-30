import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Missing environment variables");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createAndVerifyUser(email: string) {
    console.log(`Creating user: ${email}`);

    const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: 'TestPassword123!',
        email_confirm: true // Automatically verify
    });

    if (error) {
        console.error("Error creating user:", JSON.stringify(error, null, 2));
        if (error.message.includes("already registered")) {
            console.log("User already exists. Attempting to update password and verify...");
            const users = await supabase.auth.admin.listUsers();
            const user = users.data.users.find(u => u.email === email);
            if (user) {
                const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
                    password: 'TestPassword123!',
                    email_confirm: true
                });
                if (updateError) {
                    console.error("Update error:", JSON.stringify(updateError, null, 2));
                } else {
                    console.log("User found and verified successfully.");
                }
            }
        }
    } else {
        console.log("User created and verified successfully:", JSON.stringify(data.user, null, 2));
    }
}

const email = process.argv[2];
if (!email) {
    console.log("Usage: npx tsx create-user.ts <email>");
} else {
    createAndVerifyUser(email);
}
