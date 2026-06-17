"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useState, useEffect } from "react";
import {
  Wrench, Clock, Shield, Star, ArrowRight,
  CheckCircle, Zap, Users, Menu, X,
  ChevronRight, Hammer, Settings, Bell,
  CreditCard, BarChart3, MapPin,
} from "lucide-react";

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      }`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Wrench className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">RepairSync</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {["Features", "How it Works", "Pricing"].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/50 transition-all">
                {item}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="hidden sm:block">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="gap-1.5">
                Get Started <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <button
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md px-6 py-4 space-y-2">
            {["Features", "How it Works"].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/50 transition-all">
                {item}
              </a>
            ))}
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" size="sm" className="w-full mt-2">Sign In</Button>
            </Link>
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-28 pb-20 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-20 right-10 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10 animate-pulse">
              <Zap className="w-3 h-3 mr-1" /> Real-time Repair Management Platform
            </Badge>
            <h1 className="text-5xl md:text-7xl font-black text-foreground leading-[1.05] mb-6 tracking-tight">
              Professional Repairs,{" "}
              <span className="text-primary relative">
                Simplified
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 10 Q75 2 150 8 Q225 14 298 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-primary opacity-40"/>
                </svg>
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Submit repair requests, get matched with verified technicians, and track every step in real time. Built for customers, technicians, managers, and admins.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="gap-2 px-8 h-12 text-base shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:scale-105 transition-all">
                  Start Free Today <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="px-8 h-12 text-base hover:scale-105 transition-all">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* Dashboard preview card */}
          <div className="relative mx-auto max-w-4xl">
            <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
              {/* Fake browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="bg-background rounded-md px-3 py-1 text-xs text-muted-foreground text-center">
                    repairsync.app/dashboard
                  </div>
                </div>
              </div>
              {/* Dashboard mockup */}
              <div className="p-6 bg-background">
                <div className="flex gap-4">
                  {/* Sidebar mockup */}
                  <div className="w-48 shrink-0 hidden md:block">
                    <div className="space-y-1">
                      {["Dashboard", "My Requests", "Notifications", "Payments", "Profile"].map((item, i) => (
                        <div key={item} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs ${i === 0 ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:bg-muted"}`}>
                          <div className="w-3 h-3 rounded bg-current opacity-60" />
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Content mockup */}
                  <div className="flex-1 space-y-4">
                    {/* Stats row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: "Total Requests", val: "12", color: "bg-blue-500" },
                        { label: "In Progress", val: "3", color: "bg-purple-500" },
                        { label: "Completed", val: "8", color: "bg-green-500" },
                        { label: "Pending", val: "1", color: "bg-amber-500" },
                      ].map((s) => (
                        <div key={s.label} className="bg-muted/40 rounded-xl p-3 border border-border">
                          <div className={`w-2 h-2 rounded-full ${s.color} mb-2`} />
                          <div className="text-xl font-bold text-foreground">{s.val}</div>
                          <div className="text-[10px] text-muted-foreground">{s.label}</div>
                        </div>
                      ))}
                    </div>
                    {/* Requests list mockup */}
                    <div className="bg-muted/20 rounded-xl border border-border p-3 space-y-2">
                      {[
                        { title: "Kitchen Sink Repair", status: "In Progress", priority: "High", color: "bg-purple-100 text-purple-700" },
                        { title: "AC Unit Servicing", status: "Assigned", priority: "Medium", color: "bg-blue-100 text-blue-700" },
                        { title: "Electrical Wiring Fix", status: "Completed", priority: "Urgent", color: "bg-green-100 text-green-700" },
                      ].map((r) => (
                        <div key={r.title} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                              <Wrench className="w-3 h-3 text-primary" />
                            </div>
                            <span className="text-xs font-medium text-foreground">{r.title}</span>
                          </div>
                          <div className="flex gap-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${r.color}`}>{r.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Glow under card */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-8 bg-primary/20 blur-xl rounded-full" />
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-16 border-y border-border bg-muted/20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "500+", label: "Verified Technicians", icon: <Users className="w-5 h-5" /> },
              { value: "10k+", label: "Repairs Completed", icon: <CheckCircle className="w-5 h-5" /> },
              { value: "4.9★", label: "Average Rating", icon: <Star className="w-5 h-5" /> },
              { value: "<2h", label: "Avg Response Time", icon: <Clock className="w-5 h-5" /> },
            ].map((s) => (
              <div key={s.label} className="group">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                  {s.icon}
                </div>
                <div className="text-3xl font-black text-foreground mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Features</Badge>
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4">Everything you need</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A complete platform for customers, technicians, service managers, and administrators.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: <Clock className="w-5 h-5" />, title: "Real-Time Tracking", desc: "Track your repair request status live — from submission to completion. No more guessing.", color: "text-blue-500 bg-blue-500/10" },
              { icon: <Shield className="w-5 h-5" />, title: "Verified Technicians", desc: "Every technician is background-checked and skill-verified before being onboarded.", color: "text-green-500 bg-green-500/10" },
              { icon: <Star className="w-5 h-5" />, title: "Ratings & Reviews", desc: "Transparent feedback system to maintain quality and accountability across all jobs.", color: "text-amber-500 bg-amber-500/10" },
              { icon: <Bell className="w-5 h-5" />, title: "Instant Notifications", desc: "Get real-time alerts at every step — assignment, progress updates, and completion.", color: "text-purple-500 bg-purple-500/10" },
              { icon: <Users className="w-5 h-5" />, title: "Role-Based Dashboards", desc: "Dedicated, purpose-built dashboards for customers, technicians, managers, and admins.", color: "text-rose-500 bg-rose-500/10" },
              { icon: <CreditCard className="w-5 h-5" />, title: "Secure Payments", desc: "Seamless and secure payment processing with downloadable receipts and history.", color: "text-teal-500 bg-teal-500/10" },
              { icon: <BarChart3 className="w-5 h-5" />, title: "Analytics & Reports", desc: "Comprehensive analytics and exportable reports for managers and administrators.", color: "text-indigo-500 bg-indigo-500/10" },
              { icon: <MapPin className="w-5 h-5" />, title: "Location Aware", desc: "Service address tracking and preferred scheduling for each repair request.", color: "text-orange-500 bg-orange-500/10" },
              { icon: <Zap className="w-5 h-5" />, title: "Lightning Fast", desc: "Built on Convex for real-time data sync across all users simultaneously.", color: "text-yellow-500 bg-yellow-500/10" },
            ].map((f) => (
              <div key={f.title}
                className="group p-6 rounded-2xl border border-border hover:border-primary/40 bg-card hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color} group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-muted/20 px-6 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Process</Badge>
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4">How RepairSync works</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Get your repairs done in 3 simple steps.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px bg-border" />
            {[
              { step: "01", title: "Submit a Request", desc: "Describe your issue, upload photos, and choose your preferred date and time for service.", icon: <Hammer className="w-6 h-6" /> },
              { step: "02", title: "Get Assigned", desc: "Our service managers match you with the best available verified technician for your issue.", icon: <Users className="w-6 h-6" /> },
              { step: "03", title: "Track & Complete", desc: "Track live progress, receive updates at every step, and pay securely upon completion.", icon: <CheckCircle className="w-6 h-6" /> },
            ].map((s, i) => (
              <div key={s.step} className="relative text-center group">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground text-primary transition-all duration-300">
                  {s.icon}
                </div>
                <div className="text-5xl font-black text-muted/20 absolute -top-2 left-1/2 -translate-x-1/2 select-none pointer-events-none">
                  {s.step}
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROLES SECTION ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">For Everyone</Badge>
            <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4">Built for every role</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                role: "Customer",
                color: "border-green-500/30 bg-green-500/5 hover:border-green-500/60",
                iconColor: "bg-green-500/10 text-green-500",
                icon: <Users className="w-5 h-5" />,
                points: ["Submit repair requests with photos", "Track technician assignment in real-time", "Make secure payments & leave reviews"],
              },
              {
                role: "Technician",
                color: "border-blue-500/30 bg-blue-500/5 hover:border-blue-500/60",
                iconColor: "bg-blue-500/10 text-blue-500",
                icon: <Wrench className="w-5 h-5" />,
                points: ["Accept or decline assigned tasks", "Update job progress in real-time", "Manage your availability and schedule"],
              },
              {
                role: "Service Manager",
                color: "border-purple-500/30 bg-purple-500/5 hover:border-purple-500/60",
                iconColor: "bg-purple-500/10 text-purple-500",
                icon: <Settings className="w-5 h-5" />,
                points: ["Assign technicians to requests", "Monitor all active service requests", "Generate performance reports"],
              },
              {
                role: "Administrator",
                color: "border-red-500/30 bg-red-500/5 hover:border-red-500/60",
                iconColor: "bg-red-500/10 text-red-500",
                icon: <Shield className="w-5 h-5" />,
                points: ["Manage all users and roles", "Verify and approve technicians", "Access full platform analytics"],
              },
            ].map((r) => (
              <div key={r.role} className={`p-6 rounded-2xl border-2 transition-all duration-200 ${r.color}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.iconColor}`}>
                    {r.icon}
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{r.role}</h3>
                </div>
                <ul className="space-y-2">
                  {r.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="relative rounded-3xl bg-primary p-12 text-center overflow-hidden">
            <div className="absolute inset-0 -z-0">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl font-black text-primary-foreground mb-4">
                Ready to get started?
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Join thousands of customers and technicians using RepairSync today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <Button size="lg" variant="secondary" className="gap-2 px-8 h-12 text-base font-semibold hover:scale-105 transition-all">
                    Create Free Account <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="px-8 h-12 text-base border-white/30 text-primary-foreground hover:bg-white/10 hover:scale-105 transition-all">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border py-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Wrench className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">RepairSync</span>
              <span className="text-muted-foreground text-sm ml-2">Professional Repair Management</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
              <Link href="/register" className="hover:text-foreground transition-colors">Register</Link>
              <ThemeToggle />
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-border text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} RepairSync. All rights reserved. Built with ❤️ for professional repair management.
          </div>
        </div>
      </footer>

    </div>
  );
}