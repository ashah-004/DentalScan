import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { error } from "console";

const prisma = new PrismaClient();

/**
 * CHALLENGE: NOTIFICATION SYSTEM
 * 
 * Your goal is to implement a robust notification logic.
 * 1. When a scan is "completed", create a record in the Notification table.
 * 2. Return a success status to the client.
 * 3. Bonus: Handle potential errors (e.g., database connection issues).
 */

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, status } = body;

    if (status === "completed") {
      // TODO: Implement the notification creation logic here
      // example: await prisma.notification.create({ ... })

      await prisma.notification.create({
        data: {
          userId : "clinic-123",
          title: "New Scan Uploaded",
          message: `A new scan with (${scanId}) is ready to be reviewed in the dashboard.`,
          read: false
        }
      })
      
      console.log(`[STUB] Notification triggered for scan ${scanId}`);
      
      return NextResponse.json({ ok: true, message: "Notification triggered" }, {status: 201});
    }

    return NextResponse.json({ ok: false, error: "Invalid status" }, {status: 400});
  } catch (err) {
    console.error("Notification API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
