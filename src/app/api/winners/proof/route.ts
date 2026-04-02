import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const profile = await requireAuth();
  const formData = await request.formData();
  const file = formData.get("file") as File;
  const winnerId = formData.get("winnerId") as string;

  if (!file || !winnerId) {
    return NextResponse.json({ error: "Missing file or winnerId" }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();
  const fileExt = file.name.split(".").pop();
  const fileName = `${profile.id}/${winnerId}-${Date.now()}.${fileExt}`;

  // Upload to winner-proofs bucket
  const { data: uploadData, error: uploadError } = await (await supabase).storage
    .from("winner-proofs")
    .upload(fileName, file);

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  // Update winner record
  const { error: updateError } = await (await supabase)
    .from("winners")
    .update({
      status: "proof_submitted",
      proof_storage_path: fileName,
      proof_uploaded_at: new Date().toISOString(),
    })
    .eq("id", winnerId)
    .eq("user_id", profile.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ data: uploadData });
}
 Broadway;
