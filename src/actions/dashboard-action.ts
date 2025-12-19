"use server";

import { prisma } from "@/lib/prisma";

export async function getDashboardStats() {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [
    totalStudents,
    totalTeachers,
    totalClasses,
    recentEnrollments,
    announcements,
  ] = await Promise.all([
    prisma.user.count({
      where: { role: "STUDENT", isActive: true },
    }),

    prisma.user.count({
      where: { role: "TEACHER", isActive: true },
    }),

    prisma.class.count(),

    prisma.enrollment.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        student: { include: { user: true } },
        class: true,
      },
    }),

    prisma.announcement.findMany({
      take: 5,
      where: { classId: null },
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true } } },
    }),
  ]);

  const incomeThisMonth = await prisma.invoice.aggregate({
    where: {
      status: "PAID",
      payments: {
        some: { paymentDate: { gte: firstDayOfMonth, lte: lastDayOfMonth } },
      },
    },
    _sum: { amount: true },
  });

  const pendingThisMonth = await prisma.invoice.aggregate({
    where: {
      status: { in: ["PENDING", "OVERDUE"] },
      dueDate: { gte: firstDayOfMonth, lte: lastDayOfMonth },
    },
    _sum: { amount: true },
  });

  return {
    counts: {
      students: totalStudents,
      teachers: totalTeachers,
      classes: totalClasses,
    },
    financial: {
      income: Number(incomeThisMonth._sum?.amount || 0),
      pending: Number(pendingThisMonth._sum?.amount || 0),
    },
    recentEnrollments,
    announcements,
  };
}
