import type { Topic } from "../schemas/topic.schema.ts";

const CSS_TOPIC = {
  slug: "css",
  title: "CSS",
  cards: [
    {
      question: [
        {
          type: "text",
          value:
            "How does the CSS cascade decide which declaration wins when several rules set the same property on an element?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "The cascade compares competing declarations by a list of criteria and moves to the next one only when there is a tie. First come origin and importance: author styles beat the browser's defaults, and any ",
            },
            {
              type: "inlineCode",
              value: "!important",
            },
            {
              type: "text",
              value:
                " declaration beats every normal one. Next, a declaration in the element's ",
            },
            {
              type: "inlineCode",
              value: "style",
            },
            {
              type: "text",
              value:
                " attribute beats declarations from style sheets. Then come cascade layers: unlayered styles beat styles inside ",
            },
            {
              type: "inlineCode",
              value: "@layer",
            },
            {
              type: "text",
              value:
                ", and a later layer beats an earlier one, with the order reversed for ",
            },
            {
              type: "inlineCode",
              value: "!important",
            },
            {
              type: "text",
              value:
                " declarations. Then comes specificity, which counts ID selectors, then classes, attribute selectors, and pseudo-classes, then type selectors and pseudo-elements, and compares the counts from left to right, so one ID beats any number of classes; ",
            },
            {
              type: "inlineCode",
              value: ":where()",
            },
            {
              type: "text",
              value: " adds nothing, and ",
            },
            {
              type: "inlineCode",
              value: ":is()",
            },
            {
              type: "text",
              value: ", ",
            },
            {
              type: "inlineCode",
              value: ":not()",
            },
            {
              type: "text",
              value: ", and ",
            },
            {
              type: "inlineCode",
              value: ":has()",
            },
            {
              type: "text",
              value:
                " count as their most specific argument. Last comes source order: the declaration that appears later wins. In the example below the button is blue, because ",
            },
            {
              type: "inlineCode",
              value: "!important",
            },
            {
              type: "text",
              value: " decides before specificity is compared, even though ",
            },
            {
              type: "inlineCode",
              value: "button",
            },
            {
              type: "text",
              value: " is the least specific selector. Without ",
            },
            {
              type: "inlineCode",
              value: "!important",
            },
            {
              type: "text",
              value: " it would be green: ",
            },
            {
              type: "inlineCode",
              value: "#buy",
            },
            {
              type: "text",
              value: " has specificity (1, 0, 0) and beats ",
            },
            {
              type: "inlineCode",
              value: ".button.primary",
            },
            {
              type: "text",
              value: " at (0, 2, 0), even though that rule comes later.",
            },
          ],
        },
        {
          type: "code",
          language: "html",
          value: '<button id="buy" class="button primary">Buy</button>',
        },
        {
          type: "code",
          language: "css",
          value:
            "#buy {\n  color: green;\n}\n\n.button.primary {\n  color: red;\n}\n\nbutton {\n  color: blue !important;\n}",
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value: "What is the difference between ",
        },
        {
          type: "inlineCode",
          value: "display: none",
        },
        {
          type: "text",
          value: ", ",
        },
        {
          type: "inlineCode",
          value: "visibility: hidden",
        },
        {
          type: "text",
          value: ", and ",
        },
        {
          type: "inlineCode",
          value: "opacity: 0",
        },
        {
          type: "text",
          value: " in CSS?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "All three hide an element, but they differ in layout, interaction, accessibility, and animation. ",
            },
            {
              type: "inlineCode",
              value: "display: none",
            },
            {
              type: "text",
              value:
                " removes the element and its descendants from layout, so it takes no space, cannot be clicked or focused, and screen readers skip it. ",
            },
            {
              type: "inlineCode",
              value: "visibility: hidden",
            },
            {
              type: "text",
              value:
                " keeps the element's box in the layout, so its space stays empty, but the element is not painted, cannot be clicked or focused, and is hidden from screen readers; unlike with the other two, a descendant can set ",
            },
            {
              type: "inlineCode",
              value: "visibility: visible",
            },
            {
              type: "text",
              value: " and appear. ",
            },
            {
              type: "inlineCode",
              value: "opacity: 0",
            },
            {
              type: "text",
              value:
                " only makes the element transparent: it still takes space, still receives clicks and keyboard focus, and screen readers still read it, which makes it a trap when used alone. ",
            },
            {
              type: "inlineCode",
              value: "opacity",
            },
            {
              type: "text",
              value: " animates smoothly, and ",
            },
            {
              type: "inlineCode",
              value: "visibility",
            },
            {
              type: "text",
              value: " can take part in a transition, switching to ",
            },
            {
              type: "inlineCode",
              value: "hidden",
            },
            {
              type: "text",
              value:
                " only at the end, so combining the two, as in the example below, fades a menu out and then removes it from clicks, focus, and screen readers. ",
            },
            {
              type: "inlineCode",
              value: "display",
            },
            {
              type: "text",
              value: " switches instantly unless you opt into ",
            },
            {
              type: "inlineCode",
              value: "transition-behavior: allow-discrete",
            },
            {
              type: "text",
              value:
                ". To hide content visually but keep it available to screen readers, use none of these; use a visually hidden utility class that clips the element instead.",
            },
          ],
        },
        {
          type: "code",
          language: "css",
          value:
            ".menu {\n  opacity: 1;\n  visibility: visible;\n  transition:\n    opacity 200ms,\n    visibility 200ms;\n}\n\n.menu.closed {\n  opacity: 0;\n  visibility: hidden;\n}",
        },
      ],
    },
    {
      question: [
        {
          type: "text",
          value:
            "What is a stacking context in CSS, and why can an element with ",
        },
        {
          type: "inlineCode",
          value: "z-index: 9999",
        },
        {
          type: "text",
          value: " still appear behind an element with ",
        },
        {
          type: "inlineCode",
          value: "z-index: 2",
        },
        {
          type: "text",
          value: "?",
        },
      ],
      answer: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              value:
                "A stacking context is a group of elements that the browser stacks as one unit. ",
            },
            {
              type: "inlineCode",
              value: "z-index",
            },
            {
              type: "text",
              value:
                " only orders elements against others in the same stacking context, and the whole group is then placed in its parent context at the position of the element that created it. In the example below, ",
            },
            {
              type: "inlineCode",
              value: ".card",
            },
            {
              type: "text",
              value: " creates a stacking context with ",
            },
            {
              type: "inlineCode",
              value: "z-index: 1",
            },
            {
              type: "text",
              value: ", so the modal's ",
            },
            {
              type: "inlineCode",
              value: "z-index: 9999",
            },
            {
              type: "text",
              value:
                " only counts inside the card, and the card as a whole stays behind the header at ",
            },
            {
              type: "inlineCode",
              value: "z-index: 2",
            },
            {
              type: "text",
              value:
                " wherever they overlap. Besides the root element, a stacking context is created by, among others, a positioned element with a ",
            },
            {
              type: "inlineCode",
              value: "z-index",
            },
            {
              type: "text",
              value: " other than ",
            },
            {
              type: "inlineCode",
              value: "auto",
            },
            {
              type: "text",
              value: ", any ",
            },
            {
              type: "inlineCode",
              value: "position: fixed",
            },
            {
              type: "text",
              value: " or ",
            },
            {
              type: "inlineCode",
              value: "position: sticky",
            },
            {
              type: "text",
              value: " element, a flex or grid item with a ",
            },
            {
              type: "inlineCode",
              value: "z-index",
            },
            {
              type: "text",
              value: " other than ",
            },
            {
              type: "inlineCode",
              value: "auto",
            },
            {
              type: "text",
              value: ", and an element with ",
            },
            {
              type: "inlineCode",
              value: "opacity",
            },
            {
              type: "text",
              value: " below ",
            },
            {
              type: "inlineCode",
              value: "1",
            },
            {
              type: "text",
              value: ", a ",
            },
            {
              type: "inlineCode",
              value: "transform",
            },
            {
              type: "text",
              value: ", a ",
            },
            {
              type: "inlineCode",
              value: "filter",
            },
            {
              type: "text",
              value: ", or ",
            },
            {
              type: "inlineCode",
              value: "isolation: isolate",
            },
            {
              type: "text",
              value: ". Removing ",
            },
            {
              type: "inlineCode",
              value: "z-index",
            },
            {
              type: "text",
              value: " from ",
            },
            {
              type: "inlineCode",
              value: ".card",
            },
            {
              type: "text",
              value:
                ", or rendering the modal outside the card, as React portals do, puts the modal back in the root stacking context, where ",
            },
            {
              type: "inlineCode",
              value: "9999",
            },
            {
              type: "text",
              value: " beats ",
            },
            {
              type: "inlineCode",
              value: "2",
            },
            {
              type: "text",
              value: ".",
            },
          ],
        },
        {
          type: "code",
          language: "html",
          value:
            '<header class="header">Site header</header>\n<section class="card">\n  <div class="modal">Modal</div>\n</section>',
        },
        {
          type: "code",
          language: "css",
          value:
            ".header {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n}\n\n.card {\n  position: relative;\n  z-index: 1;\n}\n\n.modal {\n  position: fixed;\n  inset: 0;\n  z-index: 9999;\n}",
        },
      ],
    },
  ],
} as const satisfies Topic;

export default CSS_TOPIC;
