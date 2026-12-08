// The site is exported as plain static files, so it can sit on any host.
// NEXT_PUBLIC_BASE_PATH is the folder it is served from: empty on its own domain, "/tidewell-coffee" on GitHub Pages.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};
