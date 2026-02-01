import { createMobileRecipient } from "./paystack.js";

(async () => {
  try {
    const result = await createMobileRecipient({
      phone: "0748397839",
      name: "Raph User",
      currency: "KES", // KES for Kenya mobile money
    });
    console.log("Recipient created:", result.data.recipient_code);
  } catch (err) {
    console.error("Error:", err.message);
  }
})();
