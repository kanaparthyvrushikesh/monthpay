import { Outlet } from "react-router-dom";
import { BottomNav } from "./BottomNav";

export default function AppShell() {
  return (
    <div className="relative mx-auto min-h-screen w-full max-w-md bg-background text-foreground">
      <main className="pb-32">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}