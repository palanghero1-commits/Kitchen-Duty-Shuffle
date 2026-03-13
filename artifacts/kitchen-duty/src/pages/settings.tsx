import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetNotificationSettings, useUpdateNotificationSettings } from "@workspace/api-client-react";
import { Card, Button, Input } from "@/components/ui-elements";
import { Loader2, Bell, Clock, CalendarDays, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: settings, isLoading } = useGetNotificationSettings();
  
  const updateMutation = useUpdateNotificationSettings({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/notifications/settings"] });
        toast({ title: "Settings saved", description: "Your notification preferences have been updated." });
      }
    }
  });

  const [form, setForm] = useState({
    pushEnabled: false,
    localAlarmEnabled: false,
    reminderTime: "09:00",
    reminderDays: [] as number[]
  });

  useEffect(() => {
    if (settings) {
      setForm({
        pushEnabled: settings.pushEnabled,
        localAlarmEnabled: settings.localAlarmEnabled,
        reminderTime: settings.reminderTime || "09:00",
        reminderDays: settings.reminderDays || []
      });
    }
  }, [settings]);

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const handleSave = () => {
    updateMutation.mutate({ data: form });
  };

  const toggleDay = (day: number) => {
    setForm(prev => ({
      ...prev,
      reminderDays: prev.reminderDays.includes(day) 
        ? prev.reminderDays.filter(d => d !== day)
        : [...prev.reminderDays, day].sort()
    }));
  };

  const requestBrowserPermission = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setForm(prev => ({ ...prev, pushEnabled: true }));
      toast({ title: "Notifications Enabled", description: "You will now receive desktop alerts." });
    }
  };

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold">Notifications</h1>
        <p className="text-muted-foreground">Manage how and when you're reminded about kitchen duty.</p>
      </div>

      <Card className="space-y-8">
        {/* Permission Setup */}
        <div className="flex items-start justify-between p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
          <div>
            <h3 className="font-bold flex items-center gap-2 text-orange-900">
              <Bell className="w-5 h-5 text-orange-500" /> Push Notifications
            </h3>
            <p className="text-sm text-orange-800/70 mt-1">Receive alerts directly on your device when it's your turn.</p>
          </div>
          <Button 
            variant={form.pushEnabled ? "outline" : "primary"} 
            size="sm"
            onClick={form.pushEnabled ? () => setForm(p => ({...p, pushEnabled: false})) : requestBrowserPermission}
          >
            {form.pushEnabled ? "Disable" : "Enable"}
          </Button>
        </div>

        {/* Local Alarms */}
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <Bell className="w-5 h-5 text-muted-foreground" /> In-App Reminders
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Show a visual banner inside the app when duty is due.</p>
          </div>
          <button 
            onClick={() => setForm(p => ({...p, localAlarmEnabled: !p.localAlarmEnabled}))}
            className={`w-12 h-6 rounded-full transition-colors relative ${form.localAlarmEnabled ? 'bg-primary' : 'bg-border'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${form.localAlarmEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* Time settings */}
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" /> Reminder Time
          </h3>
          <Input 
            type="time" 
            value={form.reminderTime}
            onChange={(e) => setForm(p => ({...p, reminderTime: e.target.value}))}
            className="w-full sm:max-w-[200px]"
          />
        </div>

        {/* Day settings */}
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-muted-foreground" /> Reminder Days
          </h3>
          <div className="flex flex-wrap gap-2">
            {days.map((day, i) => {
              const active = form.reminderDays.includes(i);
              return (
                <button
                  key={day}
                  onClick={() => toggleDay(i)}
                  className={`px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 border-2 ${
                    active ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-border text-muted-foreground hover:border-muted-foreground/30'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-border flex justify-end">
          <Button 
            onClick={handleSave} 
            isLoading={updateMutation.isPending}
            className="w-full sm:w-auto"
          >
            Save Preferences
          </Button>
        </div>
      </Card>
    </div>
  );
}
