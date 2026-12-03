import { DATA_SISWA, INFO_SEKOLAH, type RawStudentRecord } from '@/data-nilai.js';

export type GradeLevel = 7 | 8 | 9;
export type SubjectKey = 'informatika' | 'webProgramming';

export interface SubjectConfig {
  key: SubjectKey;
  label: string;
  field: 'nilaiInformatika' | 'nilaiWebProgramming';
  kkm: number;
}

export const SUBJECTS: Record<SubjectKey, SubjectConfig> = {
  informatika: {
    key: 'informatika',
    label: 'Informatika',
    field: 'nilaiInformatika',
    kkm: 75,
  },
  webProgramming: {
    key: 'webProgramming',
    label: 'Web Programming',
    field: 'nilaiWebProgramming',
    kkm: 75,
  },
};

export const GRADE_LEVELS: GradeLevel[] = [7, 8, 9];

/**
 * Normalizes mother's name for student authentication:
 * converts to lowercase and strips all whitespace characters.
 * Example: "Siti Aminah" -> "sitiaminah"
 */
export function normalizeMotherName(input: string): string {
  return String(input ?? '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .trim();
}

/**
 * Extracts grade level (7, 8, or 9) from class/rombel strings like
 * "VII - Asma", "VIII - Sumayyah", "IX - Khaula", "7A", "8B", "9C".
 */
export function extractGradeLevel(kelas: string): GradeLevel | null {
  const normalized = String(kelas ?? '').trim();
  const romanMatch = normalized.match(/(?:^|\b)(VIII|VII|IX)(?=\b|\s|-|$)/i);
  if (romanMatch) {
    const roman = romanMatch[1].toUpperCase();
    if (roman === 'VII') return 7;
    if (roman === 'VIII') return 8;
    if (roman === 'IX') return 9;
  }

  const arabicMatch = normalized.match(/(7|8|9)/);
  if (!arabicMatch) return null;
  const level = Number(arabicMatch[1]);
  if (level === 7 || level === 8 || level === 9) {
    return level;
  }
  return null;
}

/**
 * Parses score safely. Returns null for null, undefined, "", "-", or invalid values.
 */
export function parseScore(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  const cleaned = String(raw).trim().replace(',', '.');
  if (!cleaned || cleaned === '-') return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface RankedStudentRow {
  nisn: string;
  nama: string;
  kelas: string;
  jenjang: GradeLevel;
  score: number | null;
  rank: number | null;
}

export interface SubjectRankingSummary {
  gradeLevel: GradeLevel;
  subject: SubjectConfig;
  rows: RankedStudentRow[];
  totalStudentsInGrade: number;
  totalRankedParticipants: number;
  highestScore: number | null;
  lowestScore: number | null;
  averageScore: number | null;
  rombelList: string[];
}

/**
 * Computes standard competition ranking (1, 2, 2, 4) separately per subject and per grade level (7/8/9).
 * Students without a valid score (null or "-") are excluded from ranking without throwing errors.
 */
export function computeSubjectRanking(
  gradeLevel: GradeLevel,
  subjectKey: SubjectKey,
  students: RawStudentRecord[] = DATA_SISWA
): SubjectRankingSummary {
  const subject = SUBJECTS[subjectKey];

  const studentsInGrade = students
    .map((student) => ({
      student,
      jenjang: extractGradeLevel(student.kelas),
      score: parseScore(student[subject.field]),
    }))
    .filter((item): item is { student: RawStudentRecord; jenjang: GradeLevel; score: number | null } => {
      return item.jenjang === gradeLevel;
    });

  const graded = studentsInGrade
    .filter((item): item is { student: RawStudentRecord; jenjang: GradeLevel; score: number } => {
      return item.score !== null;
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.student.nama.localeCompare(b.student.nama, 'id');
    });

  const ungraded = studentsInGrade
    .filter((item) => item.score === null)
    .sort((a, b) => a.student.nama.localeCompare(b.student.nama, 'id'));

  const rankedRows: RankedStudentRow[] = [];
  let currentRank = 0;
  let previousScore: number | null = null;

  graded.forEach((item, index) => {
    if (previousScore === null || item.score < previousScore) {
      currentRank = index + 1;
      previousScore = item.score;
    }
    rankedRows.push({
      nisn: item.student.nisn.trim(),
      nama: item.student.nama.trim(),
      kelas: item.student.kelas.trim(),
      jenjang: item.jenjang,
      score: item.score,
      rank: currentRank,
    });
  });

  const ungradedRows: RankedStudentRow[] = ungraded.map((item) => ({
    nisn: item.student.nisn.trim(),
    nama: item.student.nama.trim(),
    kelas: item.student.kelas.trim(),
    jenjang: item.jenjang,
    score: null,
    rank: null,
  }));

  const scores = graded.map((g) => g.score);
  const highestScore = scores.length > 0 ? Math.max(...scores) : null;
  const lowestScore = scores.length > 0 ? Math.min(...scores) : null;
  const averageScore =
    scores.length > 0
      ? Number((scores.reduce((sum, val) => sum + val, 0) / scores.length).toFixed(2))
      : null;

  const rombelList = Array.from(
    new Set(studentsInGrade.map((item) => item.student.kelas.trim()))
  ).sort((a, b) => a.localeCompare(b, 'id'));

  return {
    gradeLevel,
    subject,
    rows: [...rankedRows, ...ungradedRows],
    totalStudentsInGrade: studentsInGrade.length,
    totalRankedParticipants: graded.length,
    highestScore,
    lowestScore,
    averageScore,
    rombelList,
  };
}

export interface StudentSubjectResult {
  subject: SubjectConfig;
  score: number | null;
  rank: number | null;
  totalRankedParticipants: number;
  gradeLevel: GradeLevel;
}

export interface StudentPrivateReport {
  nisn: string;
  nama: string;
  kelas: string;
  jenjang: GradeLevel;
  informatika: StudentSubjectResult;
  webProgramming: StudentSubjectResult;
}

/**
 * Authenticates a student by NISN and normalized mother's name,
 * and returns ONLY that individual student's private report (zero leakage of other students).
 */
export function authenticateStudent(
  nisnInput: string,
  motherNameInput: string
): StudentPrivateReport | null {
  const cleanNisn = nisnInput.trim();
  const cleanMother = normalizeMotherName(motherNameInput);

  if (!cleanNisn || !cleanMother) return null;

  const matched = DATA_SISWA.find(
    (s) =>
      s.nisn.trim() === cleanNisn &&
      normalizeMotherName(s.namaIbu) === cleanMother
  );

  if (!matched) return null;

  const jenjang = extractGradeLevel(matched.kelas);
  if (!jenjang) return null;

  const infoRanking = computeSubjectRanking(jenjang, 'informatika');
  const webRanking = computeSubjectRanking(jenjang, 'webProgramming');

  const infoRow = infoRanking.rows.find((r) => r.nisn === cleanNisn);
  const webRow = webRanking.rows.find((r) => r.nisn === cleanNisn);

  return {
    nisn: matched.nisn.trim(),
    nama: matched.nama.trim(),
    kelas: matched.kelas.trim(),
    jenjang,
    informatika: {
      subject: SUBJECTS.informatika,
      score: infoRow?.score ?? null,
      rank: infoRow?.rank ?? null,
      totalRankedParticipants: infoRanking.totalRankedParticipants,
      gradeLevel: jenjang,
    },
    webProgramming: {
      subject: SUBJECTS.webProgramming,
      score: webRow?.score ?? null,
      rank: webRow?.rank ?? null,
      totalRankedParticipants: webRanking.totalRankedParticipants,
      gradeLevel: jenjang,
    },
  };
}

export function isAdminCredentials(username: string, password: string): boolean {
  return username.trim() === 'mkhairulamr1899' && password === 'Mautauaja1899!';
}

export function getSchoolInfo() {
  return INFO_SEKOLAH;
}

export function formatScore(score: number | null): string {
  if (score === null) return '-';
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function getScorePredicate(score: number | null, kkm = 75): string {
  if (score === null) return 'Tidak Mengikuti';
  if (score >= 90) return 'Sangat Baik';
  if (score >= 80) return 'Baik';
  if (score >= kkm) return 'Tuntas';
  return 'Perlu Pendampingan';
}

export function buildCsvContent(summary: SubjectRankingSummary): string {
  const headers = ['Peringkat', 'NISN', 'Nama Siswa', 'Kelas/Rombel', 'Mata Pelajaran', 'Nilai'];
  const escapeCell = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const lines = [
    headers.join(','),
    ...summary.rows.map((row) =>
      [
        row.rank !== null ? String(row.rank) : '-',
        `="${row.nisn}"`, // Preserves leading zeros when opened in Microsoft Excel
        escapeCell(row.nama),
        escapeCell(row.kelas),
        escapeCell(summary.subject.label),
        formatScore(row.score),
      ].join(',')
    ),
  ];

  // UTF-8 BOM ensures Excel opens Indonesian characters and columns cleanly
  return '\uFEFF' + lines.join('\r\n');
}
