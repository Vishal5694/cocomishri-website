import type { Metadata } from "next";
import { AccountClient } from "./AccountClient";
import { accountPageContent } from "@/content/pages/account";

export const metadata: Metadata = {
  title: accountPageContent.metaTitle,
};

export default function AccountPage() {
  return <AccountClient />;
}
