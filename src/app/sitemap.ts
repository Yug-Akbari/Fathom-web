import { MetadataRoute } from 'next'
import { db } from '@/lib/firebase'
import { collection, getDocs } from 'firebase/firestore'

// Force dynamic generation so new products added in the database appear immediately in sitemap.xml
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.fathomstore.in'
  const today = new Date()

  // ─── Static Pages ───────────────────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: today,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: today,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/cart`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/shipping-policy`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/return-repair-replacement-policy`,
      lastModified: today,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ]

  // ─── Dynamic Product Pages ───────────────────────────────────
  let productPages: MetadataRoute.Sitemap = []

  try {
    const productsSnapshot = await getDocs(collection(db, 'products'))
    productPages = productsSnapshot.docs
      .filter((doc) => {
        const data = doc.data()
        return data.isActive !== false
      })
      .map((doc) => {
        const data = doc.data()
        let lastMod = today
        if (data.updatedAt) {
          const parsed = new Date(data.updatedAt)
          if (!isNaN(parsed.getTime())) lastMod = parsed
        } else if (data.createdAt) {
          const parsed = new Date(data.createdAt)
          if (!isNaN(parsed.getTime())) lastMod = parsed
        }

        return {
          url: `${baseUrl}/product/${doc.id}`,
          lastModified: lastMod,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }
      })
  } catch (error) {
    console.error('Sitemap: Failed to fetch products from Firebase', error)
  }

  return [...staticPages, ...productPages]
}
