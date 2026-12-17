const INDEX_ORDER = {
    'r': 0,
    'o': 1,
    'y': 2,
    'g': 3,
    'b': 4,
    'v': 5
} as Record<string, number>

export async function taskOne(input: string[]): Promise<void> {
    const steps = input[0].split('')
    let d = 0;
    let p = 0;
    for (const s of steps) {
        const g = INDEX_ORDER[s]
        d += getD(p, g)
        p = g
    }
    console.log(d)
}

export async function taskTwo(input: string[]): Promise<void> {
    const steps = input[0].split('')
    const count = new Map<string, number>()
    for (const s of steps) {
        if (count.has(s)) {
            count.set(s, count.get(s)!+1)
        } else {
            count.set(s, 1)
        }
    }
    let maxD = 0;
    let curP = 0;
    for (const s of ['r', 'v', 'b', 'g', 'y', 'o']) {
        if (!count.has(s)) continue
        maxD += getD(curP, INDEX_ORDER[s])
        maxD += 6*(count.get(s)!-1)
        curP = INDEX_ORDER[s]
    }
    
    console.log(maxD)
}

function getD(p: number, g: number) {
    if (g < p) {
        return 6 - (p-g)
    } else if (g > p) {
        return g-p
    } else {
        return 6
    }
}