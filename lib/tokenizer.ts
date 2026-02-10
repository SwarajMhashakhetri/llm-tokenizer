export interface TokenizerResult {
  tokens: number[];
  mergeDict: [string, number][];
  originalLength: number;
  finalLength: number;
}

// Browser-compatible UTF-8 encoding/decoding
function stringToBytes(str: string): number[] {
  const encoder = new TextEncoder();
  return Array.from(encoder.encode(str));
}

function bytesToString(bytes: number[]): string {
  const decoder = new TextDecoder();
  return decoder.decode(new Uint8Array(bytes));
}

function getPairStats(data: number[]): [number, [number, number]][] {
  const stats: Record<string, number> = {};
  
  for (let i = 0; i < data.length - 1; i++) {
    const num1 = data[i];
    const num2 = data[i + 1];
    const key = `${num1}-${num2}`;
    stats[key] = (stats[key] ?? 0) + 1;
  }
  
  const finalValue: [number, [number, number]][] = [];
  for (const key in stats) {
    finalValue.push([
      stats[key] ?? 0,
      key.split('-').map((t) => parseInt(t, 10)) as [number, number],
    ]);
  }
  
  return finalValue.sort((a, b) => b[0] - a[0]);
}

function performTokenSwapping({
  tokens,
  mergePair,
  newTokenId,
}: {
  tokens: number[];
  mergePair: [number, number];
  newTokenId: number;
}): number[] {
  let tokensToOperate = [...tokens];
  
  for (let i = 0; i < tokensToOperate.length - 1; i++) {
    const num1 = tokensToOperate[i];
    const num2 = tokensToOperate[i + 1];
    
    if (num1 === mergePair[0] && num2 === mergePair[1]) {
      tokensToOperate[i] = newTokenId;
      tokensToOperate[i + 1] = null as never;
    }
  }
  
  tokensToOperate = tokensToOperate.filter((t) => t != null);
  return tokensToOperate;
}

export function trainTokenizer(trainingText: string, sizeOfVocab: number = 300): [string, number][] {
  const bytes = stringToBytes(trainingText);
  const iterationsRequired = sizeOfVocab - 256;
  let tokensToOperateOn = [...bytes];
  const mergeDictOrdered: [string, number][] = [];
  
  for (let i = 0; i < iterationsRequired; i++) {
    const sortedPairStats = getPairStats(tokensToOperateOn);
    if (sortedPairStats.length === 0) break;
    
    const newTokenId = i + 256;
    tokensToOperateOn = performTokenSwapping({
      tokens: tokensToOperateOn,
      mergePair: sortedPairStats[0][1],
      newTokenId,
    });
    
    mergeDictOrdered.push([
      `${sortedPairStats[0][1][0]}-${sortedPairStats[0][1][1]}`,
      newTokenId,
    ]);
  }
  
  return mergeDictOrdered;
}

export class Tokenizer {
  private mergeDictOrdered: [string, number][];
  
  constructor(mergeDict: [string, number][]) {
    this.mergeDictOrdered = mergeDict;
  }
  
  encode(str: string): number[] {
    let bytes = stringToBytes(str);
    
    for (const item of this.mergeDictOrdered) {
      const priorityKey = item[0];
      
      let i = 0;
      while (i < bytes.length - 1) {
        const b1 = bytes[i];
        const b2 = bytes[i + 1];
        
        if (priorityKey === `${b1}-${b2}`) {
          bytes[i] = item[1];
          bytes.splice(i + 1, 1); // Remove the next byte instead of setting to null
        } else {
          i++; // Only move to next byte if no replacement occurred
        }
      }
    }
    
    return bytes;
  }
  
  decode(tokens: number[]): string {
    const bytes = [...tokens];
    const reverseDictionary: Record<number, { n1: number; n2: number }> = {};
    
    for (const item of this.mergeDictOrdered) {
      const [n1, n2] = item[0].split('-').map((t) => parseInt(t, 10)) as [number, number];
      reverseDictionary[item[1]] = { n1, n2 };
    }
    
    for (let i = 0; i < bytes.length; i++) {
      const lookup = reverseDictionary[bytes[i]];
      if (lookup != null) {
        bytes[i] = lookup.n1;
        bytes.splice(i + 1, 0, lookup.n2);
        i--;
      }
    }
    
    return bytesToString(bytes);
  }
  
  encodeWithVisual(str: string): { token: number; text: string; color: string }[] {
    const tokens = this.encode(str);
    const result: { token: number; text: string; color: string }[] = [];
    
    // Decode each token individually to get its text representation
    for (const token of tokens) {
      const decoded = this.decode([token]);
      const color = this.getColorForToken(token);
      result.push({ token, text: decoded, color });
    }
    
    return result;
  }
  
  private getColorForToken(token: number): string {
    // Generate a consistent color for each token
    const hue = (token * 137.508) % 360; // Golden angle for good distribution
    const saturation = 65 + (token % 20);
    const lightness = 55 + (token % 15);
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }
}

// Default training text for demo purposes
const DEFAULT_TRAINING_TEXT = `
Hello world! This is a sample text for training our tokenizer.
Many words map to one token, but some don't: indivisible.
Unicode characters like emojis may be split into many tokens containing the underlying bytes.
Sequences of characters commonly found next to each other may be grouped together: 1234567890
The quick brown fox jumps over the lazy dog.
Programming is fun! Machine learning models use tokenization.
`.trim();

export function getDefaultTokenizer(): Tokenizer {
  const mergeDict = trainTokenizer(DEFAULT_TRAINING_TEXT, 300);
  return new Tokenizer(mergeDict);
}