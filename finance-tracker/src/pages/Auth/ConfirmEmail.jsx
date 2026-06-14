import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { MailCheck, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/common/FieldError';
import { OtpInput } from '@/components/common/OtpInput';
import { confirmEmailSchema } from '@/validation/auth.validation';
import { useAuth, getErrorMessage } from '@/hooks/useAuth';

export default function ConfirmEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { confirmEmail, loading } = useAuth();
  const prefillEmail = location.state?.email || '';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: joiResolver(confirmEmailSchema),
    defaultValues: { email: prefillEmail, otp: '' },
  });

  const onSubmit = async (values) => {
    try {
      await confirmEmail(values);
      toast.success('Email verified! You can now sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to verify your email.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Verify your email</h2>
        <p className="text-sm text-muted-foreground">
          Enter the 5-digit code we sent to your inbox to activate your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register('email')} />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="otp">Verification code</Label>
          <Controller
            name="otp"
            control={control}
            render={({ field }) => (
              <OtpInput value={field.value} onChange={field.onChange} />
            )}
          />
          <div className="text-center">
            <FieldError message={errors.otp?.message} />
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <ShieldCheck className="h-4 w-4" />
          Verify email
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Back to{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
