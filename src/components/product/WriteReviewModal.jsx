import { CheckCircle2 } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useSubmitReview } from '@/features/catalog/useProductReviews';
import { StarInput } from './Stars';

const MIN_BODY = 20;
const MAX_BODY = 1000;
const EMPTY = { rating: 0, title: '', body: '', name: '', size: '' };

/**
 * Review form. Submitted reviews are held for moderation and published from
 * the admin panel. After the auth step the name comes from the account and
 * only verified buyers can post.
 */
export function WriteReviewModal({ open, onOpenChange, product }) {
  const bodyId = useId();
  const sizeId = useId();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const submit = useSubmitReview(product.slug);
  const sized = product.sizes.length > 1;

  const set = (key) => (event) => {
    const value = typeof event === 'object' ? event.target.value : event;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const close = (next) => {
    onOpenChange(next);
    if (!next) {
      // Reset after the closing animation.
      setTimeout(() => {
        setForm(EMPTY);
        setErrors({});
        submit.reset();
      }, 200);
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const found = {};
    if (!form.rating) found.rating = 'Please choose a star rating.';
    if (form.body.trim().length < MIN_BODY)
      found.body = `Please write at least ${MIN_BODY} characters.`;
    if (!form.name.trim()) found.name = 'Please enter your name.';
    setErrors(found);
    if (Object.keys(found).length === 0) submit.mutate(form);
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      title={submit.isSuccess ? 'Thank you!' : 'Write a review'}
      description={submit.isSuccess ? undefined : product.name}
      className="max-w-lg"
    >
      {submit.isSuccess ? (
        <div className="flex flex-col items-center py-4 text-center">
          <CheckCircle2 className="size-12 text-success" />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Your review has been received. It will appear on the product page once our team has
            checked it, usually within 24 hours.
          </p>
          <Button className="mt-6" onClick={() => close(false)}>
            Done
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-ink">Overall rating</p>
            <StarInput value={form.rating} onChange={set('rating')} invalid={!!errors.rating} />
            {errors.rating && <p className="mt-1.5 text-xs text-danger">{errors.rating}</p>}
          </div>

          <Input
            label="Title (optional)"
            placeholder="Sum it up in a few words"
            maxLength={80}
            value={form.title}
            onChange={set('title')}
          />

          <div>
            <label
              htmlFor={bodyId}
              className="mb-1.5 block text-xs font-medium tracking-wide text-ink"
            >
              Your review
            </label>
            <textarea
              id={bodyId}
              rows={4}
              maxLength={MAX_BODY}
              placeholder="How was the fabric, fit and colour? Where did you wear it?"
              value={form.body}
              onChange={set('body')}
              aria-invalid={!!errors.body || undefined}
              className="w-full resize-none border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted/70 focus:border-primary aria-invalid:border-danger"
            />
            <div className="mt-1 flex justify-between text-xs">
              <span className="text-danger">{errors.body}</span>
              <span className="text-muted">
                {form.body.length}/{MAX_BODY}
              </span>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Your name"
              autoComplete="name"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
            />
            {sized && (
              <div>
                <label
                  htmlFor={sizeId}
                  className="mb-1.5 block text-xs font-medium tracking-wide text-ink"
                >
                  Size bought (optional)
                </label>
                <select
                  id={sizeId}
                  value={form.size}
                  onChange={set('size')}
                  className="h-12 w-full border border-line bg-white px-3 text-[15px] text-ink outline-none focus:border-primary"
                >
                  <option value="">Select</option>
                  {product.sizes.map((size) => (
                    <option key={size}>{size}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {submit.isError && (
            <p role="alert" className="text-sm text-danger">
              {submit.error.message}
            </p>
          )}

          <Button type="submit" fullWidth loading={submit.isPending}>
            Submit review
          </Button>
          <p className="text-center text-xs text-muted">
            Reviews are checked by our team before they are published.
          </p>
        </form>
      )}
    </Modal>
  );
}
