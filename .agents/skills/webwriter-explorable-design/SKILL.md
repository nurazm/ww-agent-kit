---
name: webwriter-explorable-design
description: "Design what a WebWriter widget lets learners and authors do, so it is truly interactive and fits an explorable. Read before proposing a widget idea, planning a new widget or new features, and whenever an idea is mostly an animation, a slideshow or a display."
---

# Designing an interactive widget

WebWriter documents are explorables: digital worksheets where learners interact with the content instead of only reading. A widget is the interactive part of such a document. This skill is about what the widget lets people do, not about code.

Before proposing an idea, read `webwriter-existing-widgets`: maybe a published widget already does it.

## Interactive means: learners change something and see what follows

In explorable explanations, learners change something (a value, an order, an assumption) and see the consequence at once. They explore instead of watching. So a good widget idea answers three questions:

1. **What can learners change?** Drag, sort, assign, estimate, set a value, draw, choose, type an answer.
2. **What do they observe as a result?** Immediate feedback in the widget: a changed result, a comparison, a check of their answer.
3. **What should they understand from it?** The learning goal the widget serves.

Patterns that work for many topics:

- **Predict, then check:** learners commit to an answer or estimate first, then the widget reveals and explains.
- **Change a parameter, compare:** a control changes one value; the result updates at once; learners can compare several settings.
- **Build or arrange:** learners put parts together, order steps or assign items; the widget checks or shows the effect.
- **Respond to a task:** the widget type fits the kind of answer (choose, order, write, calculate, draw), with hints and feedback.

An animation that learners only start and watch is a video, not an explorable. Use animation only when the topic itself is a process over time, and then:

Signs that an idea is not interactive enough: the widget only shows something; the only control is "Start" or "Next"; learners cannot do anything wrong or different; it would work as well as an image or a video.

## What you see is what you get (WYSIWYG)

WebWriter is a WYSIWYG editor: authors build the document as learners will see it. A widget should follow this:

- Authors enter content directly in the widget (type texts, place or drag items, set the start state by using the widget), and see it as learners will.
- `part="options"` holds only settings that cannot be made in the widget itself (e.g. which controls learners may use, scoring, difficulty). See `webwriter-preview-mode` and `webwriter-widget-state` - set up in the widget by the author.
- What the author sets up is the learner's start state.

## Learning material rules

Follow these rules for learning material (`@webwriter/guidance`, `ai-guidance.json`). Apply it to widget ideas and snippets:

- Wherever learners are asked to respond, use a working widget, not blank lines or empty cells.
- Match the widget to the kind of response, and progress from recall to application, with hints and feedback.
- Check from the learner's view that every action can be completed, that answers are correct, and that no hint gives the answer away.

## Proposing an idea

Present each idea briefly with: what learners change, what they observe, the learning goal, what authors set up in the widget, and which existing widgets were checked. Then let the developer choose before planning code (see "Before you change code" in `AGENTS.md`).

## Sources

Checked on 2026-12-20:

- https://webwriter.app/docs/ ("WebWriter is a system for creating explorables, the next generation of digital worksheets") and https://webwriter.app/docs/designing/designing 
- Explorable explanations: Bret Victor, "Explorable Explanations" (2011), https://worrydream.com/ExplorableExplanations/;
- `@webwriter/guidance` 1.4.0, `ai-guidance.json` (MIT): rules for learning material

If something is not covered here, say so and point to https://webwriter.app/docs/.
