import { redirect } from "next/navigation";

// Payment only starts from the cart, where the order and the amount are known.
// (This page used to show the QR code on its own, which could take a payment with no order behind it.)
export default function PayPage() {
  redirect("/cart");
}