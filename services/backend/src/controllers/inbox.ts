import { Elysia, t } from "elysia";
import { db } from "../db";
import { customer, conversation, message, organization } from "../db/schema";
import { eq, desc, and } from "drizzle-orm";

export const inboxController = new Elysia({ prefix: "/api/inbox" })
  // Protect routes with auth in a real app, assuming tenant context for now
  .get("/conversations", async ({ headers, set }) => {
    // For MVP, just return all conversations with their customer info
    try {
      const convos = await db.select({
        id: conversation.id,
        status: conversation.status,
        updatedAt: conversation.updatedAt,
        customer: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
        }
      })
      .from(conversation)
      .innerJoin(customer, eq(conversation.customerId, customer.id))
      .orderBy(desc(conversation.updatedAt));

      return { conversations: convos };
    } catch (e) {
      console.error("Error fetching conversations:", e);
      set.status = 500;
      return { error: "Failed to fetch conversations" };
    }
  })
  .get("/conversations/:id/messages", async ({ params: { id }, set }) => {
    try {
      const msgs = await db.select()
        .from(message)
        .where(eq(message.conversationId, id))
        .orderBy(message.createdAt); // oldest to newest

      return { messages: msgs };
    } catch (e) {
      console.error("Error fetching messages:", e);
      set.status = 500;
      return { error: "Failed to fetch messages" };
    }
  })
  .post("/conversations/:id/messages", async ({ params: { id }, body, set }) => {
    try {
      const { content } = body as { content: string };
      if (!content) {
        set.status = 400;
        return { error: "Message content is required" };
      }

      // 1. Get conversation and customer phone
      const convRecord = await db.select({
        conversationId: conversation.id,
        phone: customer.phone
      })
      .from(conversation)
      .innerJoin(customer, eq(conversation.customerId, customer.id))
      .where(eq(conversation.id, id))
      .limit(1);

      if (convRecord.length === 0) {
        set.status = 404;
        return { error: "Conversation not found" };
      }

      const phone = convRecord[0].phone;

      // 2. Call WhatsApp Gateway API to send message
      // gowa uses Basic Auth: admin:admin => YWRtaW46YWRtaW4=
      const gowaUrl = "http://localhost:3002/send/message/text";
      const gowaResponse = await fetch(gowaUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Basic YWRtaW46YWRtaW4="
        },
        body: JSON.stringify({
          phone: phone,
          message: content
        })
      });

      if (!gowaResponse.ok) {
        const errorText = await gowaResponse.text();
        console.error("Gowa failed:", errorText);
        set.status = 500;
        return { error: "Failed to send message via WhatsApp Gateway" };
      }

      const gowaResult = await gowaResponse.json();
      const waMessageId = gowaResult?.data?.message_id || `outbound-${Date.now()}`;

      // 3. Save to database
      const newMsg = await db.insert(message).values({
        conversationId: id,
        waMessageId: waMessageId,
        direction: "outbound",
        content: content,
        status: "sent"
      }).returning();

      // Update conversation updatedAt
      await db.update(conversation)
        .set({ updatedAt: new Date() })
        .where(eq(conversation.id, id));

      return { success: true, message: newMsg[0] };
    } catch (e) {
      console.error("Error sending message:", e);
      set.status = 500;
      return { error: "Internal Server Error" };
    }
  }, {
    body: t.Object({
      content: t.String()
    })
  });
