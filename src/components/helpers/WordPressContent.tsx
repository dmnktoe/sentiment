import { isTag } from 'domhandler';
import parse, {
  type DOMNode,
  domToReact,
  type HTMLReactParserOptions,
} from 'html-react-parser';
import Image from 'next/image';

import { Link } from '@/components/ui/Link';
import { List, ListItem } from '@/components/ui/List';
import { Paragraph, Title } from '@/components/ui/typography';

import { cmsApiUrl, siteUrl } from '@/constant/env';

const UNDERLINE_LINK =
  'text-text underline underline-offset-4 transition-colors duration-200 hover:text-secondary';

const HEADINGS = {
  h1: { renderAs: 'h2', size: 'three' },
  h2: { renderAs: 'h2', size: 'three' },
  h3: { renderAs: 'h3', size: 'four' },
  h4: { renderAs: 'h4', size: 'five' },
  h5: { renderAs: 'h5', size: 'five' },
  h6: { renderAs: 'h6', size: 'five' },
} as const;

function isHeading(name: string): name is keyof typeof HEADINGS {
  return name in HEADINGS;
}

const siteOrigin = siteUrl ? new URL(siteUrl).origin : null;
const uploadsUrl = cmsApiUrl
  ? `${cmsApiUrl.replace(/\/+$/, '')}/wp-content/uploads/`
  : null;

function localHref(href: string): string | null {
  if (href.startsWith('#')) return href;
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (!siteOrigin || !URL.canParse(href)) return null;

  const url = new URL(href);
  return url.origin === siteOrigin
    ? `${url.pathname}${url.search}${url.hash}`
    : null;
}

function isUpload(src: string): boolean {
  return uploadsUrl !== null && src.startsWith(uploadsUrl);
}

function dimension(value: string | undefined): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!isTag(node)) return;

    const children = () => domToReact(node.children as DOMNode[], options);

    if (isHeading(node.name)) {
      const { renderAs, size } = HEADINGS[node.name];
      return (
        <Title renderAs={renderAs} size={size}>
          {children()}
        </Title>
      );
    }

    switch (node.name) {
      case 'p':
        return <Paragraph className='font-primary'>{children()}</Paragraph>;
      case 'ul':
        return <List>{children()}</List>;
      case 'ol':
        return <List ordered>{children()}</List>;
      case 'li':
        return <ListItem>{children()}</ListItem>;
      case 'figcaption':
        return (
          <figcaption className='mt-2 text-sm text-tertiary'>
            {children()}
          </figcaption>
        );
      case 'a': {
        const { href } = node.attribs;
        if (!href) return;
        const local = localHref(href);
        if (local) {
          return (
            <Link href={local} variant='underline'>
              {children()}
            </Link>
          );
        }
        if (/^(mailto|tel):/i.test(href)) {
          return (
            <a href={href} className={UNDERLINE_LINK}>
              {children()}
            </a>
          );
        }
        return (
          <Link href={href} external variant='underline'>
            {children()}
            <span className='sr-only'> (opens in a new tab)</span>
          </Link>
        );
      }
      case 'img': {
        const { src, alt = '' } = node.attribs;
        const width = dimension(node.attribs.width);
        const height = dimension(node.attribs.height);
        if (!src || !isUpload(src) || !width || !height) return;
        return (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes='(min-width: 640px) 75vw, 100vw'
            className='h-auto w-full'
          />
        );
      }
    }
  },
};

export default function WordPressContent({ html }: { html: string }) {
  return <>{parse(html, options)}</>;
}
