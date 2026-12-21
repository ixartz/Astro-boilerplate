import type { IFrontmatter } from 'astro-boilerplate-components';

/**
 * What a post says about the skill a reader's agent can build from it.
 * Lives in the post's frontmatter under `skill`.
 */
export type ISkill = {
  /** Suggested skill name, in kebab-case. */
  name: string;
  /** When the agent should reach for the skill. */
  when: string;
  /** What the skill has the agent do. */
  brief: string;
};

export type IPostFrontmatter = IFrontmatter & {
  skill?: ISkill;
};

type ISkillPromptInput = {
  title: string;
  url: string;
  author: string;
  skill: ISkill;
  /** The post's markdown source, so the prompt works without web access. */
  body: string;
};

/**
 * Builds the prompt a reader pastes into their own agent. Everything specific
 * to a post comes from its frontmatter; the wrapper is the same for all posts.
 */
export const buildSkillPrompt = (input: ISkillPromptInput) =>
  `Turn the blog post below into a reusable skill for yourself.

Skill name: ${input.skill.name}
Use it when: ${input.skill.when.trim()}
What it should do: ${input.skill.brief.trim()}

How to build it:
- Save it in whatever form you use for reusable instructions. In Claude Code that is a SKILL.md file with \`name\` and \`description\` frontmatter in a skills folder. Elsewhere it may be a rule, a custom instruction or a saved prompt.
- Write the description so you can tell when the skill applies.
- Write the body as steps to follow, not a summary of the post. Keep the post's checklists, commands and code. Leave out the story.
- Adapt it to my project and tools where the post is generic, and ask me anything you need to know first.
- Show me the skill before you save it.

Source: "${input.title}" by ${input.author}
${input.url}

<post>
${input.body.trim()}
</post>
`;
