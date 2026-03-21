import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    keywords?: string;
    name?: string;
    type?: string;
}

export default function SEO({
    title,
    description,
    keywords,
    name = 'InvestmentGurus',
    type = 'website'
}: SEOProps) {
    const defaultTitle = 'InvestmentGurus | Institutional Risk Intelligence';
    const defaultDescription = 'Generate professional institutional investment writeups in seconds with AI. The fastest way to analyze stocks, valuation, and risks.';
    const defaultKeywords = 'investment writeup, stock analysis, equity research, ai investment report, automated financial analysis';

    const metaTitle = title ? `${title} | ${name}` : defaultTitle;
    const metaDescription = description || defaultDescription;
    const metaKeywords = keywords || defaultKeywords;

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{metaTitle}</title>
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:title" content={metaTitle} />
            <meta property="og:description" content={metaDescription} />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:creator" content="@InvestmentGurus" />
            <meta name="twitter:title" content={metaTitle} />
            <meta name="twitter:description" content={metaDescription} />
            
        </Helmet>
    );
}

