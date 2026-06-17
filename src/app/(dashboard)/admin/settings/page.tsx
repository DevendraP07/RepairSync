"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Settings, Shield, Bell, Database, Palette } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default function AdminSettingsPage() {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [autoAssign, setAutoAssign] = useState(false);
  const [maxCapacity, setMaxCapacity] = useState("10");

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">System Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure platform-wide settings</p>
      </div>

      {/* Notification Settings */}
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" /> Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Email Notifications</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Send email alerts to users</p>
            </div>
            <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">SMS Notifications</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Send SMS alerts (dummy)</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Demo Only</Badge>
              <Switch checked={smsNotifs} onCheckedChange={setSmsNotifs} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Settings */}
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="w-4 h-4 text-primary" /> Service Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Auto-assign Technicians</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Automatically assign available technicians</p>
            </div>
            <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
          </div>
          <Separator />
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Max Tasks per Technician</Label>
            <Input
              type="number"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(e.target.value)}
              className="w-32"
            />
            <p className="text-xs text-muted-foreground">Maximum simultaneous tasks per technician</p>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" /> Security & Access
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Maintenance Mode</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Temporarily disable public access</p>
            </div>
            <div className="flex items-center gap-2">
              {maintenanceMode && <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Active</Badge>}
              <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" /> System Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "Platform", value: "RepairSync v1.0" },
            { label: "Database", value: "Convex (Real-time)" },
            { label: "Auth", value: "BetterAuth" },
            { label: "Environment", value: "Development" },
          ].map((item) => (
            <div key={item.label} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button className="w-full" onClick={() => toast.success("Settings saved!")}>
        Save Settings
      </Button>
    </div>
  );
}