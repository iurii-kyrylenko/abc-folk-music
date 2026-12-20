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

export function getEmailInitials(email: string): string {
    const localPart = email.trim().split('@')[0] ?? '';
    const parts = localPart.split(/[._-]+/).filter(Boolean);

    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    return localPart.slice(0, 2).toUpperCase();
}
