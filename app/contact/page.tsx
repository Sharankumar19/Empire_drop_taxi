"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { site, whatsappLink } from "@/lib/site";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setStatus("");
    setSuccess(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          phone,
          message,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to send enquiry");
      }

      setSuccess(true);
      setStatus("Thank you! Our team will contact you shortly.");

      setName("");
      setPhone("");
      setMessage("");
    } catch (e) {
      setSuccess(false);
      setStatus(
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const contactDetails = [
    ...(site.phoneDisplay
      ? [
          {
            icon: Phone,
            title: "Call our team",
            value: site.phoneDisplay,
            description: "Speak directly with our travel team",
            href: site.phoneHref,
          },
        ]
      : []),
    {
      icon: MessageCircle,
      title: "WhatsApp us",
      value: site.phoneDisplay || "Message the travel desk",
      description: "Quick booking assistance and enquiries",
      href: whatsappLink(
        "Hello Empire Drop Taxi, I would like to enquire about a trip."
      ),
    },
    {
      icon: Mail,
      title: "Email us",
      value: site.email,
      description: "Send us your questions anytime",
      href: `mailto:${site.email}`,
    },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      <section className="relative overflow-hidden bg-[#FEC316]">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border-[55px] border-white/15" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="container relative mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-900">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              We are here to help
            </div>
            <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-5xl md:text-6xl">
              Let&#39;s make your<br />
              next journey<br />
              <span className="text-white">hassle-free.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-gray-800 md:text-lg">
              Have a question about your trip? Need help with a booking? Get in touch with our team. We are always happy to help.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm font-semibold text-gray-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Easy booking assistance
              </div>
              <span className="text-muted-foreground/40">•</span>
              <div className="flex items-center gap-2">
                <Clock3 className="h-5 w-5" />
                Quick response
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <div className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-amber-600">
              Get in touch
            </div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              We&#39;d love to<br />
              hear from you.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-gray-500 md:text-base">
              Whether you are planning a family trip, an airport transfer, or an outstation journey, our team is ready to assist you.
            </p>
            <div className="mt-9 space-y-4">
              {contactDetails.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.title}
                    href={item.href}
                    target={item.title === "WhatsApp us" ? "_blank" : undefined}
                    rel={item.title === "WhatsApp us" ? "noopener noreferrer" : undefined}
                    className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#FEC316] hover:shadow-lg">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF4CC] text-gray-900 transition-colors group-hover:bg-[#FEC316]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-gray-900">{item.title}</h3>
                      <p className="mt-1 break-words text-sm font-semibold text-gray-700">{item.value}</p>
                      <p className="mt-1 text-xs text-gray-400">{item.description}</p>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-gray-400 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gray-900" />
                  </a>
                );
              })}
            </div>
            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-[#FFF7DF] p-5">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Need immediate assistance?
                </h3>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Give us a call or message us on WhatsApp for quicker booking assistance.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9 md:p-10">
            <div className="mb-8">
              <div className="mb-3 inline-flex items-center rounded-full bg-[#FFF4CC] px-3 py-1.5 text-xs font-bold text-gray-800">
                <Send className="mr-2 h-3.5 w-3.5" /> ENQUIRY FORM
              </div>
              <h2 className="font-heading text-2xl font-bold text-gray-900 md:text-3xl">
                Send us a message
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Fill in your details below and our team will get back to you.
              </p>
            </div>
            <form onSubmit={submit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold text-gray-800">Your name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12 rounded-xl border-gray-200 bg-gray-50 px-4 text-sm focus-visible:bg-white focus-visible:ring-[#FEC316]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-semibold text-gray-800">Mobile number</Label>
                <div className="flex h-12 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 focus-within:border-[#FEC316] focus-within:ring-2 focus-within:ring-[#FEC316]/20">
                  <div className="flex items-center border-r border-gray-200 px-4 text-sm font-semibold text-gray-600">+91</div>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Enter your mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    required minLength={10} maxLength={10} pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="message" className="text-sm font-semibold text-gray-800">How can we help you?</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us about your trip or enquiry..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required rows={5}
                  className="min-h-36 resize-none rounded-xl border-gray-200 bg-gray-50 p-4 text-sm leading-6 focus-visible:bg-white focus-visible:ring-[#FEC316]"
                />
              </div>
              {status && (
                <div
                  role="status"
                  aria-live="polite"
                  className={"flex items-start gap-2 rounded-xl p-4 text-sm " + (success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}
                >
                  {success && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                  <p>{status}</p>
                </div>
              )}
              <Button type="submit" disabled={loading} className="h-14 w-full rounded-xl bg-[#FEC316] text-base font-bold text-gray-950 shadow-sm transition-all hover:bg-[#EFB500] hover:shadow-md disabled:opacity-60">
                {loading ? ("Sending your enquiry...") : (<>\Send enquiry<Send className="ml-2 h-4 w-4" /></>)}
              </Button>
              <p className="text-center text-xs leading-5 text-gray-400">Your information is used only to respond to your enquiry.</p>
            </form>
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gray-100 p-7 sm:flex-row sm:p-10">
          <div>
            <h2 className="font-heading text-xl font-bold text-gray-900 md:text-2xl">
              Planning your next trip?
            </h2>
            <p className="mt-2 text-sm text-gray-500">Let us help you find the right ride for your journey.</p>
          </div>
          <a
            href={whatsappLink("Hello Empire Drop Taxi, I am planning a trip and need help.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FEC316] px-6 text-sm font-bold text-gray-950 transition-colors hover:bg-[#EFB500]">
            <MessageCircle className="h-5 w-5" /> Chat on WhatsApp <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
}
