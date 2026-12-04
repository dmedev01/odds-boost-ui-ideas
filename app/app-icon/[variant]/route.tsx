import { ImageResponse } from 'next/og'

const BRAND_ORANGE = '#ff7a29'

// Maskable icons are cropped to a circle or squircle, so the mark sits inside the central 80% safe zone.
const VARIANTS: Record<string, { size: number; mark: number }> = {
  apple: { size: 180, mark: 0.62 },
  '192': { size: 192, mark: 0.62 },
  '512': { size: 512, mark: 0.62 },
  maskable: { size: 512, mark: 0.46 },
}

export const dynamic = 'force-static'

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params
  const config = VARIANTS[variant]
  if (!config) return new Response('Not found', { status: 404 })

  const { size, mark } = config
  const markSize = Math.round(size * mark)

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND_ORANGE }}>
        <svg width={markSize} height={markSize} viewBox="0 0 100 100">
          <path
            d="M10 18 L30 84 L50 40 L70 84 L90 18"
            fill="none"
            stroke="#ffffff"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { width: size, height: size },
  )
}
