import { NextRequest } from "next/server";
import { stripe } from "../../../lib/stripe";
import { createClient } from "../../lib/supabase/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.supabase_user_id;
      if (!userId || !session.subscription) break;

      const sub = await stripe.subscriptions.retrieve(
        session.subscription as string
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const periodEnd = (sub as any).current_period_end as number | undefined;

      await supabase.from("subscriptions").upsert({
        user_id: userId,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: sub.id,
        status: "active",
        current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      });
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const customer = await stripe.customers.retrieve(sub.customer as string);
      if (customer.deleted) break;

      const userId = (customer as Stripe.Customer).metadata?.supabase_user_id;
      if (!userId) break;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedPeriodEnd = (sub as any).current_period_end as number | undefined;
      await supabase
        .from("subscriptions")
        .update({
          status: sub.status === "active" ? "active" : sub.status === "canceled" ? "canceled" : "past_due",
          current_period_end: updatedPeriodEnd ? new Date(updatedPeriodEnd * 1000).toISOString() : null,
          stripe_subscription_id: sub.id,
        })
        .eq("user_id", userId);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const customer = await stripe.customers.retrieve(sub.customer as string);
      if (customer.deleted) break;

      const userId = (customer as Stripe.Customer).metadata?.supabase_user_id;
      if (!userId) break;

      await supabase
        .from("subscriptions")
        .update({ status: "canceled", stripe_subscription_id: null })
        .eq("user_id", userId);
      break;
    }
  }

  return Response.json({ received: true });
}
