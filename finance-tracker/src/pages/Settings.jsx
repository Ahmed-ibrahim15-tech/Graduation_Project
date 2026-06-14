import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Eye, EyeOff, Save, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError } from '@/components/common/FieldError';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useAuth, getErrorMessage } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { changePasswordSchema } from '@/validation/auth.validation';
import { CURRENCIES, LANGUAGES } from '@/utils/constants';
import { getInitials } from '@/utils/format';

function ProfileTab() {
  const { user } = useAuthStore();
  const { updateProfile, loading } = useProfile();
  const [form, setForm] = useState({ userName: '', phone: '' });

  useEffect(() => {
    setForm({ userName: user?.userName || '', phone: user?.phone || '' });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(form);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to update your profile.'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile information</CardTitle>
        <CardDescription>Update your personal details.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user?.userImage?.secure_url} alt={user?.userName} />
              <AvatarFallback className="text-lg">{getInitials(user?.userName || 'U')}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user?.userName}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="userName">Username</Label>
              <Input id="userName" value={form.userName} onChange={(e) => setForm((f) => ({ ...f, userName: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email || ''} disabled />
            </div>
          </div>

          <div className="space-y-1.5 sm:w-1/2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+20 100 000 0000" />
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" loading={loading}>
            <Save className="h-4 w-4" />
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function PreferencesTab() {
  const { user } = useAuthStore();
  const { theme, toggleTheme, language, setLanguage } = useUIStore();
  const { updateSettings, loading } = useProfile();
  const [currency, setCurrency] = useState(user?.currency || 'EGP');

  useEffect(() => {
    setCurrency(user?.currency || 'EGP');
  }, [user]);

  const handleThemeChange = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    try {
      await updateSettings({ theme: next, language });
    } catch {
      // Theme already applied locally; backend sync failure isn't critical
    }
  };

  const handleLanguageChange = async (value) => {
    setLanguage(value);
    try {
      await updateSettings({ theme, language: value });
      toast.success('Preferences saved.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save preferences.'));
    }
  };

  const handleCurrencyChange = async (value) => {
    setCurrency(value);
    try {
      await updateSettings({ currency: value });
      toast.success('Default currency updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to update currency.'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>Customize how Finance Tracker looks and feels.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-border p-4">
          <div>
            <p className="font-medium">Dark mode</p>
            <p className="text-sm text-muted-foreground">Switch between light and dark themes.</p>
          </div>
          <Switch checked={theme === 'dark'} onCheckedChange={handleThemeChange} disabled={loading} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Language</Label>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Default currency</Label>
            <Select value={currency} onValueChange={handleCurrencyChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SecurityTab() {
  const { changePassword, loading } = useProfile();
  const [showPasswords, setShowPasswords] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: joiResolver(changePasswordSchema) });

  const onSubmit = async (values) => {
    try {
      const { confirmPassword, ...payload } = values;
      await changePassword(payload);
      toast.success('Password updated.');
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to change your password.'));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Security</CardTitle>
        <CardDescription>Update your password to keep your account secure.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          <div className="space-y-1.5 sm:w-1/2">
            <Label htmlFor="oldPassword">Current password</Label>
            <Input id="oldPassword" type={showPasswords ? 'text' : 'password'} {...register('oldPassword')} />
            <FieldError message={errors.oldPassword?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">New password</Label>
              <div className="relative">
                <Input id="newPassword" type={showPasswords ? 'text' : 'password'} className="pr-10" {...register('newPassword')} />
                <button
                  type="button"
                  onClick={() => setShowPasswords((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                >
                  {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError message={errors.newPassword?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <Input id="confirmPassword" type={showPasswords ? 'text' : 'password'} {...register('confirmPassword')} />
              <FieldError message={errors.confirmPassword?.message} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" loading={loading}>
            <ShieldCheck className="h-4 w-4" />
            Update password
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function DangerZone() {
  const navigate = useNavigate();
  const { deleteProfile, loading } = useProfile();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteProfile();
      toast.success('Your account has been deleted.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete your account.'));
    }
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-destructive">Danger zone</CardTitle>
        <CardDescription>Permanently delete your account and all associated data.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" />
          Delete account
        </Button>
      </CardFooter>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete your account?"
        description="This action is permanent. All your accounts, transactions, budgets and goals will be removed."
        confirmLabel="Delete account"
        loading={loading}
        onConfirm={handleDelete}
      />
    </Card>
  );
}

export default function Settings() {
  const { fetchProfile } = useAuth();

  useEffect(() => {
    fetchProfile().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your profile, preferences and security." />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">
            <UserIcon className="h-4 w-4 mr-1.5" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <ProfileTab />
          <DangerZone />
        </TabsContent>

        <TabsContent value="preferences">
          <PreferencesTab />
        </TabsContent>

        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
