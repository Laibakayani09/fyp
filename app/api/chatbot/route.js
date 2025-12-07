import { NextResponse } from "next/server";
import { spawn } from "child_process";

export async function POST(req) {
  const { message } = await req.json();

  const pythonProcess = spawn("python", [
    "ai_modules/ai_module_chatbot.py",
    message,
  ]);

  let reply = "";

  pythonProcess.stdout.on("data", (data) => {
    reply += data.toString();
  });

  return new Promise((resolve) => {
    pythonProcess.on("close", () => {
      resolve(NextResponse.json({ reply }));
    });
  });
}
