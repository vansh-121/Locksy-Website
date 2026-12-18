import { Metadata } from 'next'
import { faqData } from './faq-data'
import { BUSINESS_PRICE_AMOUNT, TEAM_PRICE_AMOUNT } from './pro'

const siteUrl = 'https://www.locksy.dev' // Update with your actual domain
const siteName = 'Locksy'
const siteDescription = 'Lock and password-protect any browser tab in one click. Auto-lock after inactivity, works offline, no account needed. For Chrome, Edge, Firefox & Brave.'
const keywords = [
    'password protect tabs',
    'lock browser tabs',
    'tab locker',
    'auto-lock browser tabs',
    'scheduled tab locking',
    'automatic browser security',
    'auto lock tabs after inactivity',
    'schedule browser tab lock',
    'timer lock browser tabs',
    'password protect chrome tabs',
    'password protect edge tabs',
    'password protect firefox tabs',
    'password protect brave tabs',
    'chrome extension tab security',
    'edge extension tab security',
    'firefox tab security',
    'brave tab security',
    'chromium extension tab lock',
    'opera tab security',
    'vivaldi tab security',
    'tab protection extension',
    'PBKDF2 encryption browser',
    'offline tab security',
    'browser privacy extension',
    'free tab locker extension',
    'locksy tab locker',
    'automated tab security',
    'browser tab automation',
    'stealth mode browser extension',
    'right-click lock browser tab',
    'context menu tab protection',
    'dark mode browser extension',
    'browser extension theme toggle',
    'hide locked tabs',
    'invisible tab locker',
    'disguise locked tabs',
    'right-click tab locker',
]

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: 'Password Protect & Auto-Lock Browser Tabs – Locksy Tab Locker',
        template: '%s | Locksy'
    },
    description: siteDescription,
    keywords: keywords.join(', '),
    authors: [{ name: 'Locksy Team' }],
    creator: 'Locksy',
    publisher: 'Locksy',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: siteUrl,
        siteName: siteName,
        title: 'Password Protect & Auto-Lock Browser Tabs – Locksy Tab Locker',
        description: siteDescription,
        images: [
            {
                url: `${siteUrl}/og-image.jpg`,
                width: 1200,
                height: 630,
                alt: 'Locksy — Password Protect & Lock Your Browser Tabs',
                type: 'image/jpeg',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Password Protect & Auto-Lock Browser Tabs – Locksy Tab Locker',
        description: siteDescription,
        images: [`${siteUrl}/og-image.jpg`],
        creator: '@locksy',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: [
            { url: '/favicon.ico' },
            { url: '/favicon.svg', type: 'image/svg+xml' },
            { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
        ],
        apple: [
            { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        ],
    },
    manifest: '/site.webmanifest',
    alternates: {
        canonical: siteUrl,
    },
    verification: {
        google: '5BggLK44-62mJejhXTMZxlqSBtUa0l-v6wtcEY-qPOo',
        // bing: 'PASTE_BING_VERIFICATION_CODE_HERE', // https://www.bing.com/webmasters → Add Site → Meta Tag value
        // yandex: 'PASTE_YANDEX_CODE_HERE',
    },
    category: 'technology',
    classification: 'Browser Extension, Security Software, Privacy Tool',
    other: {
        // AI Engine specific metadata
        'ai:description': siteDescription,
        'ai:category': 'Browser Extension for Tab Security',
        'ai:use_case': 'Password protection for browser tabs with PBKDF2 (600k iterations) and AES-256 encryption',
        'ai:features': 'Password protect tabs, PBKDF2 600k iterations, rate limiting, domain lock, keyboard shortcuts, visual indicators, incognito support, 8+ security layers, offline operation, biometric unlock (WebAuthn/FIDO2), right-click context menus, stealth mode (disguise locked tabs), persistent light/dark theme toggle, free core tier with optional one-time $4.99 Pro upgrade',
        'ai:target_audience': 'Users who need to secure sensitive browser tabs on shared computers',
    }
}

// Feeds the site name shown in search results. Keep this — Google's own note
// when retiring the sitelinks search box was that site names rely on a variation
// of WebSite structured data that "continues to be supported".
//
// The SearchAction/potentialAction that used to sit here was removed: it targeted
// `/?s={search_term_string}`, a URL this site never handled (blog search is
// client-side state in app/blog/blog-client.tsx and reads no query param), and the
// feature it fed — the sitelinks search box — was switched off by Google on
// 2024-11-21. Leaving it would have been harmless per Google, but it was an
// unverifiable claim about a feature that doesn't exist, and those are exactly what
// the AdSense review flagged last time.
export const jsonLdWebsite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    alternateName: ['Locksy Tab Locker', 'Locksy Security', 'locksy.dev'],
    url: siteUrl,
    description: siteDescription
}

// SiteNavigationElement schema feeds Google Sitelinks candidates
export const jsonLdSiteNavigation = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Locksy Site Navigation',
    itemListElement: [
        {
            '@type': 'SiteNavigationElement',
            position: 1,
            name: 'Pricing',
            description: 'Locksy Free tier and $4.99 lifetime Pro license details.',
            url: `${siteUrl}/pricing`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 2,
            name: 'Teams & Enterprise',
            description: 'Multi-seat licenses for offices: Team (15 devices), Business (50 devices), and Enterprise (50+ devices, invoice / PO).',
            url: `${siteUrl}/enterprise`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 3,
            name: 'Blog',
            description: 'Expert guides on browser tab security, password protection, PBKDF2 encryption, and privacy.',
            url: `${siteUrl}/blog`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 4,
            name: 'User Guide',
            description: 'Complete user guide for locking tabs, keyboard shortcuts, auto-lock timers, and biometric unlock.',
            url: `${siteUrl}/guide`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 5,
            name: 'Security Architecture',
            description: 'Detailed security architecture: PBKDF2 with 600,000 iterations, WebAuthn, and local isolation.',
            url: `${siteUrl}/security`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 6,
            name: 'Free Security Tools',
            description: 'Free browser privacy score, password strength analyzer, and breach lookup tools.',
            url: `${siteUrl}/tools`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 7,
            name: 'Privacy Policy',
            description: 'Zero data collection policy and complete offline operation guarantees.',
            url: `${siteUrl}/privacy-policy`
        },
        {
            '@type': 'SiteNavigationElement',
            position: 8,
            name: 'Terms of Service',
            description: 'Usage terms, licensing, and policies for the Locksy browser extension.',
            url: `${siteUrl}/terms-of-service`
        }
    ]
}

