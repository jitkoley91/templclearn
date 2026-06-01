/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three must be transpiled so webpack can tree-shake it properly
  transpilePackages: ['three'],
}

module.exports = nextConfig


