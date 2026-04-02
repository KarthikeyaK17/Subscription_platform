import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const profile = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const winnerId = formData.get("winnerId") as string;

    if (!file || !winnerId) {
      return NextResponse.json({ error: "Missing file or winnerId" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Storage is disabled in demo mode." },
        { status: 501 }
      );
    }

    // 1. Upload to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${profile.id}/${winnerId}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("winner-proofs")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // 2. Update winner record status and proof path
    const { error: dbError } = await supabase
      .from("winners")
      .update({
        status: "proof_submitted",
        proof_storage_path: filePath,
        proof_uploaded_at: new Date().toISOString(),
      })
      .eq("id", winnerId)
      .eq("user_id", profile.id); // Ensure user owns the winner record

    if (dbError) throw dbError;

    return NextResponse.json({ success: true, path: filePath });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
