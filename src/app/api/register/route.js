import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const formData = new URLSearchParams(body);

    const res = await fetch("https://atologistinfotech.com/api/register.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    const text = await res.text();
    try {
      return NextResponse.json(JSON.parse(text), { status: res.status });
    } catch {
      return new NextResponse(text, {
        status: res.status,
        headers: { "Content-Type": "text/plain" },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: "Proxy error", message: err.message },
      { status: 500 }
    );
  }
}
