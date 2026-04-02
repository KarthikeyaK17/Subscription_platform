"use client";

import { useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function TestEmailPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("Test Email - Fairway for Good");
  const [html, setHtml] = useState("<p>This is a test email from the Fairway for Good admin dashboard.</p>");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, html }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send email");
      }

      setStatus("success");
      setMessage("Test email sent successfully!");
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "An unexpected error occurred");
    }
  };

  return (
    <AdminShell
      title="Test Email"
      description="Send a test email using the Resend configuration to verify the integration is working correctly."
    >
      <Card className="max-w-2xl rounded-[32px] p-8 shadow-sm">
        <form onSubmit={handleSend} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="to" className="text-sm font-medium text-muted">
              Recipient Email
            </label>
            <Input
              id="to"
              type="email"
              placeholder="recipient@example.com"
              required
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-2xl"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="subject" className="text-sm font-medium text-muted">
              Subject
            </label>
            <Input
              id="subject"
              placeholder="Enter subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-2xl"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="html" className="text-sm font-medium text-muted">
              Email Content (HTML)
            </label>
            <Textarea
              id="html"
              placeholder="<p>Hello world</p>"
              required
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              className="min-h-[150px] rounded-2xl"
            />
          </div>

          <Button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-2xl py-6 text-base font-semibold"
          >
            {status === "loading" ? "Sending..." : "Send Test Email"}
          </Button>

          {status === "success" && (
            <div className="flex items-center gap-2 rounded-2xl bg-green-500/10 p-4 text-sm text-green-500">
              <CheckCircle2 className="h-5 w-5" />
              {message}
            </div>
          )}

          {status === "error" && (
            <div className="flex items-center gap-2 rounded-2xl bg-red-500/10 p-4 text-sm text-red-500">
              <AlertCircle className="h-5 w-5" />
              {message}
            </div>
          )}
        </form>
      </Card>
    </AdminShell>
  );
}
