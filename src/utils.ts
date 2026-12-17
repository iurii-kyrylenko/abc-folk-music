export function randomUint128StringBase36(): string {
    const bytes = new Uint8Array(16); // 16 bytes = 128 bits
    crypto.getRandomValues(bytes);

    let value = 0n;
    for (const byte of bytes) {
        value = (value << 8n) | BigInt(byte);
    }
    return value.toString(36);
}

export function base36ToBase10(str: string): string {
    const clean = str.trim().toLowerCase();

    if (!/^[0-9a-z]+$/.test(clean)) {
        throw new RangeError(`Invalid non-negative base-36 string: "${str}"`);
    }

    let value = 0n;
    for (const ch of clean) {
        value = value * 36n + BigInt(parseInt(ch, 36));
    }

    return value.toString(10);
}
