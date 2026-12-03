import React, { useState, useRef } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  User,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  GraduationCap,
  Code2,
  Cpu,
} from 'lucide-react';
import {
  authenticateStudent,
  getSchoolInfo,
  isAdminCredentials,
  type StudentPrivateReport,
} from '@/src/utils/ranking';

export type LoginRoleTab = 'student' | 'admin';

interface LoginViewProps {
  onStudentLogin: (report: StudentPrivateReport) => void;
  onAdminLogin: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onStudentLogin,
  onAdminLogin,
}) => {
  const school = getSchoolInfo();
  const [roleTab, setRoleTab] = useState<LoginRoleTab>('student');
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const identifierInputRef = useRef<HTMLInputElement>(null);

  const handleTabChange = (nextTab: LoginRoleTab) => {
    setRoleTab(nextTab);
    setErrorMessage(null);
    setSecret('');
  };

  const handleFocusForm = () => {
    identifierInputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedId = identifier.trim();
    if (!trimmedId || !secret.trim()) {
      setErrorMessage(
        roleTab === 'student'
          ? 'Mohon lengkapi NISN dan Nama Ibu Kandung terlebih dahulu.'
          : 'Mohon lengkapi Username dan Password administrator.'
      );
      return;
    }

    // Automatic role detection: check Admin credentials first, then Student credentials
    if (isAdminCredentials(trimmedId, secret)) {
      onAdminLogin();
      return;
    }

    const studentReport = authenticateStudent(trimmedId, secret);
    if (studentReport) {
      onStudentLogin(studentReport);
      return;
    }

    if (roleTab === 'admin') {
      setErrorMessage('Username atau password administrator tidak sesuai.');
    } else {
      setErrorMessage(
        'NISN atau Nama Ibu Kandung tidak ditemukan. Periksa kembali data Anda sesuai catatan sekolah.'
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {school.namaSekolah}
          </a>

          <nav
            aria-label="Navigasi informasi"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#mapel"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Mata Pelajaran
            </a>
            <a
              href="#privasi"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Privasi Data
            </a>
            <a
              href="#panduan"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Panduan Masuk
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleFocusForm}
              className="min-h-[40px] rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
            >
              Cek Nilai
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Academic Overview */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
                  <span>{school.semester}</span>
                  <span aria-hidden="true">·</span>
                  <span>Tahun Ajaran {school.tahunAjaran}</span>
                  <span aria-hidden="true">·</span>
                  <span>Jenjang Kelas 7, 8, dan 9</span>
                </div>

                <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.15] [text-wrap:balance]">
                  {school.judulUjian} Informatika dan Web Programming
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-600">
                  Portal resmi pengecekan hasil ujian dan peringkat angkatan siswa tingkat SMP.
                  Setiap siswa hanya dapat melihat nilai serta peringkat miliknya sendiri demi
                  menjaga kerahasiaan data pribadi.
                </p>

                {/* Subject & Privacy Overview */}
                <div
                  id="mapel"
                  className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 text-slate-900">
                      <Cpu className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
                      <h2 className="text-base font-semibold">Informatika</h2>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      Penilaian dan peringkat dihitung terpisah per angkatan (Kelas 7, 8, dan 9)
                      menggunakan standar pemeringkatan kompetisi.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 text-slate-900">
                      <Code2 className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
                      <h2 className="text-base font-semibold">Web Programming</h2>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      Evaluasi praktik dan teori pemrograman web dengan pemeringkatan independen
                      tanpa penggabungan nilai antar mata pelajaran.
                    </p>
                  </div>
                </div>
              </div>

              {/* Privacy & Login Guide */}
              <div
                id="privasi"
                className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>Jaminan Privasi Siswa</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Halaman siswa tidak pernah menampilkan daftar nama maupun nilai siswa lain.
                  </p>
                </div>

                <div id="panduan" className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <GraduationCap className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
                    <span>Cara Masuk Siswa</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Gunakan NISN sebagai username dan Nama Ibu Kandung sebagai kata sandi.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Login Card */}
            <div className="flex flex-col justify-center lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    Masuk ke Portal Nilai
                  </h2>
                  <p className="text-sm text-slate-600">
                    Pilih peran akses atau masuk langsung menggunakan kredensial Anda.
                  </p>
                </div>

                {/* Role Switcher */}
                <div
                  role="tablist"
                  aria-label="Pilih tipe pengguna"
                  className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleTab === 'student'}
                    onClick={() => handleTabChange('student')}
                    className={`min-h-[40px] rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      roleTab === 'student'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Portal Siswa
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roleTab === 'admin'}
                    onClick={() => handleTabChange('admin')}
                    className={`min-h-[40px] rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      roleTab === 'admin'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Administrator
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 text-red-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-identifier"
                      className="block text-sm font-medium text-slate-800"
                    >
                      {roleTab === 'student' ? 'NISN Siswa' : 'Username Admin'}
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        ref={identifierInputRef}
                        id="login-identifier"
                        type="text"
                        inputMode={roleTab === 'student' ? 'numeric' : 'text'}
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder={
                          roleTab === 'student'
                            ? 'Contoh: 0112233401'
                            : 'Masukkan username administrator'
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-secret"
                      className="block text-sm font-medium text-slate-800"
                    >
                      {roleTab === 'student' ? 'Nama Ibu Kandung' : 'Password'}
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="login-secret"
                        type={showSecret ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={secret}
                        onChange={(e) => {
                          setSecret(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder={
                          roleTab === 'student'
                            ? 'Masukkan nama ibu kandung'
                            : 'Masukkan password'
                        }
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecret((prev) => !prev)}
                        aria-label={showSecret ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-700"
                      >
                        {showSecret ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {roleTab === 'student' && (
                      <p className="text-xs leading-relaxed text-slate-500">
                        Sistem otomatis mencocokkan huruf besar/kecil dan spasi (contoh:
                        &ldquo;Siti Aminah&rdquo; maupun &ldquo;sitiaminah&rdquo;).
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    <span>
                      {roleTab === 'student' ? 'Lihat Nilai Saya' : 'Masuk Dashboard Admin'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            {school.namaSekolah} · Sistem Informasi Pengumuman Nilai Ujian
          </span>
          <span>Mata Pelajaran Informatika dan Web Programming</span>
        </div>
      </footer>
    </div>
  );
};
