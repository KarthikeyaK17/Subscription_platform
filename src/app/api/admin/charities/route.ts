import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const supabase = await createSupabaseServerClient();
    
    if (!supabase) return NextResponse.json({ error: "Demo mode" }, { status: 501 });

    const { data, error } = await supabase
      .from("charities")
      .insert({
        name: body.name,
        slug: body.slug,
        description: body.description,
        website_url: body.websiteUrl,
        logo_url: body.logoUrl,
        country_code: body.countryCode,
        category: body.category,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const supabase = await createSupabaseServerClient();
    
    if (!supabase) return NextResponse.json({ error: "Demo mode" }, { status: 501 });

    const { data, error } = await supabase
      .from("charities")
      .update({
        name: body.name,
        description: body.description,
        website_url: body.websiteUrl,
        logo_url: body.logoUrl,
        category: body.category,
        is_active: body.isActive,
      })
      .eq("id", body.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const supabase = await createSupabaseServerClient();
    
    if (!supabase) return NextResponse.json({ error: "Demo mode" }, { status: 501 });

    const { error } = await supabase.from("charities").delete().eq("id", id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
