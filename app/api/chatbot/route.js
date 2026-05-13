import { NextResponse } from "next/server";

const DJANGO_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function POST(req) {
  try {
    const { message, history = [] } = await req.json();
    const authHeader = req.headers.get("authorization");

    const response = await fetch(`${DJANGO_URL}/api/chatbot/message/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify({ message, history }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { reply: data.error || "Chatbot unavailable. Please try again." },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply: data.reply,
      missing_fields: data.missing_fields || [],
    });

  } catch (err) {
    return NextResponse.json(
      { reply: "Could not connect to the AI. Please check your connection." },
      { status: 500 }
    );
  }
}