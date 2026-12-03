import React from 'react';
import {
  LogOut,
  Printer,
  Cpu,
  Code2,
  CheckCircle2,
  AlertTriangle,
  MinusCircle,
  Trophy,
  Crown,
  Medal,
  Award,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import {
  formatScore,
  getSchoolInfo,
  getScorePredicate,
  type StudentPrivateReport,
  type StudentSubjectResult,
} from '@/src/utils/ranking';

interface StudentDashboardProps {
  report: StudentPrivateReport;
  onLogout: () => void;
}

function getRankHonorInfo(result: StudentSubjectResult) {
  const { rank, score, subject } = result;
  if (score === null || rank === null) {
    return {
      tier: 'ungraded' as const,
      label: 'Belum Mengikuti',
      encouragement: `Tidak tercatat sebagai peserta ujian pada mata pelajaran ${subject.label}.`,
      topBarClass: 'bg-slate-200',
    };
  }
  if (rank === 1) {
    return {
      tier: 'gold' as const,
      label: 'Peringkat #1 Terbaik Angkatan',
      encouragement: `Prestasi tertinggi di angkatan! Pertahankan dedikasi dan ketekunan belajar Anda.`,
      topBarClass: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600',
    };
  }
  if (rank <= 3) {
    return {
      tier: 'podium' as const,
      label: `3 Besar Angkatan`,
      encouragement: `Capaian luar biasa di jajaran tiga terbaik angkatan untuk ${subject.label}.`,
      topBarClass: 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600',
    };
  }
  if (rank <= 10) {
    return {
      tier: 'honor' as const,
      label: '10 Besar Angkatan',
      encouragement: `Hasil yang sangat membanggakan, masuk dalam sepuluh besar terbaik angkatan.`,
      topBarClass: 'bg-blue-700',
    };
  }
  if (score >= subject.kkm) {
    return {
      tier: 'pass' as const,
      label: 'Tuntas Kompetensi',
      encouragement: `Selamat, nilai Anda melampaui batas ketuntasan minimal (KKM ${subject.kkm}).`,
      topBarClass: 'bg-blue-700',
    };
  }
  return {
    tier: 'support' as const,
    label: 'Terus Tingkatkan',
    encouragement: `Tetap semangat berlatih untuk mencapai nilai ketuntasan minimal (KKM ${subject.kkm}).`,
    topBarClass: 'bg-amber-500',
  };
}

function getOverallBannerHighlight(report: StudentPrivateReport) {
  const ranks = [report.informatika.rank, report.webProgramming.rank].filter(
    (r): r is number => r !== null
  );
  const scores = [report.informatika.score, report.webProgramming.score].filter(
    (s): s is number => s !== null
  );

  const bestRank = ranks.length > 0 ? Math.min(...ranks) : null;
  const highestScore = scores.length > 0 ? Math.max(...scores) : null;

  if (bestRank === 1) {
    return {
      headline: `Pencapaian Terbaik #1 Angkatan Kelas ${report.jenjang}`,
      subtext:
        'Selamat atas prestasi gemilang meraih peringkat pertama di angkatan Anda.',
      icon: <Crown className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />,
      accentClass: 'text-amber-300',
    };
  }
  if (bestRank !== null && bestRank <= 3) {
    return {
      headline: `Jajaran 3 Besar Angkatan Kelas ${report.jenjang}`,
      subtext:
        'Selamat atas keberhasilan menembus tiga besar peringkat terbaik angkatan.',
      icon: <Medal className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />,
      accentClass: 'text-amber-300',
    };
  }
  if (bestRank !== null && bestRank <= 10) {
    return {
      headline: `Jajaran 10 Besar Angkatan Kelas ${report.jenjang}`,
      subtext:
        'Apresiasi tinggi atas kerja keras Anda menembus sepuluh besar angkatan.',
      icon: <Award className="h-5 w-5 text-amber-300 shrink-0" aria-hidden="true" />,
      accentClass: 'text-amber-300',
    };
  }
  if (highestScore !== null && highestScore >= 75) {
    return {
      headline: 'Capaian Akademik Tuntas',
      subtext:
        'Terima kasih atas usaha dan kedisiplinan Anda selama mengikuti ujian semester ini.',
      icon: <Award className="h-5 w-5 text-emerald-300 shrink-0" aria-hidden="true" />,
      accentClass: 'text-emerald-300',
    };
  }
  return {
    headline: 'Laporan Resmi Hasil Ujian Siswa',
    subtext:
      'Berikut adalah rincian nilai dan pemeringkatan Anda pada semester ini.',
    icon: <GraduationCap className="h-5 w-5 text-blue-300 shrink-0" aria-hidden="true" />,
    accentClass: 'text-blue-200',
  };
}

const SubjectResultCard: React.FC<{
  result: StudentSubjectResult;
  icon: React.ReactNode;
  description: string;
}> = ({ result, icon, description }) => {
  const { subject, score, rank, totalRankedParticipants, gradeLevel } = result;
  const hasScore = score !== null;
  const isPassing = hasScore && score >= subject.kkm;
  const predicate = getScorePredicate(score, subject.kkm);
  const progressWidth = hasScore ? Math.max(0, Math.min(100, score)) : 0;
  const honor = getRankHonorInfo(result);

  const renderRankIcon = () => {
    if (rank === 1) {
      return <Crown className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />;
    }
    if (rank === 2) {
      return <Medal className="h-5 w-5 text-slate-600 shrink-0" aria-hidden="true" />;
    }
    if (rank === 3) {
      return <Medal className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />;
    }
    if (rank !== null) {
      return <Trophy className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />;
    }
    return <MinusCircle className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />;
  };

  return (
    <section
      aria-label={`Hasil ujian ${subject.label}`}
      className="print-clean-card flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      {/* Top Prestige Hairline Accent */}
      <div className={`h-1.5 w-full ${honor.topBarClass}`} aria-hidden="true" />

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          {/* Card Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-lg shrink-0 ${
                  rank !== null && rank <= 3
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-slate-100 text-blue-700'
                }`}
              >
                {icon}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{subject.label}</h2>
                <p className="text-xs text-slate-500">{description}</p>
              </div>
            </div>

            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  honor.tier === 'gold' || honor.tier === 'podium'
                    ? 'text-amber-700'
                    : honor.tier === 'honor' || honor.tier === 'pass'
                      ? 'text-blue-700'
                      : 'text-slate-500'
                }`}
              >
                {honor.label}
              </span>
            </div>
          </div>

          {/* Dual Showcase: Score & Rank Side by Side */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Nilai Ujian</p>
              <p
                className={`mt-1.5 font-mono text-4xl font-bold tracking-tight tabular-nums sm:text-5xl ${
                  hasScore ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {formatScore(score)}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold">
                {!hasScore ? (
                  <>
                    <MinusCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="text-slate-500">{predicate}</span>
                  </>
                ) : isPassing ? (
                  <>
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-700">{predicate}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle
                      className="h-3.5 w-3.5 text-amber-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-amber-700">{predicate}</span>
                  </>
                )}
              </div>
            </div>

            <div className="border-l border-slate-100 pl-4 sm:pl-6">
              <p className="text-xs font-medium text-slate-500">Peringkat Angkatan</p>
              <div className="mt-1.5 flex items-center gap-2">
                {renderRankIcon()}
                <p
                  className={`font-mono text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                    rank !== null && rank <= 3
                      ? 'text-amber-700'
                      : rank !== null
                        ? 'text-slate-900'
                        : 'text-slate-400'
                  }`}
                >
                  {rank !== null ? `#${rank}` : '-'}
                </p>
              </div>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                {rank !== null
                  ? `Dari ${totalRankedParticipants} siswa Kelas ${gradeLevel}`
                  : `Kelas ${gradeLevel}`}
              </p>
            </div>
          </div>

          {/* Score Visual Bar */}
          <div className="mt-6">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  !hasScore
                    ? 'bg-slate-200'
                    : rank !== null && rank <= 3
                      ? 'bg-amber-500'
                      : isPassing
                        ? 'bg-blue-700'
                        : 'bg-amber-500'
                }`}
                style={{ width: `${progressWidth}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-xs text-slate-500 tabular-nums">
              <span>Skala 0 – 100</span>
              <span>KKM {subject.kkm}</span>
            </div>
          </div>
        </div>

        {/* Achievement Reflection */}
        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-xs leading-relaxed text-slate-600">
            {rank !== null
              ? `Peringkat ${rank} dari ${totalRankedParticipants} siswa Kelas ${gradeLevel} — ${honor.encouragement}`
              : honor.encouragement}
          </p>
        </div>
      </div>
    </section>
  );
};

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  report,
  onLogout,
}) => {
  const school = getSchoolInfo();
  const highlight = getOverallBannerHighlight(report);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="no-print w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {school.namaSekolah}
          </span>

          <div className="hidden md:flex items-center gap-3 text-sm text-slate-500">
            <span>Portal Prestasi Siswa</span>
            <span aria-hidden="true">·</span>
            <span>{school.semester}</span>
            <span aria-hidden="true">·</span>
            <span>{school.tahunAjaran}</span>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Print-only Header */}
      <div className="hidden print-only px-4 pt-4 pb-4 border-b border-slate-300">
        <p className="text-xs font-medium text-slate-500">
          {school.namaSekolah} · {school.semester} · {school.tahunAjaran}
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Kartu Hasil Ujian Siswa — {school.judulUjian}
        </h1>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Royal Prestige Honor Banner */}
          <section
            aria-label="Identitas dan apresiasi siswa"
            className="print-hero relative overflow-hidden rounded-xl bg-slate-900 text-white"
          >
            {/* Subtle Gold Top Trim */}
            <div
              className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600"
              aria-hidden="true"
            />

            {/* Subtle Geometric Crest SVG (non-text architectural decoration) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="no-print pointer-events-none absolute -right-10 -top-8 h-56 w-56 text-amber-400/10"
              fill="none"
            >
              <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="72" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
              <path
                d="M120 36L138 92H196L149 126L167 182L120 148L73 182L91 126L44 92H102L120 36Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>

            <div className="relative p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    {highlight.icon}
                    <span
                      className={`print-hero-accent text-sm font-semibold ${highlight.accentClass}`}
                    >
                      {highlight.headline}
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold tracking-tight sm:text-4xl [text-wrap:balance]">
                    {report.nama}
                  </h1>

                  <div className="print-hero-muted flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
                    <span className="font-mono tabular-nums">NISN {report.nisn}</span>
                    <span aria-hidden="true">·</span>
                    <span>Kelas {report.kelas}</span>
                    <span aria-hidden="true">·</span>
                    <span>{school.semester} {school.tahunAjaran}</span>
                  </div>

                  <p className="print-hero-muted max-w-xl pt-1 text-sm leading-relaxed text-slate-300">
                    {highlight.subtext}
                  </p>
                </div>

                <div className="no-print flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Cetak Sertifikat Nilai</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2 Subject Cards (Responsive: 1 col on mobile, 2 cols on desktop) */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <SubjectResultCard
              result={report.informatika}
              icon={<Cpu className="h-5 w-5" aria-hidden="true" />}
              description="Ujian Akhir Mata Pelajaran Informatika"
            />
            <SubjectResultCard
              result={report.webProgramming}
              icon={<Code2 className="h-5 w-5" aria-hidden="true" />}
              description="Ujian Akhir Mata Pelajaran Web Programming"
            />
          </div>

          {/* Privacy Confirmation Footer Note */}
          <div className="no-print mt-6 flex items-start gap-2.5 px-1 text-xs leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <p>
              Halaman ini bersifat pribadi dan hanya menampilkan data milik{' '}
              <span className="font-medium text-slate-700">{report.nama}</span>. Nilai dan
              peringkat tiap mata pelajaran berdiri sendiri dan tidak digabungkan.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
