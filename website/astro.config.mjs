import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  integrations: [
    starlight({
      title: 'Codexveer Engineering',
      description: 'Explore the engineering approach, learn the craft, implement approved standards, and find professional references.',
      customCss: ['./src/styles/custom.css'],
      components: { Footer: './src/components/Footer.astro' },
      social: [{
        icon: 'github',
        label: 'GitHub',
        href: 'https://github.com/codexveer-tech/codexveer-engineering-standard',
      }],
      sidebar: [
        { label: 'Explore', items: [
          { label: 'Overview', link: '/explore/' },
          { label: 'What we build', link: '/explore/what-we-build/' },
          { label: 'Product capabilities', link: '/explore/product-capabilities/' },
          { label: 'System overviews', link: '/explore/system-overviews/' },
          { label: 'Workflows and diagrams', link: '/explore/workflows/' },
        ]},
        { label: 'Learn', items: [
          { label: 'Overview', link: '/learn/' },
          { label: 'Learning paths', link: '/learn/learning-paths/' },
          { label: 'Concepts', link: '/learn/concepts/' },
          { label: 'Examples', link: '/learn/examples/' },
          { label: 'Tutorials and exercises', link: '/learn/tutorials-exercises/' },
        ]},
        { label: 'Engineering', items: [
          { label: 'Overview', link: '/engineering/' },
          { label: 'Approved standards', link: '/engineering/approved-standards/' },
          { label: 'Architecture', link: '/engineering/architecture/' },
          { label: 'Implementation', link: '/engineering/implementation/' },
          { label: 'Trade-offs and decisions', link: '/engineering/trade-offs/' },
          { label: 'Backend Engineering', link: '/engineering/backend/' },
          { label: 'Database Engineering', link: '/engineering/database/' },
          { label: 'API Architecture', link: '/engineering/api/' },
          { label: 'DevOps and Cloud', link: '/engineering/devops/' },
          { label: 'Security', link: '/source/01-cookbooks/security/' },
          { label: 'React + Vite Masterbook', link: '/engineering/react-vite/' },
          { label: 'Canonical React + Vite starter', link: '/engineering/react-vite-starter/' },
        ]},
        { label: 'Reference', items: [
          { label: 'Overview', link: '/reference/' },
          { label: 'API references', link: '/reference/api/' },
          { label: 'Checklists', link: '/reference/checklists/' },
          { label: 'Troubleshooting', link: '/reference/troubleshooting/' },
          { label: 'Migration guides', link: '/reference/migrations/' },
        ]},
        { label: 'Source library', collapsed: true, items: [
          { label: 'Approved standards', link: '/source/00-approved-standards/' },
          { label: 'React + Vite cookbook', link: '/source/01-cookbooks/frontend/react-vite/' },
          { label: 'Backend cookbook', link: '/source/01-cookbooks/backend/node-fastify/' },
          { label: 'API cookbook', link: '/source/01-cookbooks/api/' },
          { label: 'Database cookbook', link: '/source/01-cookbooks/database/' },
          { label: 'DevOps cookbook', link: '/source/01-cookbooks/devops/' },
          { label: 'Security cookbook', link: '/source/01-cookbooks/security/' },
          { label: 'Project blueprints', link: '/source/02-project-blueprints/' },
          { label: 'Architecture decisions', link: '/source/03-architecture-decisions/' },
          { label: 'Learning resources', link: '/source/04-learning-resources/' },
          { label: 'Templates', link: '/source/05-templates/' },
          { label: 'Reference library', link: '/source/07-reference/' },
          { label: 'Future domains', link: '/source/08-future-domains/' },
        ]},
      ],
    }),
  ],
});
