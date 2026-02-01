import { sendMobileTransfer } from "./paystack.js";

(async () => {
  const recipientCode = "RCP_mvug33ayx4byigk"; // get this from createMobileRecipient
  try {
    const transfer = await sendMobileTransfer({
      recipientCode,
      amount: 5,      // e.g. 500 KES
      reason: "Reward payout",
    });
    console.log("Transfer response:", transfer);
  } catch (err) {
    console.error("Transfer failed:", err.message);
  }
})();
