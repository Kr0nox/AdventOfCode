export async function taskOne(input: string[]): Promise<void> {
    const lengths = input.map(findLength)
    console.log(lengths.reduce((a,b) => a+b, 0))
}

export async function taskTwo(input: string[]): Promise<void> {
    console.log(findLength(input.join('')))
}

function findLength(code: string) {
    for (let i = 1; i <= code.length; i++) {
        if (testLength(code, i)) return i
    }
    throw 'No Sequence found for ' + code
}

function testLength(code: string, l: number) {
    const repeatingSequence = findRepeatingSequence(code, l)
    for (let i = 0; i < code.length; i++) {
        if (code[i] == '?') continue
        if (code[i] != repeatingSequence[i % l]) return false
    }
    return true
}

function findRepeatingSequence(code: string, l: number) {
    let s = ''
    for (let i = 0; i < l; i++) {
        let j = i;
        while(j < code.length) {
            if (code[j] != '?') {
                s += code[j]
                break
            }
            j += l
        }
        if (j >= code.length) {
            s += '*'
        }
    }
    return s
}