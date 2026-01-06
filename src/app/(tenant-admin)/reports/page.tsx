"use client";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui-components";
import { IconKey } from "@/components/ui-components/Icon";
import { useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { setHeaderValue } from "@/redux/slice/commonSlice";

const reports: { title: string; url: string; icon: IconKey }[] = [
  { title: "CDRs", url: "reports/tenant-cdrs", icon: "CDRs" },
  { title: "Live Calls", url: "reports/tenant-live-call", icon: "liveCalls" },
  { title: "Missed Call", url: "reports/tenant-missedcall", icon: "MissedCall" },
  { title: "Call Queue Report", url: "reports/tenant-call-queue", icon: "CallQueue" },
  { title: "Dropped Calls Report", url: "reports/tenant-dropped-calls", icon: "DroppedCalls" },
  { title: "Realtime Report", url: "reports/tenant-realtime-report", icon: "Realtimereport" },
  { title: "Lead Report", url: "reports/tenant-lead-report", icon: "LeadReport" },
  { title: "Campaign Report", url: "reports/tenant-campaign-report", icon: "CampaignReport" },
  { title: "VoiceBroadcast Report", url: "reports/tenant-voicebroadcast-report", icon: "Voicebroadcasting" },
  { title: "User Performance", url: "reports/tenant-user-performance", icon: "UserPerformance" },
  { title: "Login Logout Report", url: "reports/tenant-loginLogout", icon: "loginlogoutreport" },
  { title: "Voicemail", url: "reports/tenant-voicemail", icon: "Voicemail" },
  { title: "Sticky Agent Report", url: "reports/tenant-sticky-agent-report", icon: "StickyAgentReport" },
  // { title: "Recordings", url: "reports/tenant-recording", icon: "Recording" },
  { title: "Dids", url: "reports/tenant-did-report", icon: "DIDCALLERID" },
  { title: "Omni-Channel Report", url: "reports/tenant-omni-channel-report", icon: "MessagingChannel" },
];

export default function ReportsPage() {
   const dispatch = useAppDispatch();
  useEffect(() => {
    // Reports landing page par child title clear
    dispatch(setHeaderValue(""));
  }, [dispatch]);
  const router = useRouter();
  return (
    <div className="px-6 py-6 min-h-screen bg-[#f3f6fa]">
  <div
    className="grid gap-6 justify-center"
    style={{
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 310px))",
    }}
  >
    {reports?.map((report) => (
      <div
        key={report.url}
        className="cursor-pointer bg-white rounded-2xl shadow-md p-8 flex flex-col items-center justify-center transition hover:shadow-lg border border-gray-100"
        style={{
          background: "linear-gradient(135deg, #f8fafc 60%, #e0e7ef 100%)",
          minHeight: 180,
          position: "relative",
          overflow: "hidden",
           // optional, but not needed if grid is set
        }}
        
        // onClick={() => router.push(report.url)}
        onClick={() => {
  dispatch(setHeaderValue(report.title)); // 👈 child title
  router.push(`/${report.url}`);          // 👈 correct route
}}
      >
        <div className="mb-4">
          <span className="inline-block w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-4xl text-blue-200">
            <Icon name={report.icon} height={20} width={30} />
          </span>
        </div>
        <div className="text-lg font-bold text-gray-600 text-center">{report.title}</div>
      </div>
    ))}
  </div>
</div>
    
    
  );
}
