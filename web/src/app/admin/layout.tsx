import type { ReactNode } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { Container } from "@/components/site-layout";

export const metadata = { title: "Administração" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="py-8">
      <AdminFrame>{children}</AdminFrame>
    </Container>
  );
}
