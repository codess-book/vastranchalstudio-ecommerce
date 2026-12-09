import { Heart, Mail, Phone, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Logo } from '@/components/brand/Logo';
import { ProductCard, ProductCardSkeleton } from '@/components/product/ProductCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { Container } from '@/components/ui/Container';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { OtpInput } from '@/components/ui/OtpInput';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { SizeSelector } from '@/components/ui/SizeSelector';
import { Skeleton } from '@/components/ui/Skeleton';

/** Dev-only placeholder photo: a soft gradient in a garment-like colour. */
function placeholder(from, to, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="600" height="800" fill="url(#g)"/>
    <text x="300" y="410" text-anchor="middle" font-family="Georgia" font-size="34" fill="rgba(255,255,255,.75)">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PRODUCTS = [
  {
    slug: 'banarasi-silk-saree-maroon',
    name: 'Banarasi Silk Saree with Zari Border',
    category: 'Sarees',
    images: [placeholder('#7b1e2b', '#3f0d16', 'Front'), placeholder('#5c1621', '#2a080e', 'Back')],
    price: 3499,
    mrp: 5999,
    badge: 'New',
  },
  {
    slug: 'chikankari-kurta-set-ivory',
    name: 'Chikankari Cotton Kurta Set',
    category: 'Kurta Sets',
    images: [placeholder('#efe6d6', '#c9b79a', 'Front'), placeholder('#e2d5bf', '#b5a07f', 'Back')],
    price: 1899,
    mrp: 2499,
  },
  {
    slug: 'linen-co-ord-set-sage',
    name: 'Relaxed Linen Co-ord Set',
    category: 'Co-ord Sets',
    images: [placeholder('#a7b59c', '#5f7158', 'Front'), placeholder('#93a287', '#4e5f48', 'Back')],
    price: 1599,
    mrp: 2299,
    badge: 'Sale',
  },
  {
    slug: 'satin-wrap-dress-navy',
    name: 'Satin Wrap Midi Dress',
    category: 'Dresses',
    images: [placeholder('#2b3a67', '#121a33', 'Front')],
    price: 2199,
    mrp: 2199,
  },
];

const COLOURS = [
  ['primary', '#2b201c'],
  ['rose', '#a8344d'],
  ['gold', '#b8864b'],
  ['gold-dark', '#8a5f2c'],
  ['gold-light', '#ecdcc0'],
  ['champagne', '#dcc08e'],
  ['espresso', '#1c1512'],
  ['cream', '#f8f3ec'],
  ['cream-dark', '#efe6d8'],
  ['ink', '#231c20'],
  ['muted', '#6b6166'],
  ['line', '#e8e1e4'],
  ['success', '#1f7a4d'],
  ['danger', '#b3261e'],
];

function Section({ title, children }) {
  return (
    <section className="border-t border-line py-12">
      <h2 className="mb-8 text-3xl text-primary">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  const [size, setSize] = useState('M');
  const [colour, setColour] = useState('Maroon');
  const [qty, setQty] = useState(1);
  const [otp, setOtp] = useState('');
  const [wishlist, setWishlist] = useState(['banarasi-silk-saree-maroon']);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleWishlist = (product) =>
    setWishlist((list) =>
      list.includes(product.slug)
        ? list.filter((s) => s !== product.slug)
        : [...list, product.slug],
    );

  return (
    <Container className="py-12">
      <header className="mb-4">
        <p className="text-[11px] tracking-[0.2em] text-gold-dark uppercase">Development only</p>
        <h1 className="mt-2 text-5xl text-ink">Design System</h1>
        <p className="mt-3 max-w-xl text-muted">
          Every building block of the Vastranchal storefront in one place.
        </p>
      </header>

      <Section title="Colours">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-7">
          {COLOURS.map(([name, hex]) => (
            <div key={name}>
              <div className="h-16 ring-1 ring-line" style={{ backgroundColor: hex }} />
              <p className="mt-2 text-xs font-medium">{name}</p>
              <p className="text-xs text-muted">{hex}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <div className="flex flex-col gap-4">
          <p className="text-[11px] tracking-[0.2em] text-gold-dark uppercase">Eyebrow · Jost</p>
          <h1 className="text-5xl sm:text-6xl">
            Draped in <em className="text-gold-dark">elegance</em>
          </h1>
          <h2 className="text-4xl">Cormorant Garamond for headings</h2>
          <h3 className="text-2xl">Festive Edit 2026</h3>
          <p className="max-w-2xl leading-relaxed text-muted">
            Jost for body text, prices and buttons. Clean and very readable on small screens, while
            the serif headings bring the boutique feel.
          </p>
        </div>
      </Section>

      <Section title="Logo">
        <div className="flex flex-wrap items-center gap-8">
          <Logo height={56} />
          <Logo variant="full" height={110} />
          <div className="flex items-center gap-6 bg-primary px-8 py-6">
            <Logo tone="light" height={48} />
            <Logo variant="full" tone="light" height={80} />
          </div>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Add to Bag</Button>
          <Button variant="secondary">Buy Now</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="gold">Shop Sale</Button>
          <Button variant="link">Text link</Button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">
            <ShoppingBag className="size-4" /> Large with icon
          </Button>
          <Button
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            Click: loading
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Form inputs">
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <Input label="Full name" placeholder="Priya Sharma" autoComplete="name" />
          <Input
            label="Mobile number"
            placeholder="98765 43210"
            inputMode="numeric"
            leftIcon={<Phone />}
            hint="We'll send an OTP to verify"
          />
          <Input
            label="Email"
            type="email"
            leftIcon={<Mail />}
            error="Enter a valid email address"
          />
          <Input label="Disabled" disabled value="Not editable" readOnly />
        </div>
        <div className="mt-8 flex flex-col gap-3">
          <p className="text-xs font-medium tracking-wide">OTP (try pasting 123456)</p>
          <OtpInput value={otp} onChange={setOtp} />
          <Checkbox label="Keep me signed in" defaultChecked />
        </div>
      </Section>

      <Section title="Product options">
        <div className="flex flex-col gap-8">
          <div>
            <p className="mb-3 text-xs font-medium tracking-wide">Size</p>
            <SizeSelector
              value={size}
              onChange={setSize}
              options={[
                { value: 'XS', available: true },
                { value: 'S', available: true },
                { value: 'M', available: true },
                { value: 'L', available: false },
                { value: 'XL', available: true },
                { value: 'XXL', available: true },
              ]}
            />
          </div>
          <ColorSwatches
            value={colour}
            onChange={setColour}
            options={[
              { name: 'Maroon', hex: '#7b1e2b' },
              { name: 'Ivory', hex: '#efe6d6' },
              { name: 'Sage', hex: '#8a9a7e' },
              { name: 'Navy', hex: '#2b3a67' },
              { name: 'Mustard', hex: '#c9952b' },
            ]}
          />
          <div className="flex items-center gap-4">
            <QuantityStepper value={qty} onChange={setQty} />
            <span className="text-sm text-muted">Quantity</span>
          </div>
        </div>
      </Section>

      <Section title="Price and badges">
        <div className="flex flex-col gap-4">
          <Price price={1299} mrp={2499} size="lg" />
          <Price price={1299} mrp={2499} />
          <Price price={899} />
          <div className="flex flex-wrap gap-3">
            <Badge>New</Badge>
            <Badge variant="gold">Sale</Badge>
            <Badge variant="neutral">Bestseller</Badge>
            <Badge variant="soft">Only 2 left</Badge>
            <Badge variant="success">In stock</Badge>
            <Badge variant="danger">Sold out</Badge>
          </div>
        </div>
      </Section>

      <Section title="Product cards">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {PRODUCTS.map((product, index) => (
            <ProductCard
              key={product.slug}
              product={product}
              priority={index < 2}
              wishlisted={wishlist.includes(product.slug)}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
        <p className="mt-10 mb-4 text-xs font-medium tracking-wide">Loading state</p>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <div className="hidden flex-col gap-3 lg:flex">
            <Skeleton className="h-40" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </Section>

      <Section title="Overlays and feedback">
        <div className="flex flex-wrap gap-4">
          <Button variant="outline" onClick={() => setModalOpen(true)}>
            Open modal
          </Button>
          <Button variant="outline" onClick={() => setDrawerOpen(true)}>
            Open cart drawer
          </Button>
          <Button variant="outline" onClick={() => toast.success('Added to your bag')}>
            Success toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error('Size M is out of stock', { description: 'Try another size.' })
            }
          >
            Error toast
          </Button>
        </div>

        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="Login or sign up"
          description="Enter your mobile number to continue."
        >
          <div className="flex flex-col gap-4">
            <Input label="Mobile number" inputMode="numeric" leftIcon={<Phone />} />
            <Button fullWidth onClick={() => setModalOpen(false)}>
              Send OTP
            </Button>
          </div>
        </Modal>

        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="Your Bag"
          footer={
            <Button fullWidth size="lg">
              Checkout
            </Button>
          }
        >
          <EmptyState
            icon={<ShoppingBag />}
            title="Your bag is empty"
            description="Looks like you haven't added anything yet."
            action={
              <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
                Continue shopping
              </Button>
            }
          />
        </Drawer>

        <div className="mt-10 border border-line bg-white">
          <EmptyState
            icon={<Heart />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it for later."
            action={<Button variant="secondary">Explore new arrivals</Button>}
          />
        </div>
      </Section>
    </Container>
  );
}
