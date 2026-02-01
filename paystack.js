import fetch from "node-fetch";
import "dotenv/config";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET;

// Basic request helper
async function paystackRequest(path, body) {
  const res = await fetch(`https://api.paystack.co/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Paystack error: ${res.status} – ${errBody}`);
  }
  return res.json();
}

// Create mobile money recipient
export async function createMobileRecipient({ phone, name, currency = "KES" }) {
  // For mobile money: use phone as account_number and mobile momo code
  // You may need to fetch supported momo banks with Paystack’s list banks API
  // For Kenya use "MPESA" for example.
  return paystackRequest("transferrecipient", {
    type: "mobile_money",
    name,
    account_number: phone,
    bank_code: "MPESA", // adjust based on country / provider
    currency,
  });
}

// Initiate transfer
export async function sendMobileTransfer({ recipientCode, amount, reason }) {
  // amount is in whole currency unit. Paystack expects kobo/pesewas (x100)
  return paystackRequest("transfer", {
    source: "balance",
    amount: amount * 100,
    recipient: recipientCode,
    reference: `txn_${Date.now()}`,
    reason,
  });
}
