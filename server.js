import express from "express";
import fetch from "node-fetch";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();

// Middleware
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "http://127.0.0.1:8080" })); // allow frontend

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET;

// ----------------- C2B Payment -----------------
app.post("/pay", async (req, res) => {
  const { email, amount } = req.body;
  if (!email || !amount) return res.status(400).json({ error: "Email and amount required" });

  try {
    const body = { email, amount: amount * 100 };
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } 
    catch { return res.status(500).json({ error: "Invalid response from Paystack" }); }

    if (!data.status) return res.status(500).json({ error: data.message || "Payment init failed" });
    res.json({ checkout_url: data.data.authorization_url, reference: data.data.reference });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Payment initialization failed" });
  }
});

// ----------------- Create Recipient -----------------
app.post("/recipient", async (req, res) => {
  const { name, type, currency, phone, account_number, bank_code, mobile_money } = req.body;

  if(!name || !type || !currency) 
    return res.status(400).json({ error: "Name, type & currency required" });

  let body = { name, type, currency };

  if(type === "mobile_money") {
    // take phone from top-level OR mobile_money object
    const finalPhone = phone || (mobile_money && mobile_money.phone);
    if(!finalPhone) return res.status(400).json({ error: "Phone required for mobile money" });
    body.mobile_money = { phone: finalPhone.startsWith("0") ? "254" + finalPhone.slice(1) : finalPhone };
  }

  if(type === "nuban") {
    if(!account_number || !bank_code) return res.status(400).json({ error: "Bank account & code required" });
    body.bank_account = { account_number, bank_code };
  }

  try {
    const response = await fetch("https://api.paystack.co/transferrecipient", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    if(!data.status) return res.status(500).json({ error: data.message || "Recipient creation failed" });
    res.json(data.data);
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: "Recipient creation failed" });
  }
});

// ----------------- B2C Transfer -----------------
app.post("/transfer", async (req, res) => {
  const { recipient_code, amount, reason } = req.body;
  if (!recipient_code || !amount) return res.status(400).json({ error: "Recipient code & amount required" });

  try {
    const body = {
      source: "balance",
      amount: amount * 100,
      recipient: recipient_code,
      reason: reason || "Payout",
      reference: `TRF_${Date.now()}`,
    };

    const response = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Transfer failed" });
  }
});

// ----------------- Webhook Listener -----------------
app.post("/webhook", (req, res) => {
  const event = req.body;
  console.log("Webhook Event:", event);
  res.sendStatus(200);
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});