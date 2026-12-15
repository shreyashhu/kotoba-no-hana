# 言葉の花 · Kotoba no Hana

[**Open the garden ↗**](https://kotoba-no-hana.vercel.app/)

Type a name, a wish, or a line from a letter. Watch the words gather into a bud, climb a stem, and unfold into a flower. Zoom in far enough and you can read the petals.

Choose **Lotus**, **Rose**, **Cosmos**, **Marigold**, or **Tulip**. Each opens differently. The rose unwinds from a tight spiral, while the marigold opens in ripples from the center.

## Try it

1. Open **Your words**, type a message of up to 280 characters, and select **Make it bloom**.
2. Choose a petal color or keep the flower’s natural palette.
3. Open the **Ripple** menu and select **Heart**. Tap anywhere to draw the words into a heart. They flow along its curves, fall, then gather into a new bud.

Your message stays in the current browser tab. Choose **Original phrases** to return to the multilingual collection.

| Gesture | What happens |
| --- | --- |
| Tap with Ripple, Swirl, or Magnet | Tap several spots to overlap effects |
| Tap twice with Breeze | Choose where the wind starts and where it blows |
| Tap with Heart | Gather the words at the point you tapped |
| Hold, then release | Scatter the words and let them settle back into place |
| Drag | Orbit the flower |
| Pinch or scroll | Zoom in or out |
| Drag the timeline | Pause on any stage of the bloom |
| Press **R** | Replay the animation |
| Press **Esc** | Close an open menu or bring the controls back |

## How the flower is drawn

Each flower uses 66,000 copies of text arranged in 3D. The default collection contains 32 phrases. The renderer draws the lettering onto a shared texture, then uses Three.js instancing to place it across the petals, stem, and leaves.

The petal shapes are mathematical guides. Only the letters are visible. A vertex shader moves them from their initial flight paths into a closed bud and then to their final positions. The same shader handles the breeze, petal movement, and touch effects.

- [Flower geometry and shaders](src/garden.js)
- [Message editor and controls](src/main.jsx)
- [Layout and styling](src/style.css)

## Run locally

Use Node.js 22.12 or newer and a browser with WebGL 2.

```sh
git clone https://github.com/shreyashhu/kotoba-no-hana.git
cd kotoba-no-hana
npm ci
npm run dev
```

Open the local URL printed by Vite. To build the static site, run `npm run build`. The output goes to `dist/`. Use `npm run preview` to serve that build locally.

## Inspiration

[Arpita’s original text flower](https://github.com/Argupta99/creative-code-reels/tree/main/love-words-flower) by [@Argupta99](https://github.com/Argupta99) and [Siddhi Desai’s six-language tulip](https://github.com/siddhid02/6-Language-Tulip-Animation-Code) inspired this garden.
