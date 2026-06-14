import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { KeyRound, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/common/FieldError';
import { forgetPasswordSchema } from '@/validation/auth.validation';
import { useAuth, getErrorMessage } from '@/hooks/useAuth';

export default function ForgetPassword() {
  const navigate = useNavigate();
  const { forgetPassword, loading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: joiResolver(forgetPasswordSchema) });

  const onSubmit = async (values) => {
    try {
      await forgetPassword(values);
      toast.success('Check your email for a reset code.');
      navigate('/reset-password', { state: { email: values.email } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to send the reset code.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Forgot your password?</h2>
        <p className="text-sm text-muted-foreground">
          Enter your email and we&apos;ll send you a code to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register('email')} />
          <FieldError message={errors.email?.message} />
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <Send className="h-4 w-4" />
          Send reset code
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
