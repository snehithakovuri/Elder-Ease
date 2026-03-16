import { MessageCircle, Bell, Music, Heart, User } from "lucide-react";
import { motion } from "framer-motion";

interface ElderNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'devotional', label: 'Bhajans', icon: Music },
  { id: 'profile', label: 'My Info', icon: User },
];

export default function ElderNavigation({ activeTab, onTabChange }: ElderNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border elder-shadow-warm">
      <div className="flex justify-around items-center px-2 py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="relative flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors min-w-[72px]"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 elder-gradient-warm rounded-lg"
                  transition={{ type: "spring", duration: 0.5 }}
                />
              )}
              <Icon
                size={28}
                className={`relative z-10 transition-colors ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`}
              />
              <span
                className={`relative z-10 text-sm font-semibold transition-colors ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
