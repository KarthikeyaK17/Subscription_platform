"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Pencil, Check, X } from "lucide-react";
import type { Score } from "@/types/domain";

interface UserScoreEditorProps {
  userId: string;
  userName: string;
}

export function UserScoreEditor({ userId, userName }: UserScoreEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scores, setScores] = useState<Score[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchScores = async () => {
    setIsLoading(true);
    setIsOpen(true);
    try {
      const response = await fetch(`/api/admin/users/scores?userId=${userId}`);
      const data = await response.json();
      setScores(data.scores || []);
    } catch (err) {
      alert("Failed to fetch scores");
    } finally {
      setIsLoading(false);
    }
  };

  const handleScoreChange = (scoreId: string, value: number) => {
    setScores(prev => prev.map(s => s.id === scoreId ? { ...s, stablefordScore: value } : s));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/users/scores", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, scores }),
      });

      if (!response.ok) throw new Error("Save failed");
      setIsOpen(false);
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) {
    return (
      <Button variant="ghost" size="sm" onClick={fetchScores} className="h-8 rounded-full px-3 text-xs">
        <Pencil className="mr-1.5 h-3 w-3" /> Edit Scores
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm p-4">
      <Card className="w-full max-w-lg rounded-[32px] p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Edit Scores: {userName}</h3>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-sun" />
          </div>
        ) : (
          <div className="space-y-4">
            {scores.map((score) => (
              <div key={score.id} className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-white/4">
                <span className="text-sm text-muted">{new Date(score.scoreDate).toLocaleDateString()}</span>
                <Input
                  type="number"
                  min="1"
                  max="45"
                  value={score.stablefordScore}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleScoreChange(score.id, parseInt(e.target.value))}
                  className="w-24 rounded-xl text-center font-bold"
                />
              </div>
            ))}

            <div className="pt-6 flex gap-3">
              <Button variant="ghost" className="flex-1 rounded-2xl" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button 
                className="flex-1 rounded-2xl bg-sun text-ink font-bold" 
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                Save All
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
