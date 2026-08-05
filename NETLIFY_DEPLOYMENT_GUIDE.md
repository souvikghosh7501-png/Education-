# 🚀 Netlify Deployment Guide (নেটলিমাই হোস্টিং নির্দেশিকা)

আপনার **VidyaPortal LMS** ওয়েবসাইটটি Netlify তে ফ্রিতে সহজে হোস্ট বা পাবলিশ করার জন্য সমস্ত কনফিগারেশন তৈরি করে দেওয়া হয়েছে।

---

## 🛠️ নেটলিপাইয়ে পাবলিশ করার সহজ উপায়:

### **পদ্ধতি ১: GitHub এর মাধ্যমে (সুপারিকমেন্ডেড)**
1. আপনার প্রজেক্ট কোডটি **GitHub** এর যেকোনো রিপোজিটরিতে (Repository) পুশ করুন।
2. [Netlify.com](https://www.netlify.com/) এ আপনার অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
3. **"Add new site"** -> **"Import an existing project"** বাটনে ক্লিক করুন।
4. **GitHub** সিলেক্ট করে আপনার প্রজেক্টটি বেছে নিন।
5. Netlify স্বয়ংক্রিয়ভাবে `netlify.toml` ফাইল রিড করে এই বিল্ড সেটিংস সেট করে নিবে:
   - **Build Command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
6. **"Deploy Site"** এ ক্লিক করুন! ২ মিনিটের মধ্যে আপনার ওয়েবসাইট এবং ব্যাকএন্ড API লাইভ হয়ে যাবে।

---

### **পদ্ধতি ২: Direct Upload / Drag and Drop (ম্যানুয়াল আপলোড)**
1. আপনার লোকাল কম্পিউটারে `npm run build` কমান্ড চালান।
2. আপনার প্রজেক্টের মধ্যে একটি **`dist`** ফোল্ডার তৈরি হবে।
3. [Netlify Sites Dashboard](https://app.netlify.com/drop) এ গিয়ে **`dist`** ফোল্ডারটি ড্র্যাগ এন্ড ড্রপ (Drag & Drop) করে ছেড়ে দিন।
4. ওয়েবসাইট সাথে সাথে লাইভ হয়ে যাবে!

---

## ⚙️ নেটলিপাই ফাইলসমূহ যা যোগ করা হয়েছে:
- **`netlify.toml`**: Netlify বিল্ড ও সার্ভারলেস ফাংশনাল রিডাইরেক্ট রুলস।
- **`public/_redirects`**: Client-side React SPA রাউটিং এর 404 পেজ প্রতিরোধ করার ক্যাশ রুল।
- **`netlify/functions/api.ts`**: Express backend API সম্পূর্ণ Serverless Function হিসেবে চালনা করার জন্য `serverless-http` ব্রিজ।
