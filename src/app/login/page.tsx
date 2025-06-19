
import { LoginForm } from '@/components/auth/LoginForm';
import { InsightFlowLogo } from '@/components/icons/InsightFlowLogo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="absolute top-8 left-8">
        <InsightFlowLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline tracking-tight">Welcome Back</CardTitle>
          <CardDescription>Sign in to access your intelligent data insights.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} TCS InsightFlow. All rights reserved.</p>
        <p className="mt-1">Empowering enterprises with data clarity.</p>
      </footer>
    </main>
  );
}
