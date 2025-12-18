export type StudentListDTO = {
  id: string;
  name: string;
  email: string;
  registrationNumber: string | null;
  status: boolean;
  createdAt: Date;
  studentProfile: {
    id: string;
  } | null;
};
