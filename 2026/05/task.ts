export async function taskOne(input: string[]): Promise<void> {
    const reached = new Set<number>([0])
    let newNumbers = new Set<number>([0])
    const commands = input[0].split(' ').map(i => i.replaceAll('[', '').replaceAll(']', ''))

    for (let i = 0; i < 3; i++) {
        const newerNumbers = new Set<number>()
        for (const d of newNumbers) {
            for (const c of commands) {
                const r = executeCommand(c, d)
                if (!reached.has(r)) {
                    reached.add(r)
                    newerNumbers.add(r)
                }
            }
        }
        newNumbers = newerNumbers
    }
    console.log(Array.from(reached).reduce((a,b) => a+b, 0))
}

export async function taskTwo(input: string[]): Promise<void> {
    const reached = new Set<number>([0])
    let newNumbers = new Set<number>([0])
    const commands = input[0].split(' ').map(i => i.replaceAll('[', '').replaceAll(']', ''))

    while(newNumbers.size > 0) {
        const newerNumbers = new Set<number>()
        for (const d of newNumbers) {
            for (const c of commands) {
                const r = executeCommand(c, d)
                if (r > 9999) continue
                if (!reached.has(r)) {
                    reached.add(r)
                    newerNumbers.add(r)
                }
            }
        }
        newNumbers = newerNumbers
    }
    console.log(Array.from(reached).reduce((a,b) => a+b, 0))
}

function task(input: string[], maxL: number) {
    const reached = new Set<number>([0])
    let newNumbers = new Set<number>([0])
    const commands = input[0].split(' ').map(i => i.replaceAll('[', '').replaceAll(']', ''))

    for (let i = 0; i < maxL; i++) {
        const newerNumbers = new Set<number>()
        for (const d of newNumbers) {
            for (const c of commands) {
                const r = executeCommand(c, d)
                if (!reached.has(r)) {
                    reached.add(r)
                    newerNumbers.add(r)
                }
            }
        }
        newNumbers = newerNumbers
    }
    return Array.from(reached).reduce((a,b) => a+b, 0)
}

function executeCommand(command: string, display: number) {
    if (command == 'bksp') {
        return Math.floor(display / 10)
    }
    if (command == 'oct') {
        return Number(display.toString(8))
    }

    if (command.startsWith('*')) {
        return display * Number(command.substring(1))
    }
    if (command.startsWith('/')) {
        return Math.floor(display / Number(command.substring(1)))
    }

    if (command.includes('->')) {
        const parts = command.split('->')
        return Number(display.toString().replaceAll(parts[0], parts[1]))
    }

    return display * 10 + Number(command)
}