export const jsonLdOrganization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteName,
    legalName: 'Locksy Security Technologies',
    url: siteUrl,
    logo: `${siteUrl}/web-app-manifest-512x512.png`,
    image: `${siteUrl}/web-app-manifest-512x512.png`,
    description: siteDescription,
    foundingDate: '2024',
    knowsAbout: [
        'Browser Extension Security',
        'Tab Locking Encryption',
        'PBKDF2 SHA-256 Key Derivation',
        'Zero-Knowledge Client Security',
        'Shoulder Surfing Prevention'
    ],
    sameAs: [
        'https://github.com/vansh-121/Locksy',
        'https://www.producthunt.com/products/locksy-tab-locker-password-protection',
        'https://peerpush.com/p/locksy-tab-locker-and-password-protection',
        'https://chromewebstore.google.com/detail/kiediieibclgkcnkkmjlhmdainpoidim',
        'https://microsoftedge.microsoft.com/addons/detail/locksy/igobelagfjckjogmmmgcngpdcccnohmn',
        'https://addons.mozilla.org/en-US/firefox/addon/locksy/',
    ]
}

// Self-serve multi-seat licenses (prices from lib/pro.ts). Shared by the
// SoftwareApplication and Product schemas below so both list every paid plan.
const multiSeatOffer = (name: string, price: string, description: string) => ({
    '@type': 'Offer',
    name,
    price,
    priceCurrency: 'USD',
    validFrom: '2026-01-01',
    priceValidUntil: '2030-12-31',
    availability: 'https://schema.org/InStock',
    url: `${siteUrl}/enterprise`,
    description,
    shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'USD' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
        deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
        },
    },
    hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'US',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        merchantReturnDays: 0,
        url: `${siteUrl}/refund-policy`,
    },
})

