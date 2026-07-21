import { Elysia, t } from "elysia";
import { db } from "../db";
import { organization } from "../db/schema";
import { eq } from "drizzle-orm";

export const settingsController = new Elysia({ prefix: "/api/settings" })
  .get("/ai/:orgId", async ({ params: { orgId }, set }) => {
    try {
      const org = await db.select().from(organization).where(eq(organization.id, orgId)).limit(1);
      if (org.length === 0) {
        set.status = 404;
        return { error: "Organization not found" };
      }
      
      const metadata = org[0].metadata ? JSON.parse(org[0].metadata) : {};
      
      return {
        aiProvider: metadata.aiProvider || "gemini",
        aiModel: metadata.aiModel || "gemini-1.5-flash",
        aiApiKey: metadata.aiApiKey || "",
        aiBaseUrl: metadata.aiBaseUrl || "",
      };
    } catch (e) {
      console.error("Error fetching AI settings:", e);
      set.status = 500;
      return { error: "Failed to fetch settings" };
    }
  })
  .put("/ai/:orgId", async ({ params: { orgId }, body, set }) => {
    try {
      const { aiProvider, aiModel, aiApiKey, aiBaseUrl } = body as any;
      
      const org = await db.select().from(organization).where(eq(organization.id, orgId)).limit(1);
      if (org.length === 0) {
        set.status = 404;
        return { error: "Organization not found" };
      }

      const currentMetadata = org[0].metadata ? JSON.parse(org[0].metadata) : {};
      const newMetadata = {
        ...currentMetadata,
        aiProvider,
        aiModel,
        aiApiKey,
        aiBaseUrl
      };

      await db.update(organization)
        .set({ metadata: JSON.stringify(newMetadata) })
        .where(eq(organization.id, orgId));

      return { success: true };
    } catch (e) {
      console.error("Error saving AI settings:", e);
      set.status = 500;
      return { error: "Failed to save settings" };
    }
  }, {
    body: t.Object({
      aiProvider: t.String(),
      aiModel: t.String(),
      aiApiKey: t.String(),
      aiBaseUrl: t.Optional(t.String()),
    })
  })
  .get("/whatsapp/qr", async ({ set }) => {
    try {
      const fetchQr = async () => {
        return fetch("http://localhost:3002/app/login", {
          headers: {
            "Authorization": "Basic YWRtaW46YWRtaW4=",
            "X-Device-Id": "default"
          }
        });
      };

      let gowaResponse = await fetchQr();
      let result = await gowaResponse.json();

      if (result?.code === 'DEVICE_NOT_FOUND') {
        // Create the device first
        await fetch("http://localhost:3002/devices", {
          method: "POST",
          headers: {
            "Authorization": "Basic YWRtaW46YWRtaW4=",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ device_id: "default" })
        });
        
        // Fetch QR again
        gowaResponse = await fetchQr();
        result = await gowaResponse.json();
      }
      
      let qrLink = result?.results?.qr_link || null;
      if (qrLink && qrLink.startsWith("http://localhost/")) {
        qrLink = qrLink.replace("http://localhost/", "http://localhost:3002/");
      }

      let qrBase64 = null;
      if (qrLink) {
        try {
          const imgResponse = await fetch(qrLink);
          const arrayBuffer = await imgResponse.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString("base64");
          qrBase64 = `data:image/png;base64,${base64}`;
        } catch (err) {
          console.error("Failed to download QR image to base64", err);
        }
      }

      return { 
         qr: qrBase64 || qrLink,
         status: result?.message || result?.data?.status || "unknown",
         isLoggedIn: result?.message?.toLowerCase().includes("logged in") || false,
         data: result
      };
    } catch (e) {
      console.error("Error fetching WA QR:", e);
      set.status = 500;
      return { error: "Failed to connect to WhatsApp Gateway" };
    }
  })
  .post("/whatsapp/logout", async ({ set }) => {
    try {
      const gowaResponse = await fetch("http://localhost:3002/app/logout", {
         headers: {
            "Authorization": "Basic YWRtaW46YWRtaW4=",
            "X-Device-Id": "default"
         }
      });
      return await gowaResponse.json();
    } catch (e) {
      console.error("Error logging out WA:", e);
      set.status = 500;
      return { error: "Failed to disconnect WhatsApp Gateway" };
    }
  });
