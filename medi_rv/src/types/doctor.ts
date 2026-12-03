export type DoctorRegister = {
    firstName:string;
    email:string;
    lastName:string
    speciality:string;
    password:string;
    city:string;
    gender:string;
    phone:string;
    address:string;
    order_number:string;
    etablissement_name:string
}

export interface DoctorProfile {
  doctorId: string;
  specialty: string;
  professionalNumber: string;
  address: string;
  city: string;
  establishmentName: string;
}

export interface PublicDoctor {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  professionalNumber: string;
  city: string;
  establishmentName: string;
  address: string;
  phone: string;
}

export interface PublicDoctorList {
  data: PublicDoctor[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicDoctorListParams {
  search?: string;
  city?: string;
  specialty?: string;
  page?: number;
  limit?: number;
}

export interface DoctorService {
  id: string;
  doctorId: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
}