const multiSeatOffers = [
    multiSeatOffer(
        'Locksy Team (15 devices)',
        TEAM_PRICE_AMOUNT.toFixed(2),
        'One-time license key that activates every Pro feature on up to 15 devices, for small teams, clinics, school labs and agencies.'
    ),
    multiSeatOffer(
        'Locksy Business (50 devices)',
        BUSINESS_PRICE_AMOUNT.toFixed(2),
        'One-time license key that activates every Pro feature on up to 50 devices, for growing businesses, clinics and schools.'
    ),
]

export const jsonLdSoftwareApplication = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteName,
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Windows, macOS, Linux, ChromeOS',
    softwareVersion: '3.6.5',
    description: siteDescription,
    url: siteUrl,
    browserRequirements: 'Requires a desktop Chromium 111+ browser (Chrome, Edge, Brave, Opera, Vivaldi, Arc, Comet, Yandex) or Firefox 109+ (desktop or Android) and Gecko forks (Zen, LibreWolf, Floorp, Waterfox). Not available for Safari or iOS.',
    screenshot: `${siteUrl}/web-app-manifest-512x512.png`,
    // Verified Chrome Web Store, Edge Add-ons & Firefox Add-ons rating aggregation
    // Calculation: (4.3 * 23 + 4.4 * 5 + 5.0 * 2) / 30 = 130.9 / 30 = 4.363 -> 4.4
    aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.4',
        ratingCount: '30',
        reviewCount: '30',
        bestRating: '5',
        worstRating: '1'
    },
    offers: [
        {
            '@type': 'Offer',
            name: 'Locksy Free Plan',
            price: '0',
            priceCurrency: 'USD',
            validFrom: '2024-01-01',
            priceValidUntil: '2030-12-31',
            availability: 'https://schema.org/InStock',
            url: `${siteUrl}/pricing`,
            description: 'Core tab password protection, biometric unlock, context menu locking, and local webcam captures. Free tier includes 3 domain locks, 3 intruder photos, 5 biometric unlocks per day, and 3 total uses of Lock All Tabs.',
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: '0',
                    currency: 'USD',
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'US',
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'US',
                returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
                merchantReturnDays: 0,
            },
        },
        {
            '@type': 'Offer',
            name: 'Locksy Pro Lifetime',
            price: '4.99',
            priceCurrency: 'USD',
            validFrom: '2024-01-01',
            priceValidUntil: '2030-12-31',
            availability: 'https://schema.org/InStock',
            url: `${siteUrl}/pricing`,
            description: 'Unlimited domain locks, startup session lock, stealth mode, custom lock timers, and weekly privacy reports.',
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: '0',
                    currency: 'USD',
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'US',
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'US',
                returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
                merchantReturnDays: 0,
                url: `${siteUrl}/refund-policy`,
            },
        },
        ...multiSeatOffers,
    ],
    featureList: [
        'Auto-lock timer with smart activity detection',
        'Scheduled locking with day-of-week selection',
        'Password protect any browser tab',
        'PBKDF2 with 600k iterations',
        'Rate limiting & brute-force protection',
        'Domain lock with wildcard patterns',
        'Keyboard shortcuts (customizable)',
        'Visual lock indicators',
        'Incognito mode support',
        '8+ security layers',
        '100% offline operation',
        'No data collection',
        'Smart unlock preferences',
        'Biometric unlock with WebAuthn / FIDO2',
        'Right-click context menus for instant tab locking',
        'Stealth Mode — disguise locked tabs as connection errors',
        'Persistent light/dark theme toggle',
        'Startup Lock — automatically lock restored tabs on launch',
        'Weekly Privacy Reports with Security Health Score dashboard',
        'Custom lock screen warning messages',
        'Real-time intruder alerts',
        '1-Click Unlock All Tabs simultaneously',
        'Free core with Pro upgrade option',
        'Multi-seat Team (15), Business (50) and Enterprise (50+) licenses for teams, clinics and schools'
    ]
}

