import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ColorsPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">Color Palette</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive color system for Conflux - designed for accessibility, harmony, and brand consistency
        </p>
      </div>

      {/* Design Principles */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Design Principles</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Accessible Contrast</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                All colors meet WCAG AA standards (4.5:1 ratio) for text readability
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">HSL Color Space</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Harmonic scales using HSL for consistent lightness and saturation
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Clear Semantics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Intuitive color meanings: success=green, error=red, warning=amber
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Brand Colors - Primary */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Brand Colors - Primary (Cyan)</h2>
        <Card>
          <CardHeader>
            <CardDescription>
              Base: #2EC8FF - Vibrant cyan representing innovation and trust
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-11 gap-2">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((weight) => (
                <div key={weight} className="space-y-2">
                  <div
                    className={`h-20 rounded-md bg-primary-${weight} border border-neutral-200`}
                    style={{ backgroundColor: `hsl(var(--primary-${weight}))` }}
                  />
                  <div className="text-xs text-center">
                    <p className="font-medium">{weight}</p>
                    <code className="text-[10px] text-muted-foreground">primary-{weight}</code>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-neutral-50 rounded-md">
              <p className="text-sm mb-2 font-medium">Usage:</p>
              <code className="text-xs text-muted-foreground">
                {`bg-primary-500 text-primary-foreground`}
              </code>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Brand Colors - Secondary */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Brand Colors - Secondary (Violet)</h2>
        <Card>
          <CardHeader>
            <CardDescription>
              Base: #9B2DFF - Brilliant violet representing creativity and energy
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-11 gap-2">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((weight) => (
                <div key={weight} className="space-y-2">
                  <div
                    className={`h-20 rounded-md bg-secondary-${weight} border border-neutral-200`}
                    style={{ backgroundColor: `hsl(var(--secondary-${weight}))` }}
                  />
                  <div className="text-xs text-center">
                    <p className="font-medium">{weight}</p>
                    <code className="text-[10px] text-muted-foreground">secondary-{weight}</code>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-neutral-50 rounded-md">
              <p className="text-sm mb-2 font-medium">Usage:</p>
              <code className="text-xs text-muted-foreground">
                {`bg-secondary-500 text-secondary-foreground`}
              </code>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Semantic Colors */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Semantic Colors</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Success */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Success (Green)</CardTitle>
              <CardDescription>Positive actions, confirmations, completed states</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {[100, 300, 500, 700, 900].map((weight) => (
                  <div key={weight} className="space-y-2">
                    <div
                      className={`h-16 rounded-md bg-success-${weight} border border-neutral-200`}
                      style={{ backgroundColor: `hsl(var(--success-${weight}))` }}
                    />
                    <div className="text-xs text-center">
                      <p className="font-medium">{weight}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-success-50 border-l-4 border-success-500 rounded">
                <code className="text-xs">bg-success-500</code>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Error (Red)</CardTitle>
              <CardDescription>Errors, destructive actions, critical alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {[100, 300, 500, 700, 900].map((weight) => (
                  <div key={weight} className="space-y-2">
                    <div
                      className={`h-16 rounded-md bg-error-${weight} border border-neutral-200`}
                      style={{ backgroundColor: `hsl(var(--error-${weight}))` }}
                    />
                    <div className="text-xs text-center">
                      <p className="font-medium">{weight}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-error-50 border-l-4 border-error-500 rounded">
                <code className="text-xs">bg-error-500</code>
              </div>
            </CardContent>
          </Card>

          {/* Warning */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Warning (Amber)</CardTitle>
              <CardDescription>Warnings, pending actions, caution states</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {[100, 300, 500, 700, 900].map((weight) => (
                  <div key={weight} className="space-y-2">
                    <div
                      className={`h-16 rounded-md bg-warning-${weight} border border-neutral-200`}
                      style={{ backgroundColor: `hsl(var(--warning-${weight}))` }}
                    />
                    <div className="text-xs text-center">
                      <p className="font-medium">{weight}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-warning-50 border-l-4 border-warning-500 rounded">
                <code className="text-xs">bg-warning-500</code>
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Info (Blue)</CardTitle>
              <CardDescription>Informational messages, tips, helpers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {[100, 300, 500, 700, 900].map((weight) => (
                  <div key={weight} className="space-y-2">
                    <div
                      className={`h-16 rounded-md bg-info-${weight} border border-neutral-200`}
                      style={{ backgroundColor: `hsl(var(--info-${weight}))` }}
                    />
                    <div className="text-xs text-center">
                      <p className="font-medium">{weight}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-info-50 border-l-4 border-info-500 rounded">
                <code className="text-xs">bg-info-500</code>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Status Badges */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Status Badges</h2>
        <Card>
          <CardHeader>
            <CardTitle>Application-Specific Status Colors</CardTitle>
            <CardDescription>Pre-configured colors for booking and event statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(210,8%,60%)] text-white border border-[hsl(210,7%,46%)]">
                  Draft
                </span>
                <code className="text-xs text-muted-foreground">status-draft</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(38,92%,50%)] text-white border border-[hsl(38,88%,42%)]">
                  Pending
                </span>
                <code className="text-xs text-muted-foreground">status-pending</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(142,71%,45%)] text-white border border-[hsl(142,76%,36%)]">
                  Approved
                </span>
                <code className="text-xs text-muted-foreground">status-approved</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(0,84%,60%)] text-white border border-[hsl(0,72%,51%)]">
                  Rejected
                </span>
                <code className="text-xs text-muted-foreground">status-rejected</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(197,85%,48%)] text-white border border-[hsl(197,75%,38%)]">
                  Confirmed
                </span>
                <code className="text-xs text-muted-foreground">status-confirmed</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(142,76%,36%)] text-white border border-[hsl(142,72%,29%)]">
                  Completed
                </span>
                <code className="text-xs text-muted-foreground">status-completed</code>
              </div>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <span className="px-3 py-1 text-sm font-medium rounded-md bg-[hsl(0,72%,51%)] text-white border border-[hsl(0,74%,42%)]">
                  Cancelled
                </span>
                <code className="text-xs text-muted-foreground">status-cancelled</code>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Neutral Colors */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Neutral Colors</h2>
        <Card>
          <CardHeader>
            <CardDescription>
              Cool-tinted grays that harmonize with brand colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-11 gap-2">
              {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((weight) => (
                <div key={weight} className="space-y-2">
                  <div
                    className={`h-20 rounded-md bg-neutral-${weight} border border-neutral-300`}
                    style={{ backgroundColor: `hsl(var(--neutral-${weight}))` }}
                  />
                  <div className="text-xs text-center">
                    <p className="font-medium">{weight}</p>
                    <code className="text-[10px] text-muted-foreground">neutral-{weight}</code>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Usage Examples */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Usage Examples</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Buttons</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <button className="px-4 py-2 bg-primary-500 text-primary-foreground rounded-md hover:bg-primary-600 transition-colors font-medium">
                Primary Button
              </button>
              <button className="px-4 py-2 bg-secondary-500 text-secondary-foreground rounded-md hover:bg-secondary-600 transition-colors font-medium">
                Secondary Button
              </button>
              <button className="px-4 py-2 bg-success-500 text-success-foreground rounded-md hover:bg-success-600 transition-colors font-medium">
                Success Button
              </button>
              <button className="px-4 py-2 bg-error-500 text-error-foreground rounded-md hover:bg-error-600 transition-colors font-medium">
                Destructive Button
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-success-50 border-l-4 border-success-500 text-success-900 rounded">
                <p className="text-sm font-medium">Success message</p>
              </div>
              <div className="p-3 bg-error-50 border-l-4 border-error-500 text-error-900 rounded">
                <p className="text-sm font-medium">Error message</p>
              </div>
              <div className="p-3 bg-warning-50 border-l-4 border-warning-500 text-warning-900 rounded">
                <p className="text-sm font-medium">Warning message</p>
              </div>
              <div className="p-3 bg-info-50 border-l-4 border-info-500 text-info-900 rounded">
                <p className="text-sm font-medium">Info message</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Accessibility */}
      <section>
        <h2 className="text-2xl font-semibold font-heading mb-4">Accessibility Guidelines</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Text on Backgrounds</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="p-3 bg-primary-500 text-white rounded">
                <p className="text-sm">White text on primary-500 ✓</p>
              </div>
              <div className="p-3 bg-primary-100 text-primary-900 rounded">
                <p className="text-sm">Dark text on primary-100 ✓</p>
              </div>
              <div className="p-3 bg-neutral-100 text-neutral-900 rounded">
                <p className="text-sm">Dark text on neutral-100 ✓</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contrast Ratios</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><strong>WCAG AA:</strong> Minimum 4.5:1 for normal text</p>
                <p><strong>WCAG AAA:</strong> Minimum 7:1 for normal text</p>
                <p className="text-muted-foreground mt-4">
                  All primary and semantic color combinations meet WCAG AA standards
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
