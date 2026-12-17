export async function taskOne(input: string[]): Promise<void> {
    const keys = getSortedKeys(input)
    console.log(
        keys[0] * keys[1] * keys[2]
    )
}

export async function taskTwo(input: string[]): Promise<void> {
    const keys = getSortedKeys(input)
    const l = keys.length
    console.log(
        keys[l-1] * keys[l-2] * keys[l-3]
    )
}

function getSortedKeys(input: string[]) {
    const ids = input.map(Number)
    const count = new Map<number, number>()
    for (const id of ids) {
        if (count.has(id)) {
            count.set(id, count.get(id)!+1)
        } else {
            count.set(id, 1)
        }
    }
    const keys = Array.from(count.keys()).map(Number).sort((a,b) => count.get(b)! - count.get(a)!)
    return keys
}