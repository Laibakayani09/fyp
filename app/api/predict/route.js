import { NextResponse } from "next/server";
import { spawn } from "child_process";

export async function POST(req) {
  const { name, gpa, testScore } = await req.json();

  return new Promise((resolve, reject) => {
    const py = spawn("python", ["ai_modules/ai_module_successprobability.py", name, gpa, testScore]);

    let result = "";
    py.stdout.on("data", (data) => { result += data.toString(); });
    py.stderr.on("data", (err) => { console.error(err.toString()); });

    py.on("close", () => resolve(NextResponse.json({ result })));
  });
}
