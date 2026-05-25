import { redirect } from "next/navigation";

/** Alias: subscriptions live under Personal Finance OS at `/finance/subscriptions`. */
export default function SubscriptionsAliasPage() {
  redirect("/finance/subscriptions");
}
