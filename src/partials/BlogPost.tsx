import { format } from 'date-fns';
import type { ReactNode } from 'react';

import { CopyButton } from '@/partials/CopyButton';
import { AppConfig } from '@/utils/AppConfig';
import type { IPostFrontmatter } from '@/utils/Skill';

type IBlogPostProps = {
  frontmatter: IPostFrontmatter;
  /** The prompt copied by the "Make It A Skill" button, if the post has one. */
  skillPrompt?: string;
  children: ReactNode;
};

const BlogPost = (props: IBlogPostProps) => (
  <article className="mx-auto max-w-prose px-4 pt-12 sm:px-6 sm:pt-16">
    <header>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-sm text-mist">
          <time dateTime={new Date(props.frontmatter.pubDate).toISOString()}>
            {format(new Date(props.frontmatter.pubDate), 'LLL d, yyyy')}
          </time>{' '}
          · {AppConfig.author}
        </p>
        {props.skillPrompt && (
          <CopyButton
            text={props.skillPrompt}
            label="Make It A Skill"
            copiedLabel="Copied. Paste it into your agent."
            hint="Copy a prompt that has your AI agent turn this post into a skill"
          />
        )}
      </div>
      <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
        {props.frontmatter.title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-mist">
        {props.frontmatter.description}
      </p>
    </header>

    {props.frontmatter.imgSrc && (
      <img
        className="mt-8 aspect-[3/2] w-full rounded-lg border border-storm-800 object-cover"
        src={props.frontmatter.imgSrc}
        alt={props.frontmatter.imgAlt}
      />
    )}

    <div className="prose prose-invert mt-10 prose-headings:tracking-tight prose-a:text-bolt prose-a:underline-offset-4 prose-code:text-ink prose-pre:border prose-pre:border-storm-800 prose-img:rounded-lg">
      {props.children}
    </div>
  </article>
);

export { BlogPost };
