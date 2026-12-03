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
