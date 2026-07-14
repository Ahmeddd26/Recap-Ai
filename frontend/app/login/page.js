import AuthCard from '@/components/AuthCard';

export const metadata = {
  title: 'Log in — RecapAI',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-paper px-6 py-16">
      <AuthCard mode="login" />
    </main>
  );
}
