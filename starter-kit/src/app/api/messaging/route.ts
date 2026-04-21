import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: MESSAGING SYSTEM
 * 
 * Your goal is to build a basic communication channel between the Patient and Dentist.
 * 1. Implement the POST handler to save a new message into a Thread.
 * 2. Implement the GET handler to retrieve message history for a given thread.
 * 3. Focus on data integrity and proper relations.
 */

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");

  if (!threadId) {
    return NextResponse.json({ error: "Missing threadId" }, { status: 400 });
  }

  // TODO: Fetch messages for this thread

  try {
    const messages = await prisma.message.findMany({
      where: { threadId: threadId},
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json({messages});
  } catch (err) {
    console.error("Messaging GET API Error: ", err);
    return NextResponse.json({error: "Interval Server Error"}, {status : 500});
  }

}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { threadId, content, sender } = body;

    // TODO: Save message to database

    if(!threadId || !content || !sender) {
      return NextResponse.json({ error: "All required fields not available" }, {status: 400});
    }

    const ExistingThread = await prisma.thread.findUnique({
      where: {id: threadId}
    });

    if(!ExistingThread){
      await prisma.thread.create({
        data: {
          id: threadId,
          patientId: "patient_123"
        }
      });
    }

    const newMessage = await prisma.message.create({
      data:{threadId, content, sender}
    });

    console.log(`[SUCCESS] New message saved in thread ${threadId}: ${content}`);
    return NextResponse.json({ ok: true, data: newMessage }, { status: 201 });
  } catch (err) {
    console.error("Messaging API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
