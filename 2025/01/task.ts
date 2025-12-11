export async function taskOne(input: string[]): Promise<void> {
    const MOD = 100
    let number = 50;
    let count = 0
    for (const line of input) {
        const num = Number(line.substring(1))
        if (line.startsWith('R')) {
            number = (number + num) % MOD
        } else {
            number = (number - num)
            while (number < 0) {
                number += MOD
            }
            number %= MOD
        }
        if (number == 0) count++
    }
    console.log(count)
}

export async function taskTwo(input: string[]): Promise<void> {
    const MOD = 100
    let number = 50;
    let count = 0
    for (const line of input) {
        let num = Number(line.substring(1))
        let factor = 1
        if (line.startsWith('L')) {
            factor = -1
        }
        while(num != 0) {
            number += factor
            num -= 1
            if (number >= MOD) number %= MOD
            if (number < 0) number = MOD + number
            if (number == 0) count++
        }
    }
    console.log(count)
}