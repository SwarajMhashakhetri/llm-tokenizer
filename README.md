# 🔥 BPE Tokenizer Visualizer

> A beautiful, interactive visualization of **Byte Pair Encoding (BPE)**

## 📖 Table of Contents

- [What is This?](#what-is-this)
- [Features](#features)
- [Quick Start](#quick-start)
- [Understanding BPE](#understanding-bpe)
- [How the Algorithm Works](#how-the-algorithm-works)
- [Technical Implementation](#technical-implementation)
- [Project Structure](#project-structure)
- [Usage Examples](#usage-examples)
- [Customization](#customization)
- [Learning Resources](#learning-resources)
- [Troubleshooting](#troubleshooting)

## What is This?

This is an **educational web application** that visualizes how modern AI language models break down text into tokens using Byte Pair Encoding (BPE). When you type text, you'll see it split into colorful tokens in real-time, just like GPT models "see" your prompts.

### Why Does This Matter?

- **Token limits** in ChatGPT, Claude, and other LLMs are based on this tokenization
- Understanding tokens helps you write more **efficient prompts**
- It's the foundational step that allows AI models to process any language
- The same algorithm powers GPT-2, GPT-3, GPT-4, and many others

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎨 **Beautiful UI** | Cyberpunk-inspired design with smooth animations and gradients |
| 🎯 **Real-time Tokenization** | See text break into tokens instantly as you type |
| 🌈 **Color-coded Tokens** | Each token gets a unique, consistent color using HSL golden angle |
| 📊 **Dual View Modes** | Switch between visual text tokens and raw token IDs |
| ⚡ **Fast & Responsive** | Built with Next.js 14 App Router and TypeScript |
| 🔍 **Interactive Tooltips** | Hover over tokens to see their numeric IDs |
| 📱 **Mobile Friendly** | Fully responsive design that works on all devices |
| 🎓 **Educational** | Includes detailed explanations of how BPE works |

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** ([Download](https://nodejs.org/))
- **npm** or **yarn** (comes with Node.js)

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# Navigate to http://localhost:3000
```

**Alternative - Use the quick start script:**
```bash
./start.sh
```

That's it! The app will open on `http://localhost:3000` 🎉

## 🧠 Understanding BPE

### What is Byte Pair Encoding?

**Byte Pair Encoding (BPE)** is a data compression algorithm adapted for NLP that creates a vocabulary by iteratively merging the most frequent pairs of characters or bytes.

### Why BPE Instead of Word-Based Tokenization?

| Word-Based | BPE |
|------------|-----|
| ❌ Huge vocabulary (millions of words) | ✅ Compact vocabulary (30K-50K tokens) |
| ❌ Can't handle typos or new words | ✅ Handles any text via byte-level fallback |
| ❌ Different for each language | ✅ Works across all languages |
| ❌ Wastes tokens on common subwords | ✅ Efficiently encodes frequent patterns |

### Real-World Example

Input: `"unhappiness"`

**Word tokenizer**: `["unhappiness"]` → 1 token (but needs "unhappiness" in vocabulary)

**BPE tokenizer**: `["un", "happiness"]` → 2 tokens (or even `["un", "happ", "iness"]`)

Benefits:
- Can represent rare words by composing common pieces
- Smaller vocabulary size
- Better generalization to new words

## 🔬 How the Algorithm Works

### Training Phase (Pre-processing)

```
1. Start with text corpus:
   "hello world"
   
2. Convert to bytes:
   [104, 101, 108, 108, 111, 32, 119, 111, 114, 108, 100]
   
3. Count all byte pairs:
   (104,101): 1  → "he"
   (101,108): 1  → "el"
   (108,108): 1  → "ll"
   (108,111): 2  → "lo" ✨ Most frequent!
   (111,32): 1   → "o "
   ...
   
4. Merge most frequent pair (108,111) → new token 256:
   [104, 101, 108, 256, 32, 119, 111, 114, 108, 100]
   
5. Repeat until vocabulary size reached (e.g., 300 tokens)
```

### Encoding Phase (Runtime)

```
Input: "hello"

1. Convert to bytes: [104, 101, 108, 108, 111]

2. Apply merge rules in priority order:
   - Rule 1: (108,108) → 256
     Result: [104, 101, 256, 111]
   
   - Rule 2: (101,256) → 257  
     Result: [104, 257, 111]
   
   - Rule 3: (104,257) → 258
     Result: [258, 111]

3. Final tokens: [258, 111]
```

### Decoding Phase (Reconstruction)

```
Input tokens: [258, 111]

1. Reverse lookup 258 → (104, 257)
   Expand: [104, 257, 111]

2. Reverse lookup 257 → (101, 256)
   Expand: [104, 101, 256, 111]

3. Reverse lookup 256 → (108, 108)
   Expand: [104, 101, 108, 108, 111]

4. Convert bytes to string: "hello"
```

## 💻 Technical Implementation

### Core Algorithm (`lib/tokenizer.ts`)

```typescript
// 1. Training - learns merge rules from corpus
export function trainTokenizer(
  trainingText: string, 
  sizeOfVocab: number = 300
): [string, number][]

// 2. Tokenizer Class
class Tokenizer {
  encode(str: string): number[]        // Text → Token IDs
  decode(tokens: number[]): string     // Token IDs → Text
  encodeWithVisual(str: string): {...} // Text → Colored tokens
}
```

### Key Functions Explained

#### `getPairStats(data: number[])`
Counts frequency of all adjacent byte pairs:
```typescript
Input:  [65, 66, 65, 66]  // "ABAB"
Output: [
  [2, [65, 66]]  // Pair (A,B) appears 2 times
]
```

#### `performTokenSwapping({tokens, mergePair, newTokenId})`
Replaces all instances of a byte pair with a new token:
```typescript
Input:  tokens=[65, 66, 65, 66], mergePair=[65,66], newTokenId=256
Output: [256, 256]
```

#### `encode(str: string)`
Applies all learned merge rules to convert text to tokens:
```typescript
Input:  "hello"
Output: [258, 111]  // Compressed representation
```

#### `decode(tokens: number[])`
Reverses the process to reconstruct original text:
```typescript
Input:  [258, 111]
Output: "hello"
```

### Browser Compatibility

The implementation uses **browser-native APIs**:

```typescript
// ✅ TextEncoder/TextDecoder (works in browser)
function stringToBytes(str: string): number[] {
  return Array.from(new TextEncoder().encode(str));
}

function bytesToString(bytes: number[]): string {
  return new TextDecoder().decode(new Uint8Array(bytes));
}

// ❌ NOT Buffer.from() (Node.js only)
```

## 📁 Project Structure

```
tokenizer-app/
├── app/
│   ├── page.tsx          # Main UI component (client component)
│   ├── layout.tsx        # Root layout with metadata
│   └── globals.css       # Global styles + animations
│
├── lib/
│   └── tokenizer.ts      # BPE algorithm implementation
│
├── public/               # Static assets
│
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── tailwind.config.js    # Tailwind CSS config
├── next.config.js        # Next.js config
└── README.md            # This file!
```

### Component Breakdown

**`app/page.tsx`** - Main React component:
- Input textarea for user text
- Real-time tokenization on every keystroke
- Two view modes: visual tokens & token IDs
- Stats display (token count, character count)
- Animated background & responsive layout

**`lib/tokenizer.ts`** - Core logic:
- `trainTokenizer()` - Creates merge rules from training text
- `Tokenizer` class - Encodes/decodes text
- `getColorForToken()` - Generates consistent colors per token

## 🎯 Usage Examples

### Example 1: Common Words

```
Input:  "hello world"
Output: ["hello", " ", "world"]  (3 tokens)

Why? Common words like "hello" and "world" appear frequently 
in training data, so they become single tokens.
```

### Example 2: Numbers

```
Input:  "1234567890"
Output: ["123456", "7890"]  (2 tokens, varies by training)

Why? Sequential numbers often appear together in training, 
so they get merged into multi-digit tokens.
```

### Example 3: Emojis

```
Input:  "Hello 🔥"
Output: ["Hello", " ", "🔥"]

Why? Emojis are multi-byte Unicode characters. The fire emoji 
(U+1F525) is 4 bytes: [240, 159, 148, 165]
```

### Example 4: Rare Words

```
Input:  "antidisestablishmentarianism"
Output: ["anti", "dis", "establish", "ment", "arian", "ism"]

Why? Rare words get split into common subword pieces that 
appeared in training data.
```

### Try These in the App

1. **Common phrases**: "The quick brown fox"
2. **Programming**: `function hello() { return "world"; }`
3. **Mixed languages**: "Hello 世界 мир"
4. **Special characters**: "email@example.com $100 #hashtag"

## ⚙️ Customization

### Change Vocabulary Size

The default vocabulary is **300 tokens** (256 base bytes + 44 learned merges).

To change it, edit `lib/tokenizer.ts`:

```typescript
export function trainTokenizer(
  trainingText: string, 
  sizeOfVocab: number = 500  // ← Change this
): [string, number][]
```

**Trade-offs:**
- **Larger vocab** (e.g., 1000): More compression, slower training
- **Smaller vocab** (e.g., 300): Less compression, faster training

### Update Training Corpus

The tokenizer learns from `DEFAULT_TRAINING_TEXT`. To customize:

```typescript
const DEFAULT_TRAINING_TEXT = `
Your custom training text here!
Add common phrases, technical terms, or domain-specific content.
The more representative of your use case, the better the tokenization.
`.trim();
```

**Tips for good training data:**
- Include common words and phrases you'll tokenize
- Add numbers if you work with data
- Include punctuation and special characters
- Mix upper and lowercase
- Minimum ~500 characters, ideally 5000+

### Customize Token Colors

Colors use HSL with golden angle distribution for visual distinctiveness:

```typescript
private getColorForToken(token: number): string {
  const hue = (token * 137.508) % 360;  // Golden angle
  const saturation = 65 + (token % 20); // 65-85%
  const lightness = 55 + (token % 15);  // 55-70%
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
```

**Customize:**
- Change `137.508` to another number for different hue distribution
- Adjust saturation/lightness ranges for different color schemes
- Use fixed colors: `return token < 256 ? 'blue' : 'red'`

### Modify UI Theme

Edit `app/page.tsx` for visual changes:

```typescript
// Background color
className="min-h-screen bg-[#0a0a0f]"  // ← Dark navy

// Primary accent color  
className="text-cyan-400"  // ← Cyan

// Border colors
className="border border-cyan-500/30"  // ← Transparent cyan
```

## 📚 Learning Resources

### Recommended Reading

1. **[OpenAI's Tokenizer Tool](https://platform.openai.com/tokenizer)** - Official GPT tokenizer
2. **[Hugging Face Tokenizers](https://huggingface.co/docs/tokenizers/)** - Production BPE library
3. **[Neural Machine Translation Paper](https://arxiv.org/abs/1508.07909)** - Original BPE for NLP
4. **[Andrej Karpathy's minbpe](https://github.com/karpathy/minbpe)** - Minimal BPE implementation

### Video Explanations

- **[Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE)** by Andrej Karpathy
- Deep dive into BPE, Unicode, and tokenization

### Related Concepts

- **Subword tokenization**: BPE, WordPiece, Unigram
- **SentencePiece**: Google's tokenization library
- **Tiktoken**: OpenAI's fast BPE implementation in Rust

## 🛠️ Troubleshooting

### Issue: Tokens don't match GPT/ChatGPT

**Reason**: This tokenizer is trained on a small demo corpus, not the same data as GPT models.

**Solution**: GPT-3/4 use ~50,000 token vocabularies trained on billions of words. For production use:
```bash
npm install tiktoken  # OpenAI's tokenizer
npm install @huggingface/transformers  # Various tokenizers
```

### Issue: Some tokens look weird

**Reason**: BPE works at the byte level, not character level.

**Example**: Emoji "🔥" = 4 bytes `[240, 159, 148, 165]`

This is **correct behavior**. Multi-byte Unicode characters span multiple tokens if those bytes weren't merged during training.

### Issue: Performance slow with large text

**Reason**: The algorithm is O(n²) for training.

**Solutions**:
- Reduce vocabulary size
- Limit training text length
- Use production libraries (tiktoken, sentencepiece) for large-scale use

### Issue: Build errors with Buffer

**Fixed!** We use `TextEncoder`/`TextDecoder` (browser APIs) instead of Node.js `Buffer`.

If you still see Buffer errors:
```bash
rm -rf .next node_modules
npm install
npm run dev
```

## 🏗️ Build for Production

```bash
# Build optimized production bundle
npm run build

# Start production server
npm start

# Or build static export
npm run build && npm run export
```

## 🤝 Contributing

Ideas for improvements:

1. **Add training data upload** - Let users train on custom text
2. **Compare tokenizers** - Side-by-side GPT vs BERT vs custom
3. **Token probability heatmap** - Show likelihood of each token
4. **Export/import vocabularies** - Save and load trained tokenizers
5. **Animation of training process** - Watch merges happen in real-time
6. **API endpoint** - RESTful API for tokenization
