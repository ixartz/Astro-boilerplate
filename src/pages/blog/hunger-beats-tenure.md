---
layout: '@/templates/BasePost.astro'
title: Hunger Beats Tenure. Tenure Still Has a Job.
description: Felix Rieseberg wrote the best advice I have read for engineers without status. This is the reply from the other side of the table, for those of us who have been around a while.
pubDate: 2026-12-21T18:00:00.000Z
skill:
  name: audit-your-impossibles
  when: 'I am about to say something cannot be done, is too expensive or was already tried, or I am reviewing a newer teammate''s bold idea or prototype.'
  brief: 'Challenge my assumption before I veto. Ask when I last checked the constraint and whether it is real or folklore, and re-estimate the cost given that agents can now do the building. If the constraint is real, help me rewrite it as a requirement the idea has to meet, not a no. If the idea is good, help me plan how to carry it into the room where it gets approved. Keep the five actions from the post as the checklist.'
---

Felix Rieseberg wrote a post called [Hunger beats tenure: Advice for junior engineers](https://felixrieseberg.com/hunger-beats-tenure-advice-for-junior-engineers/) and I love it completely.

His argument, short version: the coding interview is dead because the model is better at small coding puzzles than we are, and that is good news for anyone without seniority. Fresh eyes were always an advantage. What newcomers lacked was a voice, because building anything was expensive and a company only spends that money on people who have earned it. Then he lands the line the whole post turns on: "Well, good news: Execution isn't expensive anymore."

So pick the thing that matters to the business, pick a bold idea, build it over a weekend, and let the prototype do the arguing for you.

He is right. I would hand this post to any engineer in their first few years.

But I am not in my first few years. I started in QA in 2012. I am the tenure in his title. So I read it twice, once cheering and once asking what it means for me.

## The Story That Stung

The part I keep going back to is not the advice. It is a story Felix tells on himself.

Early at Notion he wanted big TVs with live dashboards in the team areas. He ran into the organization, lost, and let it go. A year later a new hire showed up with the same idea. Felix told him he had already tried. The TVs were on the wall the next day.

One year. That is how long it took a person who was hired for fresh eyes to become the one saying "we tried that."

I have been doing this for fourteen years. I do not want to count how many of those sentences I am carrying around.

## Tenure Fails by Remembering

Here is what I think tenure actually is: a long list of things you know. Some of them are true. Some of them were true once. Some of them were never true, and you picked them up from someone you trusted in your first month.

Felix has an example of this too. In his Notion interview he was asked to design an offline mode, and was told afterward that it was a trick question, because offline was impossible. Two reasons were given. The data model was too complex, and the founder would never go for it. The first reason turned out to be real. The second was folklore. Nobody had asked.

That is the whole problem in one story. From the inside, the real constraint and the folklore feel exactly the same. They are both just things everybody knows.

Now add what changed this year. A lot of what I know is really a memory of what things cost. That migration is a quarter of work. That integration needs its own team. Those were honest numbers when I learned them. Many of them are wrong now, and nothing in my head flagged the change.

## What Tenure Is Still For

I do not think the answer is that experience stopped mattering. Look at the offline example again. One of those two reasons was real. Somebody had to know which one.

I came into this work through the side door. I spent my first five years in QA, which means I learned how software fails before I learned how to build it. Then I spent the last several in healthcare, where the code is rarely the hard part. The hard part is the hospital, the regulation, the person on the other end of the workflow.

None of that shows up in a weekend prototype, and it should not. A prototype is a question. It asks "what if this were possible?" loudly enough that people have to answer. Felix describes two newer engineers at Anthropic building a graphical version of Claude Code in a weekend, and the first public version shipping about eight days later. I do not know who did what in those eight days. I do know that the stretch between "it works on my machine" and "it is in front of customers" is where knowing how things fail earns its keep.

Hunger finds the idea. Tenure knows where it will break. That only works if the person with tenure shows up to help it ship, not to explain why it cannot.

## What to Do If You Are the Old-Timer

Felix gave the newcomers five things to do. Here is my list for the rest of us.

- **Audit your impossibles.** Write down the things you tell people cannot be done. Next to each one, write when you last checked. If the answer is "before agents could write code," check again.
- **Retire "we tried that."** Replace it with "show me." If they are wrong, a prototype will teach them faster than you will. If they are right, you just found out for the price of a weekend that was not even yours.
- **Spend your voice.** Felix says newcomers are all vision and no voice. Tenure is voice. You are in the room where things get approved or blocked. When a prototype is good, your job is to carry it in there.
- **Turn the veto into a spec.** When you do know the real constraint, do not hand it over as a no. Write it down as a requirement the idea has to meet. I have argued before that [the spec is the job now](/blog/spec-driven-agentic-development). This is the same thing. "It has to survive an audit" is far more useful than "legal will never allow it."
- **Build your own weekend.** Execution got cheap for you too. You have a decade of ideas you shelved because the cost was too high. The cost changed. Go pull one off the shelf.

## Hunger Is Not an Age

The title says hunger beats tenure, and in a straight fight it does. But the engineer in Felix's story did not lose because of his years. He lost because he had stopped asking, and it only took him one.

That means it is not really about junior and senior. It is a habit, and you can lose it at twenty-five or keep it at fifty.

Hunger beats tenure. Nothing says you cannot have both.
