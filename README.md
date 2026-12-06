# Humanica Front

หน้าเว็บสำหรับพนักงานเข้าสู่ระบบ ดูและแก้ไขข้อมูลส่วนตัว (เบอร์โทร อีเมล ที่อยู่ ทักษะ รูปโปรไฟล์) และดูประวัติการแก้ไขย้อนหลัง
ทำด้วย React + TypeScript + Vite และเรียก API จาก backend ที่เขียนด้วย Go

## เทคโนโลยีที่ใช้

- **React 19** + **TypeScript**
- **Vite** สำหรับ dev server และ build
- **React Router** สำหรับจัดการหน้า (route)
- **TanStack Query** สำหรับดึงและ cache ข้อมูลจาก API
- **React Hook Form** สำหรับฟอร์มและการตรวจสอบข้อมูล

## สิ่งที่ต้องมี

- Node.js เวอร์ชัน 22 ขึ้นไป
- npm
- บัญชีทดสอบ: `somchai@example.com` / `password`

## โครงสร้างโปรเจกต์

```
src
├── assets/                 รูปภาพและไอคอน
├── components/             คอมโพเนนต์ที่ใช้ซ้ำได้
│   ├── AppHeader.tsx       แถบด้านบน
│   ├── Avatar.tsx          รูปโปรไฟล์
│   ├── HistoryList.tsx     รายการประวัติการแก้ไข
│   ├── Icon.tsx            ไอคอน
│   ├── ProtectedRoute.tsx  กันหน้าที่ต้องล็อกอิน ถ้ายังไม่ล็อกอินจะส่งไป /login
│   ├── SkillPicker.tsx     ตัวเลือกทักษะ
│   ├── TextField.tsx       ช่องกรอกข้อความ
│   └── Toast.tsx           ข้อความแจ้งเตือน
├── pages/                  หน้าเว็บแต่ละหน้า
│   ├── loginPage.tsx       หน้าเข้าสู่ระบบ (/login)
│   └── landingPage.tsx     หน้าโปรไฟล์ (/) ต้องล็อกอินก่อน
├── service/                ส่วนที่เรียก API
│   ├── http.ts             fetch wrapper: ใส่ token, แปลง error, ถ้า 401 จะออกจากระบบ
│   ├── loginService/       login / logout และเก็บ session ใน localStorage
│   ├── userService/        API โปรไฟล์ และกติกาตรวจสอบข้อมูล (rules.ts)
│   └── mock/               mock API สำหรับใช้แทน backend
├── App.tsx                 กำหนด route
├── main.tsx                จุดเริ่มต้นของแอป (QueryClient + Router)
├── App.css
└── index.css               สไตล์หลักของทั้งแอป
```

## หน้าเว็บ

| Path | หน้า | ต้องล็อกอิน |
| --- | --- | --- |
| `/login` | เข้าสู่ระบบ | ไม่ |
| `/` | ข้อมูลส่วนตัวและประวัติการแก้ไข | ใช่ |
| อื่น ๆ | เปลี่ยนเส้นทางไปที่ `/` | – |

