/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LoginView } from '@/src/components/LoginView';
import { StudentDashboard } from '@/src/components/StudentDashboard';
import { AdminDashboard } from '@/src/components/AdminDashboard';
import type { StudentPrivateReport } from '@/src/utils/ranking';

type AuthSession =
  | { role: 'guest' }
  | { role: 'student'; report: StudentPrivateReport }
  | { role: 'admin' };

export default function App() {
  const [session, setSession] = useState<AuthSession>({ role: 'guest' });

  const handleLogout = () => {
    setSession({ role: 'guest' });
  };

  if (session.role === 'student') {
    return (
      <StudentDashboard
        report={session.report}
        onLogout={handleLogout}
      />
    );
  }

  if (session.role === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <LoginView
      onStudentLogin={(report) => setSession({ role: 'student', report })}
      onAdminLogin={() => setSession({ role: 'admin' })}
    />
  );
}
