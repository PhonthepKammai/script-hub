import type { MessageSchema } from './en'

const th: MessageSchema = {
  app: { name: 'คลังสคริปต์' },
  nav: { scripts: 'สคริปต์', images: 'รูปภาพ', notes: 'โน้ต', settings: 'ตั้งค่า' },
  header: { notes: 'โน้ตด่วน', theme: 'สลับโหมดมืด', uiLanguage: 'ภาษาของหน้าจอ' },
  common: {
    search: 'ค้นหา', clear: 'ล้าง', copy: 'คัดลอก', copied: 'คัดลอกแล้ว', save: 'บันทึก', cancel: 'ยกเลิก',
    edit: 'แก้ไข', delete: 'ลบ', rename: 'เปลี่ยนชื่อ', add: 'เพิ่ม', all: 'ทั้งหมด', close: 'ปิด',
    confirmDelete: 'ต้องการลบรายการนี้?', loading: 'กำลังโหลด…', error: 'เกิดข้อผิดพลาด', retry: 'ลองใหม่',
  },
  toast: {
    copied: 'คัดลอกลงคลิปบอร์ดแล้ว', imageCopied: 'คัดลอกรูปแล้ว', saved: 'บันทึกแล้ว', deleted: 'ลบแล้ว', copyFailed: 'คัดลอกไม่สำเร็จ',
    exported: 'ดาวน์โหลดไฟล์สำรองแล้ว', imported: 'นำเข้าข้อมูลสำรองแล้ว', importFailed: 'ไฟล์สำรองไม่ถูกต้องหรืออ่านไม่ได้',
  },
  empty: { scripts: 'ยังไม่มีสคริปต์', scriptsHint: 'สร้างสคริปต์แรกเพื่อคัดลอกได้ในคลิกเดียว', images: 'ยังไม่มีรูปภาพ', imagesHint: 'อัปโหลดรูปอ้างอิงรูปแรก แล้วคลิกที่รูปเพื่อคัดลอกไปวางในแชท' },
  notes: {
    title: 'โน้ต', newTab: 'โน้ตใหม่', untitled: 'โน้ต', placeholder: 'จดรายละเอียดลูกค้าได้เลย…',
    deleteTab: 'ลบโน้ต', confirmDelete: 'ต้องการลบแท็บโน้ตนี้?', openFull: 'เปิดแบบเต็มหน้า',
  },
  scripts: {
    new: 'สร้างสคริปต์', edit: 'แก้ไขสคริปต์', search: 'ค้นหาสคริปต์…', clearSearch: 'ล้างการค้นหา',
    noResults: 'ไม่พบสคริปต์ที่ตรงกัน', noResultsHint: 'ลองคำค้นอื่น หรือล้างตัวกรอง', clearFilters: 'ล้างตัวกรอง',
    language: 'ภาษา', drag: 'ลากเพื่อจัดลำดับ', selectAll: 'เลือกทั้งหมด', clearSelection: 'ล้างที่เลือก',
    clearInputs: 'ล้างช่องกรอก', noText: '(ยังไม่มีข้อความในภาษานี้)',
    form: {
      title: 'ชื่อสคริปต์', type: 'ประเภท', typePlain: 'ข้อความธรรมดา', typeChecklist: 'เช็คลิสต์', typeVariable: 'ตัวแปร',
      typeLocked: 'เปลี่ยนประเภทไม่ได้หลังสร้างแล้ว', categories: 'หมวดหมู่', newCategory: 'หมวดใหม่',
      header: 'ข้อความนำ', items: 'รายการ (บรรทัดละข้อ ระบบเรียงเลขให้อัตโนมัติ)', footer: 'ข้อความท้าย', text: 'ข้อความ',
      variablesHint: 'ใช้ $name แทนตัวแปร เช่น $price', detected: 'ตัวแปรที่พบ', defaultLang: 'ภาษาเริ่มต้น',
      errTitle: 'กรุณาใส่ชื่อสคริปต์', errContent: 'ใส่ข้อความอย่างน้อยหนึ่งภาษา',
    },
  },
  images: {
    upload: 'อัปโหลด', uploadTitle: 'อัปโหลดรูปภาพ', edit: 'แก้ไขรูปภาพ', search: 'ค้นหารูปจากชื่อ…',
    noResults: 'ไม่พบรูปที่ตรงกัน', noResultsHint: 'ลองชื่ออื่น หรือล้างตัวกรอง',
    dropHint: 'คลิก ลากวาง หรือวางรูปที่นี่', dropHere: 'วางรูปเพื่ออัปโหลด',
    title: 'ชื่อรูป', categories: 'หมวดหมู่', languageTags: 'ป้ายภาษา', copy: 'คัดลอกรูป', expand: 'ดูขนาดเต็ม',
    download: 'ดาวน์โหลด', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', drag: 'ลากเพื่อจัดลำดับ', renameHint: 'ดับเบิลคลิกเพื่อเปลี่ยนชื่อ',
    errTitle: 'กรุณาใส่ชื่อรูป', loadFailed: 'โหลดรูปนี้ไม่ได้',
    rejected: 'ข้ามบางไฟล์ (ชนิดไม่รองรับหรือใหญ่เกิน 15 MB)', someFailed: 'อ่านบางรูปไม่ได้',
  },
  settings: {
    appearance: 'การแสดงผล', darkMode: 'โหมดมืด',
    languages: 'ภาษา', languagesHint: 'ภาษาที่ใช้กับสคริปต์และรูปภาพ ส่วนภาษาหน้าจอต้องมีไฟล์ข้อความแปลเพิ่มด้วย',
    addLanguage: 'เพิ่มภาษา', code: 'รหัส', label: 'ชื่อ', badge: 'ป้ายย่อ', presets: 'เพิ่มด่วน',
    builtIn: 'ในตัว', uiReady: 'มีหน้าจอแปล', contentOnly: 'เฉพาะเนื้อหา',
    invalidCode: 'ใช้ตัวอักษรเล็ก 2–8 ตัว (เช่น cn, pt-br)', duplicateCode: 'รหัสนี้มีอยู่แล้ว',
    categories: 'หมวดหมู่', scriptCategories: 'หมวดหมู่สคริปต์', imageCategories: 'หมวดหมู่รูปภาพ', newCategory: 'หมวดหมู่ใหม่',
    backup: 'สำรอง / กู้คืนข้อมูล', backupHint: 'ข้อมูลทั้งหมด (สคริปต์ รูป โน้ต หมวดหมู่ ภาษา) ในไฟล์ JSON เดียว',
    export: 'ส่งออก JSON', import: 'นำเข้า JSON', mode: 'วิธีนำเข้า',
    merge: 'รวมกับของเดิม', replace: 'แทนที่ทั้งหมด', confirmReplace: 'ข้อมูลปัจจุบันทั้งหมดจะถูกแทนที่ ดำเนินการต่อ?',
  },
}
export default th
