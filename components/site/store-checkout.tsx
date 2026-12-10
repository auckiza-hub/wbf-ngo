"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Landmark,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Smartphone,
} from "@/components/icons";
import { useSite } from "./context";
import { Field, Notice, Loading } from "./shared";
import { api } from "@/lib/client";
import { money, type Entry } from "@/lib/content";
type CheckoutItem = { product: Entry; quantity: number; price: number };
export function StoreCheckout({
  items,
  buyNow,
  onComplete,
}: {
  items: CheckoutItem[];
  buyNow: boolean;
  onComplete: () => void;
}) {
  const { user, authLoading } = useSite();
  const [step, setStep] = useState(1),
    [address, setAddress] = useState<Record<string, string> | null>(null),
    [method, setMethod] = useState("upi"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<{
      reference: string;
      status: string;
    } | null>(null),
    [config, setConfig] = useState<{ enabled: boolean; mode: string } | null>(
      null,
    );
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  useEffect(() => {
    api("store/payment-config")
      .then(setConfig)
      .catch(() =>
        setError(
          "Payment options could not load. Please refresh and try again.",
        ),
      );
  }, []);
  function complete(order: { reference: string; status: string }) {
    setResult(order);
    setBusy(false);
    sessionStorage.removeItem("wbf-checkout-key");
    sessionStorage.removeItem("wbf-pending-store-order");
    if (buyNow) localStorage.removeItem("wbf-buy-now");
    else {
      const cart = JSON.parse(localStorage.getItem("wbf-cart") || "{}");
      for (const item of items) {
        cart[item.product.id] = Math.max(
          0,
          (cart[item.product.id] || 0) - item.quantity,
        );
        if (!cart[item.product.id]) delete cart[item.product.id];
      }
      localStorage.setItem("wbf-cart", JSON.stringify(cart));
    }
    onComplete();
  }
  async function reconcile() {
    const id = sessionStorage.getItem("wbf-pending-store-order");
    if (!id) return;
    try {
      const order = await api("store/order/" + id);
      if (
        [
          "paid",
          "processing",
          "shipped",
          "delivered",
          "fulfilled",
          "paid_review",
        ].includes(order.status)
      )
        complete(order);
      else
        setError(
          "Payment is not confirmed yet. You can retry the same checkout or check My Orders.",
        );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not check payment status.",
      );
    }
  }
  useEffect(() => {
    if (user) reconcile();
  }, [user?.id]);
  async function pay() {
    if (!address || busy) return;
    setBusy(true);
    setError("");
    try {
      const fingerprint = JSON.stringify({
        address,
        items: items.map((item) => ({
          id: item.product.id,
          quantity: item.quantity,
        })),
      });
      let saved;
      try {
        saved = JSON.parse(
          sessionStorage.getItem("wbf-checkout-key") || "null",
        );
      } catch {}
      const token =
        saved?.fingerprint === fingerprint ? saved.token : crypto.randomUUID();
      sessionStorage.setItem(
        "wbf-checkout-key",
        JSON.stringify({ fingerprint, token }),
      );
      const order = await api("store/checkout", "POST", {
        shippingAddress: address,
        address: Object.values(address).join(", "),
        items: items.map((item) => ({
          id: item.product.id,
          quantity: item.quantity,
        })),
        idempotencyKey: token,
      });
      sessionStorage.setItem("wbf-pending-store-order", order.id);
      if (!window.Razorpay)
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () =>
            reject(
              new Error("Secure checkout could not load. Please try again."),
            );
          document.body.appendChild(script);
        });
      const checkout = new window.Razorpay({
        key: order.key,
        order_id: order.providerId,
        amount: order.amount,
        currency: order.currency,
        name: "WBF E-Store",
        description: "Order " + order.reference,
        prefill: {
          name: address.name,
          email: user.email,
          contact: address.phone,
        },
        theme: { color: "#26773c" },
        config: {
          display: {
            blocks: {
              preferred: {
                name: "Selected payment method",
                instruments: [{ method }],
              },
            },
            sequence: ["block.preferred"],
            preferences: { show_default_blocks: true },
          },
        },
        handler: async (response: unknown) => {
          try {
            const verified = await api("store/verify", "POST", response);
            complete(verified);
          } catch (error) {
            setError(
              error instanceof Error
                ? error.message
                : "Payment verification is pending. Check My Orders before trying again.",
            );
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            reconcile();
          },
        },
      });
      checkout.on("payment.failed", () => {
        setError(
          "Payment was unsuccessful. Retry in secure checkout or choose another payment method.",
        );
      });
      checkout.open();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not open payment.";
      if (/expired|already completed|contents changed/.test(message))
        sessionStorage.removeItem("wbf-checkout-key");
      setError(message);
      setBusy(false);
    }
  }
  if (result)
    return (
      <section className="checkout-success shop-width">
        <CheckCircle2 size={62} />
        <p className="shop-kicker">
          {result.status === "paid_review"
            ? "PAYMENT RECEIVED"
            : "ORDER CONFIRMED"}
        </p>
        <h1>
          {result.status === "paid_review"
            ? "Your payment is being reviewed."
            : "Thank you for your order!"}
        </h1>
        <p>
          Order reference: <strong>{result.reference}</strong>
        </p>
        <p>
          {result.status === "paid_review"
            ? "Our team will confirm availability or arrange a refund. Your payment has been recorded."
            : "Your payment is verified. You can follow your order from My Account."}
        </p>
        <div>
          <a className="shop-primary" href="/user/?tab=store">
            View my orders <ArrowRight size={18} />
          </a>
          <a href="/store/">Continue shopping</a>
        </div>
      </section>
    );
  if (!items.length)
    return (
      <section className="checkout-empty shop-width">
        <h1>Your bag is empty</h1>
        <p>Add a product to continue to checkout.</p>
        <a className="shop-primary" href="/store/">
          Continue shopping <ArrowRight size={18} />
        </a>
      </section>
    );
  return (
    <section className="shop-checkout shop-width">
      <a className="shop-back" href="/store/?bag=1">
        <ArrowLeft size={17} />
        Back to shopping bag
      </a>
      <div className="checkout-heading">
        <div>
          <p className="shop-kicker">SECURE CHECKOUT</p>
          <h1>Make it yours.</h1>
        </div>
        <span>
          <LockKeyhole size={17} />
          Secure payments
        </span>
      </div>
      <div className="checkout-steps">
        <span className="complete">
          <Check size={15} />
          Bag
        </span>
        <i />
        <span className={step === 1 ? "active" : "complete"}>2. Delivery</span>
        <i />
        <span className={step === 2 ? "active" : ""}>3. Payment</span>
      </div>
      {error && <Notice error>{error}</Notice>}
      <div className="checkout-layout">
        <div className="checkout-main">
          <section className="checkout-section">
            <div className="checkout-section-title">
              <span>
                <ShieldCheck size={19} />
              </span>
              <h2>
                {user ? "Signed in as " + user.name : "Sign in to continue"}
              </h2>
              {user && <Check size={20} />}
            </div>
            {!authLoading && !user && (
              <div className="checkout-login">
                <p>
                  Sign in to save your delivery details and track your order.
                </p>
                <a
                  className="shop-primary"
                  href={
                    "/login/?next=" +
                    encodeURIComponent(
                      "/store/?checkout=1" + (buyNow ? "&buy=1" : ""),
                    )
                  }
                >
                  Sign in <ArrowRight size={17} />
                </a>
              </div>
            )}
          </section>
          <section className="checkout-section">
            <div className="checkout-section-title">
              <span>
                <MapPin size={19} />
              </span>
              <h2>Delivery address</h2>
              {address && (
                <button disabled={busy} onClick={() => setStep(1)}>
                  Change
                </button>
              )}
            </div>
            {step === 1 ? (
              <form
                className="checkout-address"
                onSubmit={(event) => {
                  event.preventDefault();
                  setAddress(
                    Object.fromEntries(
                      new FormData(event.currentTarget),
                    ) as Record<string, string>,
                  );
                  setStep(2);
                  setError("");
                }}
              >
                <div className="checkout-address-grid">
                  <Field
                    label="Full name"
                    name="name"
                    defaultValue={address?.name || user?.name}
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                  <Field
                    label="Mobile number"
                    name="phone"
                    type="tel"
                    defaultValue={address?.phone || user?.phone}
                    required
                    pattern="[0-9]{10}"
                    maxLength={10}
                    autoComplete="tel-national"
                  />
                  <Field
                    label="Pincode"
                    name="pincode"
                    defaultValue={address?.pincode}
                    required
                    pattern="[1-9][0-9]{5}"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="postal-code"
                  />
                  <Field
                    label="City"
                    name="city"
                    defaultValue={address?.city}
                    required
                    maxLength={100}
                    autoComplete="address-level2"
                  />
                </div>
                <Field
                  label="House number, building and street"
                  name="street"
                  defaultValue={address?.street}
                  required
                  maxLength={300}
                  autoComplete="street-address"
                />
                <Field
                  label="State"
                  name="state"
                  defaultValue={address?.state}
                  required
                  maxLength={100}
                  autoComplete="address-level1"
                />
                <button
                  className="shop-primary checkout-continue"
                  disabled={!user || authLoading}
                >
                  Deliver here <ArrowRight size={17} />
                </button>
              </form>
            ) : (
              <div className="checkout-address-saved">
                <strong>
                  {address?.name} · {address?.phone}
                </strong>
                <p>
                  {address?.street}, {address?.city}, {address?.state} –{" "}
                  {address?.pincode}
                </p>
              </div>
            )}
          </section>
          {step === 2 && (
            <section className="checkout-section">
              <div className="checkout-section-title">
                <span>
                  <CreditCard size={20} />
                </span>
                <h2>Payment options</h2>
              </div>
              <div className="checkout-payment-options">
                {[
                  {
                    id: "upi",
                    title: "UPI",
                    note: "Pay with supported UPI apps or scan a QR code.",
                    Icon: Smartphone,
                  },
                  {
                    id: "card",
                    title: "Credit / debit card",
                    note: "Pay securely with your preferred card.",
                    Icon: CreditCard,
                  },
                  {
                    id: "netbanking",
                    title: "Netbanking",
                    note: "Choose your bank in secure checkout.",
                    Icon: Landmark,
                  },
                ].map(({ id, title, note, Icon }) => (
                  <label key={id} className={method === id ? "selected" : ""}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={id}
                      checked={method === id}
                      disabled={busy}
                      onChange={() => setMethod(id)}
                    />
                    <Icon size={23} />
                    <span>
                      <strong>{title}</strong>
                      <small>{note}</small>
                    </span>
                  </label>
                ))}
              </div>
              {config && !config.enabled && (
                <Notice error>
                  Online payments are not enabled for this store yet. Your bag
                  is saved; you can return once checkout is available.
                </Notice>
              )}
              {config?.enabled && config.mode === "test" && (
                <p className="checkout-test-note">
                  Test payment mode — no real money will be charged.
                </p>
              )}
              <button
                className="shop-primary checkout-pay"
                disabled={busy || !config?.enabled || !user}
                onClick={pay}
              >
                {busy ? "Opening secure payment…" : "Pay " + money(total)}
                <LockKeyhole size={17} />
              </button>
              <button className="checkout-check-status" onClick={reconcile}>
                Check payment status
              </button>
              <p className="checkout-security">
                <ShieldCheck size={16} />
                Payment details are handled by Razorpay secure checkout.
              </p>
            </section>
          )}
        </div>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          {items.map(({ product, quantity, price }) => (
            <div className="checkout-summary-item" key={product.id}>
              {product.image ? (
                <img src={product.image} alt="" />
              ) : (
                <span>
                  <ShoppingProductIcon />
                </span>
              )}
              <div>
                <strong>{product.title}</strong>
                <small>Quantity: {quantity}</small>
              </div>
              <b>{money(price * quantity)}</b>
            </div>
          ))}
          <div className="checkout-price-row">
            <span>
              Items ({items.reduce((sum, item) => sum + item.quantity, 0)})
            </span>
            <strong>{money(total)}</strong>
          </div>
          <div className="checkout-price-row">
            <span>Delivery</span>
            <strong>No extra charge</strong>
          </div>
          <div className="checkout-price-row checkout-total">
            <span>Total payable</span>
            <strong>{money(total)}</strong>
          </div>
          <p>
            <ShieldCheck size={17} />
            Secure payment. Track your purchases in My Orders.
          </p>
        </aside>
      </div>
    </section>
  );
}
function ShoppingProductIcon() {
  return <CreditCard size={24} />;
}
export function StoreOrder({ id }: { id: string }) {
  const { user, authLoading } = useSite();
  const [order, setOrder] = useState<any>(null),
    [error, setError] = useState("");
  async function load() {
    setError("");
    try {
      setOrder(await api("store/order/" + encodeURIComponent(id)));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load order.",
      );
    }
  }
  useEffect(() => {
    if (user) load();
  }, [id, user?.id]);
  if (authLoading) return <Loading />;
  if (!user)
    return (
      <section className="checkout-empty shop-width">
        <h1>Sign in to view your order</h1>
        <a
          className="shop-primary"
          href={"/login/?next=" + encodeURIComponent("/store/?order=" + id)}
        >
          Sign in
        </a>
      </section>
    );
  return (
    <section className="shop-checkout shop-width">
      <a className="shop-back" href="/user/?tab=store">
        <ArrowLeft size={17} />
        My orders
      </a>
      {error && <Notice error>{error}</Notice>}
      {!order ? (
        <Loading />
      ) : (
        <>
          <div className="checkout-heading">
            <div>
              <p className="shop-kicker">YOUR ORDER</p>
              <h1>{order.reference}</h1>
            </div>
            <button className="shop-primary checkout-continue" onClick={load}>
              Refresh status
            </button>
          </div>
          <div className="checkout-layout">
            <div className="checkout-section">
              <div className="checkout-section-title">
                <ShieldCheck size={22} />
                <h2>
                  {(
                    {
                      payment_pending: "Awaiting payment",
                      paid: "Order confirmed",
                      processing: "Preparing your order",
                      shipped: "Shipped",
                      delivered: "Delivered",
                      fulfilled: "Delivered",
                      paid_review: "Payment received — availability review",
                      expired: "Checkout expired",
                      cancelled: "Cancelled",
                      refunded: "Refunded",
                      inquiry: "Historical request",
                    } as Record<string, string>
                  )[order.status] || order.status}
                </h2>
              </div>
              <div className="checkout-address-saved">
                <strong>Delivery address</strong>
                <p>{order.address}</p>
              </div>
              <div className="checkout-address-saved">
                <strong>Order date</strong>
                <p>{new Date(order.created_at).toLocaleDateString("en-IN")}</p>
              </div>
            </div>
            <aside className="checkout-summary">
              <h2>Items purchased</h2>
              {order.items.map((item: any, index: number) => (
                <div className="checkout-summary-item" key={index}>
                  <div>
                    <strong>{item.title}</strong>
                    <small>Quantity: {item.quantity}</small>
                  </div>
                  <b>{money(item.unit_amount * item.quantity)}</b>
                </div>
              ))}
              <div className="checkout-price-row checkout-total">
                <span>Total</span>
                <strong>{money(order.amount)}</strong>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
