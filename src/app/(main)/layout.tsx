import { PwaInstallBanner } from "@/components/molecules/PwaInstallBanner";
import { BottomTabBar } from "@/components/organisms/BottomTabBar";
import { getViewer } from "@/lib/auth/viewer";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  return (
    <>
      <main className="main-content">{children}</main>
      <PwaInstallBanner />
      {viewer && <BottomTabBar isAdmin={viewer.isAdmin} />}
    </>
  );
}
