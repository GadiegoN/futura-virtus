import { getStudentsForAttendance } from "@/actions/attendance-actions";
import { AttendanceForm } from "@/components/forms/attendance-form";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ classSubjectId: string }>;
}

export default async function NewAttendancePage(props: PageProps) {
  const params = await props.params;
  const { classSubjectId } = params;

  const classSubject = await prisma.classSubject.findUnique({
    where: { id: classSubjectId },
    include: {
      subject: true,
      class: true,
    },
  });

  if (!classSubject) return notFound();

  const students = await getStudentsForAttendance(classSubjectId);

  return (
    <AttendanceForm
      classSubjectId={classSubjectId}
      students={students}
      subjectName={classSubject.subject.name}
      className={`${classSubject.class.name} (${classSubject.class.code})`}
    />
  );
}
