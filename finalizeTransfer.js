import fetch from "node-fetch";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET;

async function finalizeTransfer(transferCode, otp) {
  const res = await fetch("https://api.paystack.co/transfer/finalize_transfer", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      transfer_code: transferCode,
      otp,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(JSON.stringify(data));
  }

  return data;
}

// 👇 replace with real values
finalizeTransfer("TRF_3c0lhu37yc8w3q9y", "572520")
  .then(console.log)
  .catch(console.error);