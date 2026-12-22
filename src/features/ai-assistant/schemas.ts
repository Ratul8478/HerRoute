import { z } from "zod";

export const safetyQuerySchema = z.object({
  query: z.string().min(1, "Please enter your question"),
  lang: z.enum(["bn", "hi", "en"]),
});

export type SafetyQueryInput = z.infer<typeof safetyQuerySchema>;

export const safetyMessages: Record<string, any> = {
  bn: {
    sos: {
      title: "জরুরি SOS ব্যবহার করুন",
      body: "যদি আপনি বিপদের মধ্যে থাকেন, তurltই 112 নম্বরে কল করুন বা HERROUTE app-এর SOS বাটন চাপুন। এটি আপনার বিশ্বস্ত গার্ডিয়ানদের এবং নিকটতম পুলিশকে তৎক্ষণা জানাবে।",
      actionText: "SOS চালু করুন",
      actionUrl: "/emergency",
    },
    journey: {
      title: "নিরাপদ যাত্রা শুরু করুন",
      body: "যাত্রা শুরু করার আগে গান্টল escolh করুন, গার্ডিয়ানদের জানান এবং পথ 이탈ে সতর্কতা সেট করুন।",
      actionText: "যাত্রা শুরু করুন",
      actionUrl: "/journey/active",
    },
    evidence: {
      title: "প্রমাণ সংগ্রহ করুন",
      body: "অডিও, ভিডিও বা ফটো রেকর্ড করুন এবং নিরাপদ ভল্টে সংরক্ষণ করুন। সম্মতিăț অবশ্যই দিন।",
      actionText: "ভল্ট খুলুন",
      actionUrl: "/evidence-vault",
    },
  },
  hi: {
    sos: {
      title: "आपातकालीन SOS का उपयोग करें",
      body: "यदि आप संकट में हैं, तो तुरंत 112 पर कॉल करें या HERROUTE ऐप का SOS बटन दबाएं। यह आपके विश्वसनीय गार्जियन और निकटतम पुलिस को तुरंत सूचित करेगा।",
      actionText: "SOS चालू करें",
      actionUrl: "/emergency",
    },
    journey: {
      title: "सुरक्षित यात्रा शुरू करें",
      body: "यात्रा शुरू करने से पहले गार्जियन चुनें, उन्हें सूचित करें और पथ विचलन अलर्ट सेट करें।",
      actionText: "यात्रा शुरू करें",
      actionUrl: "/journey/active",
    },
    evidence: {
      title: "सबूत इकट्ठा करें",
      body: "ऑडियो, वीडियो या फोटो रिकॉर्ड करें और सुरक्षित वॉल्ट में संग्रहीत करें। स्पष्ट सहमति दें।",
      actionText: "वॉल्ट खोलें",
      actionUrl: "/evidence-vault",
    },
  },
  en: {
    sos: {
      title: "Use Emergency SOS",
      body: "If you're in danger, call 112 immediately or press the HERROUTE app's SOS button. This will instantly notify your trusted guardians and the nearest police.",
      actionText: "Activate SOS",
      actionUrl: "/emergency",
    },
    journey: {
      title: "Start Safe Journey",
      body: "Before starting your journey, select guardians, notify them, and set route deviation alerts.",
      actionText: "Start Journey",
      actionUrl: "/journey/active",
    },
    evidence: {
      title: "Collect Evidence",
      body: "Record audio, video, or photo and store securely in the vault. Give explicit consent.",
      actionText: "Open Vault",
      actionUrl: "/evidence-vault",
    },
  },
};
