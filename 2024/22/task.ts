export async function taskOne(input: string[]): Promise<void> {
    const nums = input.map(Number)
    console.log(nums.map(n => get(n,0)).reduce((a,b)=>a+b,0))

    function get(n: number, d: number = 0): number {
        if (d >= 2000) return n
        return get(next(n), d+1)
    }
}

export async function taskTwo(input: string[]): Promise<void> {
    const mem = input.map(Number).map(n => get(n, 0, Infinity))

    function get(n: number, d: number = 0, prev: number = Infinity): N[] {
        if (d >= 2000) return [{change: prev - (n%10), amount: n % 10}]

        return [{change: prev - (n%10), amount: n%10}].concat(get(next(n), d+1, n % 10))
    }

    interface N {
        change: number, amount: number
    }
}

function next(n : number) {
    let j = n * 64
    n = mix(n, j)
    n = prune(n)

    j = Math.floor(n/32)
    n = mix(n,j)
    n = prune(n)

    j = n * 2048
    n = mix(n,j)
    n = prune(n)
    return n
}

function mix(s: number, v: number) {
    return s ^ v
    
}

function prune(v: number) {
    let r = v % 16777216
    if (r >= 0) return r
    return r + 16777216
}