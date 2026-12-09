# AOTGA · TSS Quiz
เกมควิซลากวางฝึกระเบียบปฏิบัติงาน + ล็อกอินด้วยรหัสพนักงาน + Leaderboard รายสัปดาห์/รายไตรมาส + Battle ท้าดวล
**เจ้าของ:** HR Compliance & Employee Relations

ทุกอย่างอยู่ในไฟล์ **`index.html`** ไฟล์เดียว เปิดได้บนมือถือทุกเครื่อง

---

## 1) ลองเล่นทันที (โหมดทดสอบ)
ดับเบิลคลิก `index.html` หรือเปิดผ่านเว็บ ระบบจะเข้า **โหมดทดสอบ** (คะแนนเก็บเฉพาะเครื่องนั้น ยังไม่รวมศูนย์)
ใช้ตรวจหน้าตา/การเล่นได้เลย แต่ Leaderboard รวมและ Battle ข้ามเครื่องจะยังไม่ทำงานจนกว่าจะตั้งค่า Firebase

## 2) ตั้งค่า Backend ด้วย Firebase (ฟรี ใช้เวลา ~10 นาที)
ทำครั้งเดียว เพื่อให้คะแนนของพนักงานทุกคนรวมอยู่ที่เดียว และ Battle ข้ามเครื่องได้
1. ไปที่ **console.firebase.google.com** → **Add project** ตั้งชื่อ เช่น `aotga-tss-quiz`
2. เมนู **Build → Firestore Database → Create database** → เลือก **Start in test mode** (หรือ production แล้ววางกฎในข้อ 3) → เลือก region `asia-southeast1`
3. เมนู **Project settings (⚙️) → General → Your apps → Web (</>)** → ตั้งชื่อ → คัดลอกค่า `firebaseConfig`
4. เปิด `index.html` ด้วย Notepad แล้ววางค่าลงในส่วน `APP_CONFIG.firebase` ด้านบนไฟล์:
```js
firebase: {
  apiKey: "....",
  authDomain: "aotga-tss-quiz.firebaseapp.com",
  projectId: "aotga-tss-quiz",
  appId: "...."
}
```
บันทึกไฟล์ — เสร็จแล้ว! หน้าแรกจะไม่มีแถบ "โหมดทดสอบ" อีก

## 3) กฎความปลอดภัย Firestore (วางใน Firestore → Rules)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tss_attempts/{id}   { allow read: if true; allow create: if true; allow update, delete: if false; }
    match /tss_challenges/{id} { allow read: if true; allow create, update: if true; allow delete: if false; }
  }
}
```

## 4) นำขึ้น GitHub Pages
1. อัปโหลด `index.html` เข้า repo (เช่น `aotga-tss-quiz`)
2. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**
3. รอสักครู่ เปิดลิงก์ `https://<user>.github.io/<repo>/` บนมือถือ แล้วแจก QR ได้เลย

---

## ระบบคะแนนและ Leaderboard
- เล่นจบ 1 รอบ (3 ด่าน) คะแนนจะถูกบันทึกตามรหัสพนักงาน
- **Leaderboard รายสัปดาห์** = รวมคะแนนในสัปดาห์นี้ (จันทร์–อาทิตย์)
- **Leaderboard รายไตรมาส** = รวมตามปีงบประมาณ AOTGA ที่เริ่มเดือนตุลาคม
  (Q1 ต.ค.–ธ.ค. · Q2 ม.ค.–มี.ค. · Q3 เม.ย.–มิ.ย. · Q4 ก.ค.–ก.ย.)

## Battle — ท้าดวล (Challenge)
- กรอกรหัสพนักงานคู่แข่ง แล้วเล่นรอบของคุณ (6 ข้อ แบบสุ่มด้วย seed)
- คู่แข่งจะเห็น "คำท้าที่รอรับ" และเล่น **ชุดข้อเดียวกัน** เพื่อความยุติธรรม
- ใครคะแนนมากกว่าชนะ: ผู้ชนะ +150, ผู้แพ้ +50, เสมอ +80 (เข้าคะแนนสะสมรายสัปดาห์)
- ปรับโบนัส/จำนวนข้อได้ใน `APP_CONFIG`

## ข้อควรรู้ด้านความปลอดภัย
- การล็อกอินใช้ "รหัสพนักงาน + ชื่อ" แบบไม่ยืนยันตัวตนจริง เหมาะกับกิจกรรมภายในที่เน้นความสนุก
  (ในทางเทคนิค ผู้ใช้สามารถกรอกรหัสผู้อื่นได้) หากต้องการเข้มงวดขึ้น แนะนำเพิ่ม Firebase Authentication ภายหลัง
- กฎ Firestore ข้างต้นเปิดให้อ่าน/เขียนได้ เหมาะกับใช้ภายในองค์กร
