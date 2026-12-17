import {Queue} from '../../base'

export async function taskOne(input: string[]): Promise<void> {
    console.log(run(input))
}

export async function taskTwo(input: string[]): Promise<void> {

    let ranges: number[][] = [[2026, 2026]]

    for (let lineIndex = input.length - 1; lineIndex >= 0; lineIndex--) {
        console.log(lineIndex, ranges.length)
        const newRanges: number[][] = []
        const line = input[lineIndex]
        const [equation, condition] = line.split(' if ')
        const hasCondition = condition !== undefined
        const greater = condition?.includes('>')
        const compNum = Number(condition?.split(/(>|<) /g)?.[2] ?? '0')
        const doAdd = equation.startsWith('acc = acc +')
        let num = 0
        if (doAdd) num = Number(equation.split(' + ')[1])
        else num = Number(equation.split(/ (=|-) /)[2])
        for (const range of ranges) {
            let normalOpOrigin: number[] = []
            if (doAdd) {
                   normalOpOrigin = [range[0]-num, range[1]-num]
                } else {
                    normalOpOrigin = [num-range[1], num-range[0]]
                }
            if (hasCondition) {
                /*// in case the range entire origin range satisfies the condition, we just have the whole origin range that leads to that result
                if (greater && normalOpOrigin[0] > compNum || !greater && normalOpOrigin[1] < compNum) {
                    console.log("do 1")
                    newRanges.push(normalOpOrigin)
                }
                // if entire origin and resulting range do not satisfy condition, the entire range will have been passed through
                else if (greater && normalOpOrigin[1] <= compNum && range[1] <= compNum || !greater && normalOpOrigin[0] >= compNum && range[0] >= compNum) {
                    console.log("do 2")
                    newRanges.push(range)
                }
                else */if (greater) {
                    //console.log("do 3")
                    const validPartOfResultGT = [range[0], Math.min(range[1], compNum)]
                    const validPartOfOriginGT = [Math.max(normalOpOrigin[0], compNum+1), normalOpOrigin[1]]
                    newRanges.push(validPartOfOriginGT)
                    newRanges.push(validPartOfResultGT)
                } else {
                    //console.log("do 4")
                    const validPartOfResultLT = [Math.max(range[0], compNum), range[1]]
                    const validPartOfOriginLT = [normalOpOrigin[0], Math.min(normalOpOrigin[1], compNum - 1)]
                    newRanges.push(validPartOfResultLT)
                    newRanges.push(validPartOfOriginLT)
                }
            } else {
                newRanges.push(normalOpOrigin)
            }
        }
        //console.log(newRanges)
        ranges = []
        const sorted = newRanges.filter(r => r[1]>=r[0]).sort((a,b) => (a[0]-b[0]))
        let i = 0;
        let currentRange = [sorted[i][0], sorted[i][1]]
        i++
        while (i < sorted.length) {
            const r = sorted[i]
            if (r[0] <= currentRange[1]+1) {
                currentRange[1] = Math.max(currentRange[1], r[1])
            } else {
                ranges.push(currentRange)
                currentRange = [r[0], r[1]]
            }
            
            i++
        }
        ranges.push(currentRange)
    }

    //console.log(ranges)
    console.log(ranges.reduce((a,b) => a+(b[1]-b[0]+1), 0))

}

function run(input: string[], start = 2026) {
    let acc = start
    for (const line of input) {
        const [equation, condition] = line.split(' if ')
        if (condition) {
            const comparionsNumber = Number(condition.split(/(>|<) /g)[2])
            if (condition.includes('>') && !(acc > comparionsNumber) || condition.includes('<') && !(acc < comparionsNumber)) continue
        }

        if (equation.startsWith('acc = acc +')) {
            const adder = Number(equation.split(' + ')[1])
            acc += adder
        } else {
            const sub = Number(equation.split(/ (=|-) /)[2])
            acc = sub - acc
        }
    }
    return acc
}