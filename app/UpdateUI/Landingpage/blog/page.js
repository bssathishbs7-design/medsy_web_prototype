import LandingFrame from '../LandingFrame';
import { BLOG_SUBSCRIBE_URL } from '../../../helper/apiurls/apiurls';
import { createPageMetadata, landingPageSeo } from '../../../seoMetadata';

export const metadata = createPageMetadata(landingPageSeo.blog);

function createBlogSrc(params) {
  const search = new URLSearchParams({
    subscribeEndpoint: BLOG_SUBSCRIBE_URL,
  });
  if (params?.audience === "student") search.set("audience", "student");
  return `/UpdateUI/Landingpage/render/Blog.dc.html?${search.toString()}`;
}

export default async function BlogLandingPage({ searchParams }) {
  const params = await searchParams;

  return (
    <LandingFrame
      title="Medsy blog"
      src={createBlogSrc(params)}
    />
  );
}
