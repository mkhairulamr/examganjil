export interface RawStudentRecord {
  nisn: string;
  nama: string;
  kelas: string;
  namaIbu: string;
  nilaiInformatika: number | string | null | undefined;
  nilaiWebProgramming: number | string | null | undefined;
}

export interface SchoolInfo {
  namaSekolah: string;
  judulUjian: string;
  tahunAjaran: string;
  semester: string;
}

export declare const INFO_SEKOLAH: SchoolInfo;
export declare const DATA_SISWA: RawStudentRecord[];
