import { Suspense } from "react";
import Explore from "@/components/Explore";

export default function Home() {
  return <Suspense fallback={null}><Explore /></Suspense>;
}
