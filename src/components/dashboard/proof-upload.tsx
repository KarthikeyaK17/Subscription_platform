"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2, UploadCloud, CheckCircle2, XCircle } from "lucide-react";

interface ProofUploadProps {
  winnerId: string;
  onSuccess?: () => void;
}

export function ProofUpload({ winnerId, onSuccess }: ProofUploadProps) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optional: Basic file type/size validation
    if (!file.type.startsWith("image/")) {
      setStatus("error");
      setMessage("Please upload an image file (PNG/JPG).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setStatus("error");
      setMessage("File size exceeds 5MB limit.");
      return;
    }

    setIsUploading(true);
    setStatus("idle");
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("winnerId", winnerId);

    try {
      const response = await fetch("/api/winners/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setStatus("success");
      setMessage("Proof uploaded successfully! Awaiting review.");
      router.refresh();
      onSuccess?.();
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to upload proof");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative group">
        <input
          type="file"
          id={`upload-${winnerId}`}
          className="hidden"
          accept="image/*"
          onChange={handleUpload}
          disabled={isUploading || status === "success"}
        />
        <label
          htmlFor={`upload-${winnerId}`}
          className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 transition-all ${
            status === "success"
              ? "border-green-500/20 bg-green-500/5 text-green-500"
              : status === "error"
              ? "border-red-500/20 bg-red-500/5 text-red-500 hover:border-red-500/30"
              : "border-white/10 bg-white/4 hover:bg-white/6 hover:border-white/20"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-sm font-medium">Uploading...</span>
            </>
          ) : status === "success" ? (
            <>
              <CheckCircle2 className="h-6 w-6" />
              <span className="text-sm font-medium">Upload Complete</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-6 w-6 opacity-60 group-hover:opacity-100 transition-opacity" />
              <div className="text-center">
                <span className="block text-sm font-medium">Click to upload proof</span>
                <span className="text-xs opacity-60">PNG, JPG up to 5MB</span>
              </div>
            </>
          )}
        </label>
      </div>

      {message && (
        <p className={`text-xs text-center ${status === "error" ? "text-red-500" : "text-green-500"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
