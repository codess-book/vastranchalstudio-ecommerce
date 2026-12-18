import { useMutation } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/FormAlert';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { setSessionUser } from '@/features/auth/session';
import { apiErrorText } from '@/i18n';
import { apiClient } from '@/services/api/apiClient';

/** POST /account/me/delete { password } or { confirm: 'DELETE' } (Google-only accounts). */
const deleteAccount = (body) => apiClient.post('/account/me/delete', body).then((r) => r.data);

/**
 * "Delete my account": erases the account and its personal details (orders
 * and invoices stay, as tax law needs). Asks for the password, or for
 * DELETE typed in on an account that only signs in with Google.
 */
export function DeleteAccount({ user }) {
  const { t } = useTranslation('account');
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const remove = useMutation({ mutationFn: deleteAccount });
  const ready = user.hasPassword ? password.length > 0 : confirm.trim().toUpperCase() === 'DELETE';

  const submit = (event) => {
    event.preventDefault();
    if (!ready) return;
    remove.mutate(user.hasPassword ? { password } : { confirm: 'DELETE' }, {
      onSuccess: () => {
        setSessionUser(null);
        toast.success(t('profile.deleted'));
        navigate('/', { replace: true });
      },
    });
  };

  return (
    <section className="border border-line bg-white/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-ink">{t('profile.deleteTitle')}</p>
          <p className="mt-1 text-sm text-muted">{t('profile.deleteText')}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          className="hover:border-danger hover:text-danger"
        >
          <Trash2 className="size-4" /> {t('profile.deleteButton')}
        </Button>
      </div>

      <Modal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            remove.reset();
            setPassword('');
            setConfirm('');
          }
        }}
        title={t('profile.deleteConfirmTitle')}
        description={t('profile.deleteConfirmText')}
      >
        <form onSubmit={submit} noValidate className="space-y-5">
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            <li>{t('profile.deleteWhat1')}</li>
            <li>{t('profile.deleteWhat2')}</li>
            <li>{t('profile.deleteWhat3')}</li>
          </ul>
          {user.hasPassword ? (
            <PasswordInput
              id="delete-password"
              label={t('fields.password')}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          ) : (
            <Input
              id="delete-confirm"
              label={t('profile.deleteType')}
              value={confirm}
              autoComplete="off"
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="DELETE"
            />
          )}
          <FormAlert>{remove.error && apiErrorText(remove.error)}</FormAlert>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t('profile.deleteKeep')}
            </Button>
            <Button
              type="submit"
              disabled={!ready}
              loading={remove.isPending}
              className="bg-danger hover:bg-danger/90"
            >
              {t('profile.deleteFinal')}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
