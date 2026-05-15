# Logo Component Usage Guide

The `Logo` component is a flexible, reusable component for displaying the Conflux logo in different variants across the application.

## Import

```tsx
import { Logo } from "@/components/logo";
```

## Props

| Prop       | Type                                | Default      | Description                                           |
| ---------- | ----------------------------------- | ------------ | ----------------------------------------------------- |
| `variant`  | `"primary"` \| `"secondary"`        | `"primary"`  | The logo variant to display                           |
| `size`     | `number`                            | -            | Size in pixels (maintains aspect ratio automatically) |
| `className`| `string`                            | -            | Additional CSS classes                                |
| `priority` | `boolean`                           | `false`      | Next.js Image priority loading                        |

## Variants

### 1. Primary (Default)
Main logo for general use across the app.

```tsx
<Logo variant="primary" />
```

**Best for:** Main branding, headers, navigation, hero sections, marketing materials

### 2. Secondary
Alternative logo variant for specific contexts.

```tsx
<Logo variant="secondary" />
```

**Best for:** Dark backgrounds, footer sections, alternative branding contexts

## Usage Examples

### Basic Usage

```tsx
// Default primary logo
<Logo />

// Secondary variant
<Logo variant="secondary" />

// Primary with custom size
<Logo variant="primary" size={200} />
```

### Custom Sizing

```tsx
// Using size prop (maintains aspect ratio automatically)
<Logo variant="primary" size={200} />

// Different sizes
<Logo variant="primary" size={150} />
<Logo variant="secondary" size={120} />

// Responsive sizing with Tailwind
<Logo variant="primary" className="w-32 h-auto md:w-48" />
```

### In Navigation/Header

```tsx
function Header() {
  return (
    <header className="flex items-center gap-4 p-4">
      <Logo variant="primary" size={120} />
    </header>
  );
}
```

### In Sidebar

```tsx
function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900">
      <div className="p-4">
        <Logo variant="primary" size={80} />
      </div>
    </aside>
  );
}
```

### Landing Page Hero

```tsx
function Hero() {
  return (
    <section className="text-center py-20">
      <Logo variant="primary" size={250} priority />
      <h1 className="mt-8 text-4xl font-bold">
        Welcome to Conflux
      </h1>
    </section>
  );
}
```

### Loading State

```tsx
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Logo
        variant="primary"
        size={100}
        className="animate-pulse"
      />
    </div>
  );
}
```

### Authentication Pages

```tsx
function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <Logo variant="primary" size={150} />
      <div className="mt-8">
        {/* Login form */}
      </div>
    </div>
  );
}
```

### Dark Background

```tsx
function DarkSection() {
  return (
    <div className="bg-gray-900 p-8">
      <Logo variant="secondary" size={150} />
    </div>
  );
}
```

### Email Signature

```tsx
function EmailSignature() {
  return (
    <div className="border-t pt-4 mt-8">
      <Logo variant="primary" size={120} />
      <p className="mt-2 text-sm text-gray-600">
        Conflux - Plataforma de Reserva de Espacios
      </p>
    </div>
  );
}
```

## Default Dimensions

Each variant has default dimensions that are used when no size is specified:

- **primary**: 200×100px
- **secondary**: 200×100px

## Performance Tips

1. **Use `priority` prop** for above-the-fold logos (hero sections, headers)
2. **Use `size` prop** to control logo dimensions (aspect ratio is maintained automatically)
3. **Choose the appropriate variant** for the background context

## Accessibility

The component automatically includes `alt="Conflux"` for screen readers. For better accessibility in specific contexts, you can wrap the logo:

```tsx
<div role="img" aria-label="Conflux company logo">
  <Logo variant="primary" />
</div>
```
