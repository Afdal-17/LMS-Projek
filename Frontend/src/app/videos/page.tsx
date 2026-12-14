import type { Metadata } from "next";
import VideoTutorialsPage from "@/components/videos/video-tutorials-page";

export const metadata: Metadata = {
  title: "Video Tutorial | Corporate LMS",
  description: "Panduan visual untuk menggunakan sistem dan prosedur kerja.",
};

export default function Page() {
  return <VideoTutorialsPage />;
}
