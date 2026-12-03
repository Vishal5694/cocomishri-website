import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Checkout",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return (
    <section className="py-16 lg:py-24">
      <Container className="flex flex-col items-center text-center space-y-5 max-w-lg">
        <h1 className="font-heading text-[32px] lg:text-[38px] leading-[1.2] font-medium text-cocoa-900">
          Checkout opens soon
        </h1>
        <p className="text-sm sm:text-base text-cocoa-700">
          We&apos;re putting the last pieces together. Your bag is saved.
        </p>
        <Link href="/bag">
          <Button variant="primary">Back to bag</Button>
        </Link>
      </Container>
    </section>
  );
}
