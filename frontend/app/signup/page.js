import AuthCard from '@/components/AuthCard';

export const metadata = {
  title: 'Start Free — RecapAI',
};

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-paper px-6 py-16">
      <AuthCard mode="signup" />
    </main>
  );
}
