import { Hero } from "@/components/home/Hero";
import { MoodSelector } from "@/components/home/MoodSelector";
import { RecoveryPaths } from "@/components/home/RecoveryPaths";
import { FeaturedBlogs } from "@/components/home/FeaturedBlogs";
import { SubscriptionPreview } from "@/components/home/SubscriptionPreview";

export default function Home() {
  return (
    <>
      <Hero />
      <MoodSelector />
      <RecoveryPaths />
      <FeaturedBlogs />
      <SubscriptionPreview />
    </>
  );
}
