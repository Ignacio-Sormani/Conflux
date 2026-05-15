import { Logo } from "@/components/logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LogosPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Logo Variants</h1>
        <p className="text-muted-foreground mt-2">
          All available Conflux logo variants and usage examples
        </p>
      </div>

      {/* Props Reference */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Props Reference</h2>
        <Card>
          <CardHeader>
            <CardTitle>Logo Component Props</CardTitle>
            <CardDescription>Available props for the Logo component</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-semibold">Prop</th>
                    <th className="text-left p-2 font-semibold">Type</th>
                    <th className="text-left p-2 font-semibold">Default</th>
                    <th className="text-left p-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2 font-mono text-xs">variant</td>
                    <td className="p-2 font-mono text-xs">"primary" | "secondary"</td>
                    <td className="p-2 font-mono text-xs">"primary"</td>
                    <td className="p-2">The logo variant to display</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2 font-mono text-xs">size</td>
                    <td className="p-2 font-mono text-xs">number</td>
                    <td className="p-2 font-mono text-xs">-</td>
                    <td className="p-2">Size in pixels (maintains aspect ratio automatically)</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-2 font-mono text-xs">className</td>
                    <td className="p-2 font-mono text-xs">string</td>
                    <td className="p-2 font-mono text-xs">-</td>
                    <td className="p-2">Additional CSS classes</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-mono text-xs">priority</td>
                    <td className="p-2 font-mono text-xs">boolean</td>
                    <td className="p-2 font-mono text-xs">false</td>
                    <td className="p-2">Next.js Image priority loading</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Main Variants */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Variants</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Primary Logo */}
          <Card>
            <CardHeader>
              <CardTitle>Primary (Default)</CardTitle>
              <CardDescription>
                Main logo for general use across the app
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center min-h-[200px] bg-gray-50 rounded-lg">
                <Logo variant="primary" size={200} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {`<Logo variant="primary" />`}
                  </code>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Secondary Logo */}
          <Card>
            <CardHeader>
              <CardTitle>Secondary</CardTitle>
              <CardDescription>Alternative logo variant for specific contexts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center min-h-[200px] bg-gray-50 rounded-lg">
                <Logo variant="secondary" size={200} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {`<Logo variant="secondary" />`}
                  </code>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Size Variations */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Size Variations</h2>
        <Card>
          <CardHeader>
            <CardTitle>Primary Logo Sizes</CardTitle>
            <CardDescription>
              Primary logo in different sizes (50px, 100px, 150px, 200px, 250px)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-8 min-h-[200px] bg-gray-50 rounded-lg p-8">
              <div className="text-center">
                <Logo variant="primary" size={50} />
                <p className="text-xs text-muted-foreground mt-2">50px</p>
              </div>
              <div className="text-center">
                <Logo variant="primary" size={100} />
                <p className="text-xs text-muted-foreground mt-2">100px</p>
              </div>
              <div className="text-center">
                <Logo variant="primary" size={150} />
                <p className="text-xs text-muted-foreground mt-2">150px</p>
              </div>
              <div className="text-center">
                <Logo variant="primary" size={200} />
                <p className="text-xs text-muted-foreground mt-2">200px</p>
              </div>
              <div className="text-center">
                <Logo variant="primary" size={250} />
                <p className="text-xs text-muted-foreground mt-2">250px</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Usage Examples */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Usage Examples</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Header/Navigation</CardTitle>
              <CardDescription>Primary logo in a typical header</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 p-4 bg-white border rounded-lg">
                <Logo variant="primary" size={120} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loading State</CardTitle>
              <CardDescription>Primary logo with pulse animation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center min-h-[120px] bg-gray-50 rounded-lg">
                <Logo variant="primary" size={100} className="animate-pulse" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dark Background</CardTitle>
              <CardDescription>Secondary logo on dark background</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 p-6 rounded-lg flex items-center justify-center">
                <Logo variant="secondary" size={150} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Footer</CardTitle>
              <CardDescription>Primary logo for footer sections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-t pt-4 space-y-2">
                <Logo variant="primary" size={120} />
                <p className="text-sm text-muted-foreground">
                  Conflux - Plataforma de Reserva de Espacios
                </p>
                <p className="text-xs text-muted-foreground">
                  contacto@conflux.com
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
