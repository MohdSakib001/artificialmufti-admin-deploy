import ForceUpdatePanel from "@/components/settings/ForceUpdatePanel";
import NotificationJobsPanel from "@/components/settings/NotificationJobsPanel";
import LanguagesPanel from "@/components/settings/LanguagesPanel";
import TalkToMuftiPanel from "@/components/settings/TalkToMuftiPanel";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Settings</h1>
      <TalkToMuftiPanel />
      <ForceUpdatePanel />
      <NotificationJobsPanel />
      <LanguagesPanel />
    </div>
  );
}