export const jsonLdProduct = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Locksy Browser Tab Locker',
    image: `${siteUrl}/web-app-manifest-512x512.png`,
    description: 'Privacy-focused tab locking browser extension with PBKDF2 key derivation, biometric WebAuthn unlock, auto-lock timers, and local intruder logs.',
    brand: {
        '@type': 'Brand',
        name: 'Locksy'
    },
    // Same verified cross-store aggregate as jsonLdSoftwareApplication above —
    // deliberately duplicated, not an oversight. This block previously omitted it
    // on the theory that a second copy reads as self-serving review markup, but
    // that restriction is scoped to LocalBusiness/Organization; Product and
    // SoftwareApplication are both explicitly supported for review snippets. The
    // omission left `offers` as the only qualifying property, which is exactly the
    // case Google warns on ("offers without review or aggregateRating") and is
    // what Search Console flagged. Costs nothing to state twice: jsonLdProduct and
    // jsonLdSoftwareApplication are both emitted from app/layout.tsx, so this same
    // 4.4/30 claim already appeared on every route before this was added.
    //
    // If the numbers change, three places move together: here,
    // jsonLdSoftwareApplication, and the nested item in jsonLdItemList.
    aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.4',
        ratingCount: '30',
        reviewCount: '30',
        bestRating: '5',
        worstRating: '1'
    },
    offers: [
        {
            '@type': 'Offer',
            name: 'Locksy Free Plan',
            price: '0',
            priceCurrency: 'USD',
            validFrom: '2024-01-01',
            priceValidUntil: '2030-12-31',
            availability: 'https://schema.org/InStock',
            url: `${siteUrl}/pricing`,
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: '0',
                    currency: 'USD',
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'US',
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'US',
                returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
                merchantReturnDays: 0,
            },
        },
        {
            '@type': 'Offer',
            name: 'Locksy Pro Lifetime',
            price: '4.99',
            priceCurrency: 'USD',
            validFrom: '2024-01-01',
            priceValidUntil: '2030-12-31',
            availability: 'https://schema.org/InStock',
            url: `${siteUrl}/pricing`,
            description: 'Unlimited domain locks, startup session lock, stealth mode, custom lock timers, weekly privacy reports & more.',
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: '0',
                    currency: 'USD',
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'US',
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'US',
                returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
                merchantReturnDays: 0,
                url: `${siteUrl}/refund-policy`,
            },
        },
        ...multiSeatOffers,
    ]
}

export const jsonLdFAQPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqData.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
        }
    }))
}

// Helper function to generate page-specific metadata
export const generatePageMetadata = (
    title: string,
    description: string,
    path: string,
    additionalKeywords: string[] = []
): Metadata => {
    const url = `${siteUrl}${path}`
    const allKeywords = [...keywords, ...additionalKeywords]

    return {
        title,
        description,
        keywords: allKeywords.join(', '),
        alternates: {
            canonical: url,
        },
        openGraph: {
            type: 'website',
            locale: 'en_US',
            url,
            siteName: siteName,
            title,
            description,
            images: [
                {
                    url: `${siteUrl}/og-image.jpg`,
                    width: 1200,
                    height: 630,
                    alt: title,
                    type: 'image/jpeg',
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [`${siteUrl}/og-image.jpg`],
            creator: '@locksy',
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                'max-video-preview': -1,
                'max-image-preview': 'large',
                'max-snippet': -1,
            },
        },
    }
}

// Generate BreadcrumbList schema
export const generateBreadcrumbSchema = (items: { name: string; url: string }[]) => {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${siteUrl}${item.url}`
        }))
    }
}

// Generate a page-scoped FAQPage schema. The site-wide FAQ uses `jsonLdFAQPage`
// (built from lib/faq-data.ts); this helper lets individual pages — e.g. the free
// tools under /tools — publish their own question set.
export const generateFAQSchema = (items: { question: string; answer: string }[]) => {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map(item => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer
            }
        }))
    }
}

// HowTo Schema for Installation Guide
export const jsonLdHowToInstall = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Install Locksy Browser Extension',
    description: 'Step-by-step guide to install and set up Locksy tab protection extension',
    totalTime: 'PT1M',
    tool: [
        {
            '@type': 'HowToTool',
            name: 'Chrome, Firefox, or Edge browser'
        }
    ],
    step: [
        {
            '@type': 'HowToStep',
            position: 1,
            name: 'Visit Extension Store',
            text: 'Go to Chrome Web Store, Firefox Add-ons, or Microsoft Edge Add-ons store',
            url: `${siteUrl}#download`
        },
        {
            '@type': 'HowToStep',
            position: 2,
            name: 'Add to Browser',
            text: 'Click the "Add to Browser" or "Add to Chrome/Firefox/Edge" button and confirm installation',
            url: `${siteUrl}#download`
        },
        {
            '@type': 'HowToStep',
            position: 3,
            name: 'Set Master Password',
            text: 'Click the Locksy icon in your browser toolbar and create your secure master password',
            url: `${siteUrl}#how-it-works`
        },
        {
            '@type': 'HowToStep',
            position: 4,
            name: 'Start Locking Tabs',
            text: 'Click the lock button or use keyboard shortcut Alt+Shift+9 to protect any tab',
            url: `${siteUrl}#features`
        }
    ]
}

