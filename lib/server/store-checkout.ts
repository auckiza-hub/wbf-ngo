import type { Database } from "../../db/types";
import {
  all,
  first,
  run,
  config,
  requireUser,
  notify,
  audit,
  json,
  rate,
} from "./core";
import { assert, body, clean, digest, equal, hmac, now, uid } from "./security";

export function storePaymentReady() {
  const enabled =
    config.STORE_PAYMENTS_ENABLED === "true" ||
    (config.STORE_PAYMENTS_ENABLED === undefined &&
      config.RAZORPAY_TEST_ENABLED === "true");
  return !!(
    enabled &&
    /^rzp_(test|live)_/.test(config.RAZORPAY_KEY_ID || "") &&
    config.RAZORPAY_KEY_SECRET &&
    config.RAZORPAY_WEBHOOK_SECRET
  );
}
export async function releaseExpiredStoreStock(db: Database) {
  await run(
    db,
    "UPDATE store_orders SET status='expired' WHERE status='payment_pending' AND id IN(SELECT order_id FROM store_checkouts WHERE expires_at<=?)",
    now(),
  );
}
async function gateway(path: string, method = "GET", data?: unknown) {
  assert(
    storePaymentReady(),
    "Online payments are not configured yet. Please try again once the store enables checkout.",
    503,
  );
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method,
    headers: {
      Authorization:
        "Basic " +
        btoa(config.RAZORPAY_KEY_ID + ":" + config.RAZORPAY_KEY_SECRET),
      "Content-Type": "application/json",
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  assert(
    response.ok,
    "The payment provider could not process this request. Please try again.",
    502,
  );
  return response.json() as Promise<any>;
}
export async function settleStore(db: Database, payment: any) {
  const checkout = await first(
    db,
    "SELECT c.*,o.status,o.amount,o.user_id,o.reference FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE c.provider_id=?",
    payment.order_id,
  );
  assert(checkout, "Unknown store payment order.");
  assert(
    payment.status === "captured" &&
      payment.amount === checkout.amount &&
      payment.currency === checkout.currency,
    "Payment is not captured or its amount does not match.",
  );
  assert(
    !checkout.payment_id || checkout.payment_id === payment.id,
    "A different payment already completed this order.",
    409,
  );
  if (
    [
      "paid",
      "processing",
      "shipped",
      "delivered",
      "fulfilled",
      "refunded",
      "paid_review",
    ].includes(checkout.status)
  )
    return checkout;
  let status = "paid";
  try {
    await db.batch([
      db
        .prepare(
          "UPDATE store_checkouts SET payment_id=? WHERE id=? AND (payment_id IS NULL OR payment_id=?)",
        )
        .bind(payment.id, checkout.id, payment.id),
      db
        .prepare(
          "UPDATE store_orders SET status='paid' WHERE id=? AND status IN ('payment_pending','cancelled','expired')",
        )
        .bind(checkout.order_id),
    ]);
  } catch (error) {
    if (!String(error).includes("Insufficient product stock")) throw error;
    status = "paid_review";
    await db.batch([
      db
        .prepare("UPDATE store_checkouts SET payment_id=? WHERE id=?")
        .bind(payment.id, checkout.id),
      db
        .prepare("UPDATE store_orders SET status='paid_review' WHERE id=?")
        .bind(checkout.order_id),
    ]);
  }
  await audit(db, checkout.user_id, "store.payment", checkout.order_id, status);
  const user = await first(
    db,
    "SELECT email FROM users WHERE id=?",
    checkout.user_id,
  );
  await notify(
    db,
    checkout.user_id,
    user.email,
    "Order " + checkout.reference,
    status === "paid"
      ? "Payment received. Your order is confirmed and will be prepared for delivery."
      : "Payment received. Our team is reviewing product availability and will contact you about fulfillment or a refund.",
  );
  return { ...checkout, status };
}
export async function storeWebhook(db: Database, req: Request) {
  assert(storePaymentReady(), "Store payments are disabled.", 503);
  const raw = await req.text();
  assert(raw.length < 100000, "Payload too large.", 413);
  assert(
    equal(
      await hmac(config.RAZORPAY_WEBHOOK_SECRET, raw),
      req.headers.get("x-razorpay-signature") || "",
    ),
    "Invalid webhook signature.",
    401,
  );
  const event = JSON.parse(raw),
    eventId = req.headers.get("x-razorpay-event-id");
  assert(eventId && eventId.length < 200, "Missing event identifier.");
  if (await first(db, "SELECT id FROM webhook_events WHERE id=?", eventId))
    return { received: true, duplicate: true };
  if (event.event === "payment.captured")
    await settleStore(db, event.payload?.payment?.entity);
  if (event.event === "refund.processed") {
    const refund = event.payload?.refund?.entity;
    if (refund?.payment_id) {
      const checkout = await first(
        db,
        "SELECT c.*,o.amount FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE c.payment_id=?",
        refund.payment_id,
      );
      if (checkout) {
        const payment = await gateway(
          "payments/" + encodeURIComponent(refund.payment_id),
        );
        if (payment.amount_refunded >= checkout.amount)
          await run(
            db,
            "UPDATE store_orders SET status='refunded' WHERE id=?",
            checkout.order_id,
          );
      }
    }
  }
  await run(
    db,
    "INSERT OR IGNORE INTO webhook_events(id,type,created_at) VALUES(?,?,?)",
    eventId,
    "store." + event.event,
    now(),
  );
  return { received: true };
}
export async function handleStoreCheckout(
  db: Database,
  req: Request,
  path: string,
) {
  if (path === "store/payment-config")
    return json({
      enabled: storePaymentReady(),
      mode: config.RAZORPAY_KEY_ID?.startsWith("rzp_live_") ? "live" : "test",
    });
  const user = await requireUser(db, req);
  if (path === "store/checkout" && req.method === "POST") {
    const input = await body(req);
    await rate(db, req, "store-checkout", 20);
    const shipping = input.shippingAddress;
    assert(
      shipping && typeof shipping === "object",
      "Enter your delivery address.",
    );
    const name = clean(shipping.name, 100),
      street = clean(shipping.street, 300),
      city = clean(shipping.city, 100),
      state = clean(shipping.state, 100);
    assert(
      /^[0-9]{10}$/.test(String(shipping.phone || "")),
      "Enter a valid 10-digit mobile number.",
    );
    assert(
      /^[1-9][0-9]{5}$/.test(String(shipping.pincode || "")),
      "Enter a valid 6-digit Indian pincode.",
    );
    const address = [
        name,
        shipping.phone,
        street,
        city,
        state,
        shipping.pincode,
      ].join(", "),
      token = clean(input.idempotencyKey, 100);
    assert(
      Array.isArray(input.items) &&
        input.items.length > 0 &&
        input.items.length <= 30,
      "Your bag is empty or too large.",
    );
    const quantities = new Map<string, number>();
    for (const item of input.items) {
      assert(
        typeof item.id === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity >= 1 &&
          item.quantity <= 20,
        "Choose a quantity from 1 to 20.",
      );
      quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
      assert(quantities.get(item.id)! <= 20, "Choose a quantity from 1 to 20.");
    }
    const fingerprint = await digest(
        JSON.stringify({ address, items: [...quantities].sort() }),
      ),
      dedupe = user.id + ":" + token;
    let checkout = await first(
      db,
      "SELECT c.*,o.amount,o.reference,o.status FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE dedupe=?",
      dedupe,
    );
    if (checkout) {
      assert(
        checkout.fingerprint === fingerprint,
        "Checkout contents changed. Start a new checkout.",
        409,
      );
      assert(
        checkout.status === "payment_pending",
        "This checkout has already completed or expired. Start a new checkout.",
        409,
      );
      assert(
        checkout.expires_at > now(),
        "This checkout has expired. Start a new checkout.",
        409,
      );
    }
    assert(
      storePaymentReady(),
      "Online payments are not configured yet. Please try again once the store enables checkout.",
      503,
    );
    if (!checkout) {
      await run(
        db,
        "UPDATE store_orders SET status='expired' WHERE status='payment_pending' AND id IN(SELECT order_id FROM store_checkouts WHERE expires_at<=?)",
        now(),
      );
      const items = [];
      let amount = 0;
      for (const [id, quantity] of quantities) {
        const product = await first(
          db,
          "SELECT * FROM content WHERE id=? AND kind='product' AND status='published' AND (published_at IS NULL OR published_at<=?)",
          id,
          now(),
        );
        assert(product, "A product is no longer available.");
        const data = JSON.parse(product.data);
        assert(
          data.stock === undefined || data.stock >= quantity,
          "Requested quantity exceeds available stock.",
        );
        const price =
          data.salePrice && new Date(data.saleUntil).getTime() > Date.now()
            ? data.salePrice
            : data.price;
        assert(
          Number.isSafeInteger(price) && price > 0,
          "Product price is not configured.",
        );
        amount += price * quantity;
        items.push({ id, quantity, price });
      }
      assert(
        Number.isSafeInteger(amount) && amount >= 100 && amount <= 100000000,
        "Order total must be between ₹1 and ₹10,00,000.",
      );
      const id = uid(),
        reference = "WBF-SHOP-" + id.slice(0, 8).toUpperCase(),
        expires = new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        mode = config.RAZORPAY_KEY_ID.startsWith("rzp_live_") ? "live" : "test";
      try {
        await db.batch([
          db
            .prepare(
              "INSERT INTO store_orders(id,user_id,reference,amount,address,status,created_at) VALUES(?,?,?,?,?,'payment_pending',?)",
            )
            .bind(id, user.id, reference, amount, address, now()),
          db
            .prepare(
              "INSERT INTO store_checkouts(id,order_id,dedupe,fingerprint,mode,expires_at,created_at) VALUES(?,?,?,?,?,?,?)",
            )
            .bind(uid(), id, dedupe, fingerprint, mode, expires, now()),
          ...items.map((item) =>
            db
              .prepare(
                "INSERT INTO store_items(id,order_id,product_id,quantity,unit_amount) VALUES(?,?,?,?,?)",
              )
              .bind(uid(), id, item.id, item.quantity, item.price),
          ),
        ]);
      } catch (error) {
        if (String(error).includes("Insufficient product stock"))
          throw new Error("Requested quantity exceeds available stock.");
        throw error;
      }
      checkout = await first(
        db,
        "SELECT c.*,o.amount,o.reference,o.status FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE dedupe=?",
        dedupe,
      );
    }
    if (!checkout.provider_id) {
      const provider = await gateway("orders", "POST", {
        amount: checkout.amount,
        currency: "INR",
        receipt: checkout.order_id,
        notes: { store_order_id: checkout.order_id },
      });
      assert(
        provider.id &&
          provider.amount === checkout.amount &&
          provider.currency === "INR",
        "Payment provider returned an invalid order.",
        502,
      );
      await run(
        db,
        "UPDATE store_checkouts SET provider_id=? WHERE id=? AND provider_id IS NULL",
        provider.id,
        checkout.id,
      );
      checkout = await first(
        db,
        "SELECT c.*,o.amount,o.reference FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE c.id=?",
        checkout.id,
      );
    }
    return json(
      {
        id: checkout.order_id,
        reference: checkout.reference,
        key: config.RAZORPAY_KEY_ID,
        providerId: checkout.provider_id,
        amount: checkout.amount,
        currency: "INR",
        mode: checkout.mode,
      },
      201,
    );
  }
  if (path === "store/verify" && req.method === "POST") {
    assert(storePaymentReady(), "Online payments are not configured yet.", 503);
    const input = await body(req);
    const checkout = await first(
      db,
      "SELECT c.* FROM store_checkouts c JOIN store_orders o ON o.id=c.order_id WHERE c.provider_id=? AND o.user_id=?",
      clean(input.razorpay_order_id, 100),
      user.id,
    );
    assert(checkout, "Order not found.", 404);
    const paymentId = clean(input.razorpay_payment_id, 100);
    assert(
      equal(
        await hmac(
          config.RAZORPAY_KEY_SECRET,
          checkout.provider_id + "|" + paymentId,
        ),
        String(input.razorpay_signature || ""),
      ),
      "Invalid payment signature.",
      401,
    );
    const payment = await gateway("payments/" + encodeURIComponent(paymentId));
    assert(
      payment.order_id === checkout.provider_id,
      "Payment does not belong to this order.",
    );
    const result = await settleStore(db, payment);
    return json({
      ok: true,
      reference: result.reference,
      status: result.status,
    });
  }
  if (path.startsWith("store/order/") && req.method === "GET") {
    const order = await first(
      db,
      "SELECT id,reference,amount,address,status,created_at FROM store_orders WHERE id=? AND user_id=?",
      path.split("/")[2],
      user.id,
    );
    assert(order, "Order not found.", 404);
    order.items = await all(
      db,
      "SELECT c.title,c.image,i.quantity,i.unit_amount FROM store_items i JOIN content c ON c.id=i.product_id WHERE i.order_id=?",
      order.id,
    );
    return json(order);
  }
  return json({ error: "Use the store checkout to buy products." }, 410);
}
