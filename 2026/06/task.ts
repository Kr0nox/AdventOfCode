import { Queue } from "../../base/simpleStructure";

export async function taskOne(input: string[]): Promise<void> {
    const grid = buildGrid(input)
    const Q = new Queue<string>()
    const D = new Map<string, number>()
    const V = new Set<string>()
    
    const corners = Object.keys(grid).filter(p => grid[p].size == 2)
    for (const c of corners) {
        Q.push(c)
        D.set(c, 0)
        V.add(c)
    }
    let maxNode = ''
    let max = -1
    while(!Q.isEmpty()) {
        const q = Q.pop()
        if (D.get(q)! > max) {
            max = D.get(q)!
            maxNode = q
        }
        for (const n of grid[q]) {
            if (V.has(n)) continue
            D.set(n, D.get(q)! + 1)
            Q.push(n)
            V.add(n)
        }
    }
    console.log(maxNode)
}

export async function taskTwo(input: string[]): Promise<void> {
    const _grid = buildGrid(input)
    const keys = Object.keys(_grid)
    const grid: Record<string, string[]> = {}
    for (const k of keys) {
        grid[k] = Array.from(_grid[k])
    }

    // transform square grid into 2d array
    const firstCorner = keys.filter(p => grid[p].length == 2)[0]
    const edgesAndCorners = keys.filter(p => grid[p].length <= 3)
    const size = Math.sqrt(keys.length)
    const array = Array.from({length: size}, () => Array.from({length: size}, () => ''))
    array[0][0] = firstCorner
    const firstCornerNeighbors = grid[firstCorner]
    array[1][0] = firstCornerNeighbors[0]
    for (let i = 1; i < size - 1; i++) {
        const above = array[i-1][0]
        const below = edgesAndCorners.filter(e => e != above && grid[array[i][0]].includes(e))
        if (below.length != 1) throw "should not happen 1"
        array[i+1][0] = below[0]
    }
    array[0][1] = firstCornerNeighbors[1]
    for (let i = 1; i < size - 1; i++) {
        const left = array[0][i-1]
        const right = edgesAndCorners.filter(e => e != left && grid[array[0][i]].includes(e))
        if (right.length != 1) throw "should not happen 2"
        array[0][i+1] = right[0]
    }
    
    for (let x = 1; x < size; x++) {
        for (let y = 1; y < size; y++) {
            const above = array[y-1][x]
            const left = array[y][x-1]
            const diag = array[y-1][x-1]
            const options = keys.filter(k => k != diag && grid[k].includes(left) && grid[k].includes(above))
            if (options.length != 1) throw "should not happen 3"
            array[y][x] = options[0]
        }
    }

    let pos1: number[] = []
    let pos2: number[] = []
    let pos3: number[] = []
    let pos2026: number[] = []
    const GOAL_1 = [47,30]
    const GOAL_2 = [29,59]
    const GOAL_3 = [56,35]
    for (let x = 1; x < size; x++) {
        for (let y = 1; y < size; y++) {
            const v = array[x][y]
            if (v == '1') pos1 = [x,y]
            if (v == '2') pos2 = [x,y]
            if (v == '3') pos3 = [x,y]
            if (v == '2026') pos2026 = [x,y]
        }
    }
    type IndexTransform = (xy: number[]) => number[]
    const transforms: IndexTransform[] = [
        (xy) => xy, // Identity
        lrFlip,
        udFlip,
        rotateClockwise, // 90
        (xy) => rotateClockwise(rotateClockwise(xy)), // 180
        (xy) => rotateClockwise(rotateClockwise(rotateClockwise(xy))), // 270
        (xy) => lrFlip(rotateClockwise(xy)), // transpose
        (xy) => udFlip(rotateClockwise(xy)) // anti-transpose
    ]

    for (const transform of transforms) {
        const newPos1 = transform(pos1)
        const offset = [GOAL_1[0] - newPos1[0], GOAL_1[1] - newPos1[1]]
        const newPos2 = addOffset(transform(pos2), offset)
        const newPos3 = addOffset(transform(pos3), offset)
        if (
            newPos2[0] == GOAL_2[0] && newPos2[1] == GOAL_2[1] &&
            newPos3[0] == GOAL_3[0] && newPos3[1] == GOAL_3[1]
        ) {
            const newPos2026 = addOffset(transform(pos2026), offset)
            console.log(newPos2026[0] + ',' + newPos2026[1])
            return
        }
    }


    function addOffset(xy: number[], o: number[]) {
        return [xy[0]+o[0], xy[1]+o[1]]
    }

    function udFlip(xy: number[]) {
        return [xy[0], size-xy[1]-1]
    }
    function lrFlip(xy: number[]) {
        return [size-xy[0]-1, xy[1]]
    }
    function rotateClockwise(xy: number[]) {
        return [xy[1], size-xy[0]-1]
    }
}

function buildGrid(input: string[]) {
    const grid: Record<string, Set<string>> = {}

    for (const line of input) {
        const parts = line.split('-')
        const source = parts[0]
        const targets = parts[1].split(',')
        
        if (grid[source] == undefined) grid[source] = new Set()

        for (const target of targets) {
            if (grid[target] == undefined) grid[target] = new Set()
            grid[source].add(target)
            grid[target].add(source)
        }
    }
    return grid
}