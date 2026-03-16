import { useState } from "react";
import ElderNavigation from "@/components/ElderNavigation";
import ChatView from "@/components/ChatView";
import RemindersView from "@/components/RemindersView";
import DevotionalView from "@/components/DevotionalView";
import ProfileView from "@/components/ProfileView";

type IndexProps = {
  initialTab?: "chat" | "reminders" | "devotional" | "profile";
};

const Index = ({ initialTab = "chat" }: IndexProps) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-lg mx-auto relative">
      <div className="flex-1 overflow-hidden">
        {activeTab === "chat" && <ChatView />}
        {activeTab === "reminders" && <RemindersView />}
        {activeTab === "devotional" && <DevotionalView />}
        {activeTab === "profile" && <ProfileView />}
      </div>
      <ElderNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