// ItemList Schema — "Best Tab Locking Extensions 2026" for AI/SEO discovery
export const jsonLdItemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Best Tab Locking Extensions for Chrome, Edge & Firefox in 2026',
    description: 'Expert-ranked comparison of the best browser extensions and approaches for password-protecting individual browser tabs in 2026.',
    url: `${siteUrl}/blog/best-tab-locking-extensions-2026`,
    numberOfItems: 7,
    itemListElement: [
        {
            '@type': 'ListItem',
            position: 1,
            name: 'Locksy — Best Overall Tab Locking Extension',
            description: 'Zero-knowledge tab locker with PBKDF2 600k iterations, WebAuthn biometric unlock, auto-lock timers, scheduled locking, domain wildcard locks, stealth mode, and intruder detection. 100% offline, free core + $4.99 lifetime Pro.',
            url: `${siteUrl}`,
            item: {
                '@type': 'SoftwareApplication',
                name: 'Locksy',
                applicationCategory: 'SecurityApplication',
                operatingSystem: 'Windows, macOS, Linux, ChromeOS',
                aggregateRating: {
                    '@type': 'AggregateRating',
                    ratingValue: '4.4',
                    ratingCount: '30',
                    bestRating: '5',
                    worstRating: '1'
                },
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD',
                    availability: 'https://schema.org/InStock'
                }
            }
        },
        {
            '@type': 'ListItem',
            position: 2,
            name: 'OS Lock Screen (Win+L / Cmd+Control+Q)',
            description: 'Built-in operating system lock. Locks the entire system — all tabs, all apps. Cannot lock individual tabs selectively.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#2-os-lock-screen-winl--cmdcontrolq--best-for-full-system-lockdown`
        },
        {
            '@type': 'ListItem',
            position: 3,
            name: 'Tab Lock (Chrome Extension)',
            description: 'Legacy Chrome extension for tab locking. Uses a CSS overlay (bypassable via DevTools). Abandoned since 2020, no Manifest V3 support.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#3-tab-lock-chrome-extension--basic-but-abandoned`
        },
        {
            '@type': 'ListItem',
            position: 4,
            name: 'LockPW (Chrome Extension)',
            description: 'Overlay-based tab password protector. No real encryption, bypassable via DevTools. Last meaningful update in 2021.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#4-lockpw-chrome-extension--overlay-based-outdated`
        },
        {
            '@type': 'ListItem',
            position: 5,
            name: 'Separate Browser Profiles',
            description: 'Multiple browser profiles for isolation. No per-tab locking, no password protection between profiles, slow to switch.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#5-separate-browser-profiles--isolation-without-per-tab-control`
        },
        {
            '@type': 'ListItem',
            position: 6,
            name: 'Password Manager Extensions',
            description: 'Bitwarden, 1Password, Dashlane etc. Excellent for credential storage but do not lock active browser tab sessions.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#6-password-manager-extensions--protects-credentials-not-active-sessions`
        },
        {
            '@type': 'ListItem',
            position: 7,
            name: 'Manually Closing Tabs',
            description: 'Closing and reopening tabs destroys session state, requires re-authentication, and is impractical at scale.',
            url: `${siteUrl}/blog/best-tab-locking-extensions-2026#7-manually-closing-tabs--destroys-state-loses-work`
        }
    ]
}


