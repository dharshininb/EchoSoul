import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ deleted: true, mode: "local" });
  }

  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
    }

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (serviceKey && url) {
      const admin = createClient(url, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      await admin.auth.admin.deleteUser(user.id);
    } else {
      // Fallback: wipe user rows under RLS and sign out
      await Promise.all([
        supabase.from("messages").delete().eq("user_id", user.id),
        supabase.from("conversations").delete().eq("user_id", user.id),
        supabase.from("journal_entries").delete().eq("user_id", user.id),
        supabase.from("mood_checkins").delete().eq("user_id", user.id),
        supabase.from("selfcare_activities").delete().eq("user_id", user.id),
        supabase.from("personal_memories").delete().eq("user_id", user.id),
        supabase.from("future_letters").delete().eq("user_id", user.id),
        supabase.from("garden_progress").delete().eq("user_id", user.id),
        supabase.from("notification_preferences").delete().eq("user_id", user.id),
        supabase.from("user_preferences").delete().eq("user_id", user.id),
        supabase.from("profiles").delete().eq("id", user.id),
      ]);
      await supabase.auth.signOut();
    }

    return NextResponse.json({ deleted: true, mode: "supabase" });
  } catch (err) {
    console.error("[/api/account/delete] error:", err);
    return NextResponse.json(
      { error: "Unable to delete account right now." },
      { status: 500 }
    );
  }
}
