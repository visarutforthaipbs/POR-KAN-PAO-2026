"use client";

import { motion } from "framer-motion";
import { MapPin, Clock, Award } from "lucide-react";

const values = [
  {
    icon: MapPin,
    title: "สดจากดอยสะเก็ด",
    text: "ผลิตสดใหม่จากครัวของเราในดอยสะเก็ด เชียงใหม่ ทุกวัน",
    accent: "bg-primary-light/20 border-primary-light",
    iconSize: "w-6 h-6",
  },
  {
    icon: Clock,
    title: "ใส่ใจทุกขั้นตอน",
    text: "ปั้นมือทุกลูก ใช้วัตถุดิบคุณภาพ ไม่ใส่สารกันบูด",
    accent: "bg-white border-primary-light/40",
    iconSize: "w-5 h-5",
  },
  {
    icon: Award,
    title: "คุณภาพระดับพรีเมียม",
    text: "มาตรฐานการผลิตสูงสุด เพื่อรสชาติที่ดีที่สุด",
    accent: "bg-primary/5 border-primary/30",
    iconSize: "w-7 h-7",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="border-b border-primary-light/30 py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-dark"
          >
            เกี่ยวกับ <span className="text-primary">ปอ.การเปา</span>
          </motion.h1>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-lg font-semibold text-dark mb-6">
              เรื่องราวของเรา
            </h2>
            <p className="text-dark/65 mb-5">
              ปอ.การเปา เกิดจากความรักในการทำซาลาเปา
              เราเริ่มต้นจากครัวเล็กๆ ในดอยสะเก็ด เชียงใหม่
              ด้วยความตั้งใจที่จะทำซาลาเปาที่ดีที่สุด
              ไม่ว่าจะเป็นแป้งที่นุ่มฟู ไส้ที่แน่นเต็มคำ
              และรสชาติที่หวานน้อยเพื่อสุขภาพ
            </p>
            <p className="text-dark/65 mb-5">
              ทุกลูกปั้นด้วยมือ นึ่งสดใหม่ทุกเช้า ไม่ใส่สารกันบูด
              เพราะเราเชื่อว่าอาหารที่ดีต้องมาจากวัตถุดิบที่ดี
              และความใส่ใจในทุกขั้นตอนการผลิต
            </p>
            <p className="text-dark/65">
              นอกจากซาลาเปาแล้ว เรายังมีสินค้าไลฟ์สไตล์
              ที่ออกแบบมาเพื่อแฟนๆ ปอ.การเปาโดยเฉพาะ
              ทั้งเสื้อยืด กระเป๋า และหมวก
              ที่จะทำให้คุณอร่อยได้ทุกที่ทุกเวลา
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 border-t border-primary-light/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-semibold text-dark mb-10">
            สิ่งที่เราให้ความสำคัญ
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`border rounded-2xl p-6 ${item.accent}`}
              >
                <item.icon className={`${item.iconSize} text-primary mb-4`} />
                <h3 className="font-bold text-dark mb-2">{item.title}</h3>
                <p className="text-sm text-dark/55">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-16 border-t border-primary-light/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-semibold text-dark mb-4">ที่ตั้งของเรา</h2>
          <p className="text-dark/60 text-sm mb-1">📍 ดอยสะเก็ด, เชียงใหม่</p>
          <p className="text-dark/60 text-sm">
            เปิดให้บริการทุกวัน 06:00 - 14:00 น.
          </p>
        </div>
      </section>
    </div>
  );
}
