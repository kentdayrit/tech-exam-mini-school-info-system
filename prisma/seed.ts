import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import * as bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("changeme", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@school.local" },
    update: {},
    create: {
      email: "admin@school.local",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log("Admin user:", admin.email);

  const coursesData = [
    { code: "G10-2024", name: "Grade 10 - 2024", description: "Grade 10 Academic Year 2024" },
    { code: "G11-2024", name: "Grade 11 - 2024", description: "Grade 11 Academic Year 2024" },
    { code: "G12-2024", name: "Grade 12 - 2024", description: "Grade 12 Academic Year 2024" },
    { code: "G9-2024", name: "Grade 9 - 2024", description: "Grade 9 Academic Year 2024" },
  ];

  const courses = [];
  for (const c of coursesData) {
    const course = await prisma.course.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
    courses.push(course);
  }
  console.log("Courses:", courses.length);

  const subjectsData = [
    { code: "MATH10", title: "Mathematics 10", units: 4 },
    { code: "SCI10", title: "Science 10", units: 4 },
    { code: "ENG10", title: "English 10", units: 3 },
    { code: "HIST10", title: "History 10", units: 3 },
    { code: "MATH11", title: "Mathematics 11", units: 4 },
    { code: "SCI11", title: "Science 11", units: 4 },
    { code: "ENG11", title: "English 11", units: 3 },
    { code: "MATH12", title: "Mathematics 12", units: 4 },
    { code: "ENG12", title: "English 12", units: 3 },
    { code: "MATH9", title: "Mathematics 9", units: 4 },
    { code: "SCI9", title: "Science 9", units: 4 },
  ];

  const courseCodeMap: Record<string, string> = {
    MATH10: "G10-2024", SCI10: "G10-2024", ENG10: "G10-2024", HIST10: "G10-2024",
    MATH11: "G11-2024", SCI11: "G11-2024", ENG11: "G11-2024",
    MATH12: "G12-2024", ENG12: "G12-2024",
    MATH9: "G9-2024", SCI9: "G9-2024",
  };

  for (const s of subjectsData) {
    const course = courses.find((c) => c.code === courseCodeMap[s.code]);
    if (course) {
      await prisma.subject.upsert({
        where: {
          courseId_code: { courseId: course.id, code: s.code },
        },
        update: {},
        create: {
          courseId: course.id,
          code: s.code,
          title: s.title,
          units: s.units,
        },
      });
    }
  }
  console.log("Subjects created");

  const firstNames = ["Juan", "Maria", "Pedro", "Ana", "Luis", "Carmen", "Jose", "Rosa", "Carlos", "Elena"];
  const lastNames = ["Santos", "Reyes", "Cruz", "Garcia", "Lopez", "Martinez", "Dela Cruz", "Ramos", "Torres", "Gonzalez"];

  let studentCount = 0;
  for (let i = 0; i < 50; i++) {
    const course = courses[i % courses.length];
    const studentNo = `STU-2024-${String(i + 1).padStart(3, "0")}`;
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[Math.floor(i / 10) % lastNames.length];
    const email = `student${i + 1}@school.local`;

    try {
      await prisma.student.create({
        data: {
          studentNo,
          firstName,
          lastName,
          email,
          courseId: course.id,
          birthDate: new Date(2008 + (i % 4), (i % 12), 1),
        },
      });
      studentCount++;
    } catch {
      // May already exist
    }
  }
  console.log("Students:", studentCount);

  const allStudents = await prisma.student.findMany({ take: 50 });
  const allSubjects = await prisma.subject.findMany();
  let reservationCount = 0;
  for (let i = 0; i < Math.min(20, allStudents.length); i++) {
    const student = allStudents[i];
    const courseSubjects = allSubjects.filter((s) => s.courseId === student.courseId);
    const subject = courseSubjects[i % courseSubjects.length];
    if (subject) {
      try {
        await prisma.subjectReservation.create({
          data: {
            studentId: student.id,
            subjectId: subject.id,
            status: "reserved",
          },
        });
        reservationCount++;
      } catch {
        // May already exist
      }
    }
  }
  console.log("Reservations:", reservationCount);

  let gradeCount = 0;
  for (let i = 0; i < Math.min(15, allStudents.length); i++) {
    const student = allStudents[i];
    const courseSubjects = allSubjects.filter((s) => s.courseId === student.courseId);
    const subject = courseSubjects[i % courseSubjects.length];
    if (subject) {
      try {
        await prisma.grade.create({
          data: {
            studentId: student.id,
            subjectId: subject.id,
            courseId: student.courseId,
            prelim: 75 + (i % 20),
            midterm: 78 + (i % 15),
            finals: 80 + (i % 15),
            finalGrade: 78 + (i % 17),
            remarks: i % 3 === 0 ? "Passed" : null,
            encodedByUserId: admin.id,
          },
        });
        gradeCount++;
      } catch {
        // May already exist
      }
    }
  }
  console.log("Grades:", gradeCount);

  console.log("\nSeed complete. Admin credentials:");
  console.log("  Email: admin@school.local");
  console.log("  Password: changeme");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
