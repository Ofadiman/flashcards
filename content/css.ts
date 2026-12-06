import type { Topic } from "../schemas/topic.schema.ts";

const CSS_TOPIC = {
  slug: "css",
  title: "CSS",
  cards: [
    {
      question:
        "How does the CSS cascade decide which declaration wins when several rules set the same property on an element?",
      answer: `The cascade compares competing declarations by a list of criteria and moves to the next
one only when there is a tie. First come origin and importance: author styles beat the
browser's defaults, and any \`!important\` declaration beats every normal one. Next, a
declaration in the element's \`style\` attribute beats declarations from style sheets.
Then come cascade layers: unlayered styles beat styles inside \`@layer\`, and a later
layer beats an earlier one, with the order reversed for \`!important\` declarations. Then
comes specificity, which counts ID selectors, then classes, attribute selectors, and
pseudo-classes, then type selectors and pseudo-elements, and compares the counts from
left to right, so one ID beats any number of classes; \`:where()\` adds nothing, and
\`:is()\`, \`:not()\`, and \`:has()\` count as their most specific argument. Last comes source
order: the declaration that appears later wins. In the example below the button is blue,
because \`!important\` decides before specificity is compared, even though \`button\` is the
least specific selector. Without \`!important\` it would be green: \`#buy\` has specificity
(1, 0, 0) and beats \`.button.primary\` at (0, 2, 0), even though that rule comes later.

~~~html
<button id="buy" class="button primary">Buy</button>
~~~

~~~css
#buy {
  color: green;
}

.button.primary {
  color: red;
}

button {
  color: blue !important;
}
~~~`,
    },
    {
      question:
        "What is the difference between `display: none`, `visibility: hidden`, and `opacity: 0` in CSS?",
      answer: `All three hide an element, but they differ in layout, interaction, accessibility, and
animation. \`display: none\` removes the element and its descendants from layout, so it
takes no space, cannot be clicked or focused, and screen readers skip it.
\`visibility: hidden\` keeps the element's box in the layout, so its space stays empty,
but the element is not painted, cannot be clicked or focused, and is hidden from screen
readers; unlike with the other two, a descendant can set \`visibility: visible\` and
appear. \`opacity: 0\` only makes the element transparent: it still takes space, still
receives clicks and keyboard focus, and screen readers still read it, which makes it a
trap when used alone. \`opacity\` animates smoothly, and \`visibility\` can take part in a
transition, switching to \`hidden\` only at the end, so combining the two, as in the
example below, fades a menu out and then removes it from clicks, focus, and screen
readers. \`display\` switches instantly unless you opt into
\`transition-behavior: allow-discrete\`. To hide content visually but keep it available to
screen readers, use none of these; use a visually hidden utility class that clips the
element instead.

~~~css
.menu {
  opacity: 1;
  visibility: visible;
  transition:
    opacity 200ms,
    visibility 200ms;
}

.menu.closed {
  opacity: 0;
  visibility: hidden;
}
~~~`,
    },
    {
      question:
        "What is a stacking context in CSS, and why can an element with `z-index: 9999` still appear behind an element with `z-index: 2`?",
      answer: `A stacking context is a group of elements that the browser stacks as one unit. \`z-index\`
only orders elements against others in the same stacking context, and the whole group is
then placed in its parent context at the position of the element that created it. In the
example below, \`.card\` creates a stacking context with \`z-index: 1\`, so the modal's
\`z-index: 9999\` only counts inside the card, and the card as a whole stays behind the
header at \`z-index: 2\` wherever they overlap. Besides the root element, a stacking
context is created by, among others, a positioned element with a \`z-index\` other than
\`auto\`, any \`position: fixed\` or \`position: sticky\` element, a flex or grid item with a
\`z-index\` other than \`auto\`, and an element with \`opacity\` below \`1\`, a \`transform\`, a
\`filter\`, or \`isolation: isolate\`. Removing \`z-index\` from \`.card\`, or rendering the
modal outside the card, as React portals do, puts the modal back in the root stacking
context, where \`9999\` beats \`2\`.

~~~html
<header class="header">Site header</header>
<section class="card">
  <div class="modal">Modal</div>
</section>
~~~

~~~css
.header {
  position: sticky;
  top: 0;
  z-index: 2;
}

.card {
  position: relative;
  z-index: 1;
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 9999;
}
~~~`,
    },
  ],
} as const satisfies Topic;

export default CSS_TOPIC;
