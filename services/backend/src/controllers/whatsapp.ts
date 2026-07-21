import { Elysia } from "elysia";
import { db } from "../db";
import { customer, conversation, message, organization } from "../db/schema";
import { eq } from "drizzle-orm";
import { generateChatbotReply } from "../ai/chatbot";

export const whatsappController = new Elysia({ prefix: "/api/webhooks/whatsapp" })
  .post("/", async ({ body, set }) => {
    try {
      console.log("Received WhatsApp Webhook:", JSON.stringify(body, null, 2));

      const payload = body as any;
      
      // Ignore if not a standard message structure
      if (!payload || !payload.Info || !payload.Message) {
        return { status: "ignored", reason: "no Info or Message block" };
      }

      const remoteJid = payload.Info.RemoteJid;
      const waMessageId = payload.Info.Id;
      
      // Extract text content from common WhatsApp message formats
      const textContent = payload.Message.conversation || payload.Message.extendedTextMessage?.text || "";
      
      if (!textContent) {
         return { status: "ignored", reason: "empty content" };
      }

      // MVP: Assign to the first organization available
      const orgs = await db.select().from(organization).limit(1);
      if (orgs.length === 0) {
        set.status = 500;
        return { error: "No organization found in database to assign this lead to." };
      }
      const orgId = orgs[0].id;

      // Extract phone number from JID
      const phone = remoteJid.split("@")[0];

      // Find or create customer
      let cust = await db.select().from(customer).where(eq(customer.phone, phone)).limit(1);
      let custId;
      
      if (cust.length === 0) {
        // Create new customer
        const newCust = await db.insert(customer).values({
          organizationId: orgId,
          name: phone, // Use phone as temporary name
          email: `${phone}@whatsapp.local`, // Dummy email since it's required by schema
          phone: phone,
        }).returning();
        custId = newCust[0].id;
      } else {
        custId = cust[0].id;
      }

      // Find or create active conversation
      let conv = await db.select().from(conversation)
        .where(eq(conversation.customerId, custId))
        .limit(1);

      let convId;
      if (conv.length === 0) {
        const newConv = await db.insert(conversation).values({
          organizationId: orgId,
          customerId: custId,
          status: "open"
        }).returning();
        convId = newConv[0].id;
      } else {
        convId = conv[0].id;
      }

      // Save the message
      await db.insert(message).values({
        conversationId: convId,
        waMessageId: waMessageId,
        direction: "inbound",
        content: textContent,
        status: "received"
      }).onConflictDoNothing(); // Prevent duplicates if waMessageId is already there

      // Trigger AI asynchronously
      Promise.resolve().then(async () => {
        try {
          // Fetch history
          const history = await db.select()
            .from(message)
            .where(eq(message.conversationId, convId))
            .orderBy(message.createdAt);
          
          const reply = await generateChatbotReply(
            orgId,
            history.map(m => ({ direction: m.direction as "inbound"|"outbound", content: m.content })),
            textContent
          );

          if (reply) {
            // Send via gowa
            const gowaUrl = "http://localhost:3002/send/message/text";
            const gowaResponse = await fetch(gowaUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": "Basic YWRtaW46YWRtaW4="
              },
              body: JSON.stringify({
                phone: phone,
                message: reply
              })
            });

            if (gowaResponse.ok) {
              const gowaResult = await gowaResponse.json();
              const waOutboundId = gowaResult?.data?.message_id || `outbound-ai-${Date.now()}`;
              
              await db.insert(message).values({
                conversationId: convId,
                waMessageId: waOutboundId,
                direction: "outbound",
                content: reply,
                status: "sent"
              });
              
              await db.update(conversation)
                .set({ updatedAt: new Date() })
                .where(eq(conversation.id, convId));
            } else {
              console.error("Gowa failed to send AI reply:", await gowaResponse.text());
            }
          }
        } catch (err) {
          console.error("Background AI process error:", err);
        }
      });

      return { status: "success", message: "Saved to CRM and triggered AI" };
    } catch (e) {
      console.error("Error processing whatsapp webhook:", e);
      set.status = 500;
      return { error: "Internal Server Error" };
    }
  });
