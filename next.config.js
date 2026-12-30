/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        // o nome de cada miniatura é o hash do conteúdo, então pode ficar em cache para sempre
        source: '/thumbs/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}
module.exports = nextConfig
