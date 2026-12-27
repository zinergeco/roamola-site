import { NextResponse } from "next/server";
import { signOut, SITE } from "@/lib/auth";
export async function GET() { await signOut(); return NextResponse.redirect(`${SITE}/uk`, 303); }
