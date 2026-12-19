import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';
import Card from './ui/Card';

export default function ProfilePhoto({ onSaved }) {
  const { authFetchJson, user } = useAuth();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file) => {
    if (!file || busy) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Choose an image up to 10 MB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('image', file);
      const uploaded = await authFetchJson('/upload/profile-pic', { method: 'POST', body });
      await authFetchJson('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ profilePicUrl: uploaded.url }),
      });
      if (inputRef.current) inputRef.current.value = '';
      await onSaved();
    } catch (cause) {
      setError(cause.message || 'Photo could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-7 flex flex-col items-center gap-4 text-center">
      {user?.profilePicUrl ? (
        <img
          src={user.profilePicUrl}
          alt="Your profile photo"
          className="h-22 w-22 rounded-full object-cover border border-stone-200 dark:border-stone-700"
        />
      ) : (
        <div className="h-22 w-22 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
          <span className="text-3xl font-semibold text-emerald-700 dark:text-emerald-400">
            {(user?.name || 'U').slice(0, 1).toUpperCase()}
          </span>
        </div>
      )}

      <div className="space-y-0.5">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          {user?.name || 'Your account'}
        </h2>
        <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">
          {user?.role?.toLowerCase().replaceAll('_', ' ')} · Upcycle community
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Profile photo"
        onChange={(event) => {
          void upload(event.target.files?.[0] || null);
        }}
      />

      <Button
        variant="outline"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <span className="material-symbols-outlined text-[18px]">photo_camera</span>
        <span>{busy ? 'Saving photo…' : 'Change photo'}</span>
      </Button>

      {error && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
          {error}
        </p>
      )}
    </Card>
  );
}
