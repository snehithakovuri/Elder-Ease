import { useState } from "react";
import { Plus, Bell, Pill, Calendar, Clock, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Reminder, getReminders, saveReminders } from "@/lib/memory";

const typeConfig = {
  medicine: { icon: Pill, label: 'Medicine', emoji: '💊' },
  appointment: { icon: Calendar, label: 'Appointment', emoji: '📅' },
  prayer: { icon: Bell, label: 'Prayer', emoji: '🙏' },
  other: { icon: Clock, label: 'Other', emoji: '⏰' },
};

export default function RemindersView() {
  const [reminders, setReminders] = useState<Reminder[]>(() => getReminders());
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("08:00");
  const [newType, setNewType] = useState<Reminder['type']>('medicine');

  const addReminder = () => {
    if (!newTitle.trim()) return;
    const reminder: Reminder = {
      id: Date.now().toString(),
      title: newTitle,
      time: newTime,
      type: newType,
      enabled: true,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    };
    const updated = [...reminders, reminder];
    setReminders(updated);
    saveReminders(updated);
    setNewTitle("");
    setNewTime("08:00");
    setShowAdd(false);
  };

  const toggleReminder = (id: string) => {
    const updated = reminders.map(r =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    setReminders(updated);
    saveReminders(updated);
  };

  const deleteReminder = (id: string) => {
    const updated = reminders.filter(r => r.id !== id);
    setReminders(updated);
    saveReminders(updated);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="elder-gradient-warm px-6 py-4 rounded-b-2xl elder-shadow-warm">
        <h1 className="text-elder-lg font-display text-primary-foreground font-bold">
          My Reminders ⏰
        </h1>
        <p className="text-primary-foreground/80 text-elder-sm">
          Never miss anything important
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-28 space-y-3">
        {reminders.length === 0 && !showAdd && (
          <div className="text-center py-12">
            <Bell size={64} className="mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-elder-base text-muted-foreground">
              No reminders yet. Tap the button below to add one!
            </p>
          </div>
        )}

        <AnimatePresence>
          {reminders.map((reminder) => {
            const config = typeConfig[reminder.type];
            return (
              <motion.div
                key={reminder.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`bg-card border border-border rounded-2xl p-5 elder-shadow-soft transition-opacity ${!reminder.enabled ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <span className="text-3xl">{config.emoji}</span>
                    <div>
                      <h3 className="text-elder-base font-bold text-foreground">{reminder.title}</h3>
                      <p className="text-elder-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock size={16} /> {reminder.time} · {config.label}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleReminder(reminder.id)} className="text-primary">
                      {reminder.enabled ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                    </button>
                    <button onClick={() => deleteReminder(reminder.id)} className="text-destructive/60 hover:text-destructive">
                      <Trash2 size={24} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Add Reminder Form */}
        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-card border-2 border-primary/30 rounded-2xl p-5 space-y-4"
            >
              <h3 className="text-elder-base font-display font-bold">Add New Reminder</h3>
              
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Take blood pressure medicine"
                className="w-full px-4 py-3 text-elder-base bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring"
              />

              <div className="flex gap-3">
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="flex-1 px-4 py-3 text-elder-base bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(Object.keys(typeConfig) as Reminder['type'][]).map((type) => {
                  const config = typeConfig[type];
                  return (
                    <button
                      key={type}
                      onClick={() => setNewType(type)}
                      className={`px-4 py-2 rounded-xl text-elder-sm font-semibold transition-colors ${
                        newType === type
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground'
                      }`}
                    >
                      {config.emoji} {config.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAdd(false)}
                  className="flex-1 px-4 py-3 text-elder-base font-semibold bg-secondary text-secondary-foreground rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={addReminder}
                  disabled={!newTitle.trim()}
                  className="flex-1 px-4 py-3 text-elder-base font-semibold elder-gradient-warm text-primary-foreground rounded-xl disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showAdd && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAdd(true)}
            className="w-full py-4 text-elder-base font-bold elder-gradient-warm text-primary-foreground rounded-2xl flex items-center justify-center gap-2 elder-shadow-warm"
          >
            <Plus size={28} /> Add Reminder
          </motion.button>
        )}
      </div>
    </div>
  );
}
