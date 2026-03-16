import { useState } from "react";
import { User, Users, Heart, Save, Plus, X } from "lucide-react";
import { motion } from "framer-motion";
import { getMemory, saveMemory, UserMemory } from "@/lib/memory";

export default function ProfileView() {

  const [memory, setMemory] = useState<UserMemory>(() => getMemory());
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRelation, setNewMemberRelation] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveMemory(memory);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addFamilyMember = () => {
    if (!newMemberName.trim() || !newMemberRelation.trim()) return;
    setMemory(prev => ({
      ...prev,
      familyMembers: [...prev.familyMembers, { name: newMemberName, relation: newMemberRelation }],
    }));
    setNewMemberName("");
    setNewMemberRelation("");
  };

  const removeFamilyMember = (index: number) => {
    setMemory(prev => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="elder-gradient-warm px-6 py-4 rounded-b-2xl elder-shadow-warm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-elder-lg font-display text-primary-foreground font-bold">
              My Information 👤
            </h1>
            <p className="text-primary-foreground/80 text-elder-sm">
              Help me remember you better
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-28 space-y-6">
        {/* Name */}
        <div className="bg-card border border-border rounded-2xl p-5 elder-shadow-soft space-y-3">
          <label className="flex items-center gap-2 text-elder-base font-display font-bold text-foreground">
            <User size={24} className="text-primary" /> Your Name
          </label>
          <input
            type="text"
            value={memory.name}
            onChange={(e) => setMemory(prev => ({ ...prev, name: e.target.value }))}
            placeholder="What should I call you?"
            className="w-full px-4 py-3 text-elder-base bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Family Members */}
        <div className="bg-card border border-border rounded-2xl p-5 elder-shadow-soft space-y-4">
          <label className="flex items-center gap-2 text-elder-base font-display font-bold text-foreground">
            <Users size={24} className="text-primary" /> Family Members
          </label>
          
          {memory.familyMembers.map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 bg-secondary/50 rounded-xl px-4 py-3"
            >
              <span className="text-2xl">💕</span>
              <div className="flex-1">
                <p className="text-elder-sm font-bold">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.relation}</p>
              </div>
              <button onClick={() => removeFamilyMember(index)} className="text-muted-foreground hover:text-destructive">
                <X size={20} />
              </button>
            </motion.div>
          ))}

          <div className="flex gap-2">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="Name"
              className="flex-1 px-3 py-2 text-elder-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="text"
              value={newMemberRelation}
              onChange={(e) => setNewMemberRelation(e.target.value)}
              placeholder="Relation"
              className="flex-1 px-3 py-2 text-elder-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={addFamilyMember}
              disabled={!newMemberName.trim() || !newMemberRelation.trim()}
              className="p-2 rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
            >
              <Plus size={24} />
            </button>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-card border border-border rounded-2xl p-5 elder-shadow-soft space-y-3">
          <label className="flex items-center gap-2 text-elder-base font-display font-bold text-foreground">
            <Heart size={24} className="text-primary" /> Preferences & Interests
          </label>
          <textarea
            value={memory.preferences.join('\n')}
            onChange={(e) => setMemory(prev => ({ ...prev, preferences: e.target.value.split('\n').filter(Boolean) }))}
            placeholder="One per line, e.g.&#10;Loves gardening&#10;Enjoys morning walks&#10;Prefers Krishna bhajans"
            rows={4}
            className="w-full px-4 py-3 text-elder-base bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        {/* Save Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          className="w-full py-4 text-elder-base font-bold elder-gradient-warm text-primary-foreground rounded-2xl flex items-center justify-center gap-2 elder-shadow-warm"
        >
          <Save size={24} />
          {saved ? '✅ Saved!' : 'Save My Information'}
        </motion.button>
      </div>
    </div>
  );
}
