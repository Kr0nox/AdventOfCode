export async function taskOne(input: string[]): Promise<void> {
    const data = parseInput(input)
    let pass = data.seed
    let N = 1
    while(pass.length < data.start + data.length) {
        for(let n = N-1; n >= 0; n--) {
            pass += pass[n+N-1]
        } 
        
        console.log(N, pass.length)
        N++
    }
    console.log(pass.substring(data.start -1, data.start + data.length - 1))
    
}

export async function taskTwo(input: string[]): Promise<void> {
    const data = parseInput(input)
    data.start += 100000000000000

    const lengthAfterN: number[] = [data.seed.length]
    while(lengthAfterN.at(-1)! < data.start + data.length) {
        lengthAfterN.push(lengthAfterN.at(-1)! + lengthAfterN.length)
    }
    let s = ''
    for (let i = 0; i < data.length; i++) {
        s += getCharAt(data.start + i)
    }
    console.log(s)


    // F_N(P) = N + (L_N-P)
    function getCharAt(P: number): string {
        if (P <= data.seed.length) {
            return data.seed[P - 1]
        }
        const N = findNForLength(P)
        const L_N = lengthAfterN[N]
        let newP = N + L_N - P
        return getCharAt(N + L_N - P)
    }

    function findNForLength(len: number) {
        let L = 0
        let R = lengthAfterN.length - 1
        while (L < R) {
            const M = Math.ceil((L+R)/2)
            if (lengthAfterN[M] >= len) {
                R = M - 1
            } else {
                L = M
            }
        }
        return L + 1
    }
}

function parseInput(input: string[]): Data {
    const relevant = input.map(i => i.split(': ')[1])
    return {
        seed: relevant[0],
        start: Number(relevant[1]),
        length: Number(relevant[2])
    }
}

interface Data {
    seed: string
    start: number
    length: number

}