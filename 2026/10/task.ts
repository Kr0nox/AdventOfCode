import {Queue,MinHeap} from '../../base'

export async function taskOne(input: string[]): Promise<void> {
    console.log(splitRegions(input).map(parseRegion).map(solveRegion).reduce((a,b) => a*b,1))

    function solveRegion(region: {G: Record<string, string[]>, robots: string[], shelters: string[]}): number {
        const distancesPerRobot = region.robots.map(r => findDistanceToGoal(region.G, r, region.shelters).d)
        return distancesPerRobot.reduce((a,b) => a+b,0)
    }
}

export async function taskTwo(input: string[]): Promise<void> {
    console.log(splitRegions(input).map(solveRegion).reduce((a,b) => a*b,1))


    function solveRegion(grid: string[]) {
        console.log('start')
        const robotX: number[] = []
        const goalX: number[] = []
        const goalY = grid.length-2
        let i = -1
        while(true) {
            i = grid[1].split('').indexOf('@', i+1)
            if (i != -1) robotX.push(i)
            else break
        }
        i = -1
        while(true) {
            i = grid[goalY].split('').indexOf('S', i+1)
            if (i != -1) goalX.push(i)
            else break
        }
        const V = new Map<string, number>()
        const Q = new MinHeap<State>()
        const sP = robotX.map(r => [r,1])
        Q.push({positions: sP, moves: 0}, 0)
        //const V = new Set<string>()
        //V.add(JSON.stringify(sP))
        V.set(JSON.stringify(sP),0)
        let min = Infinity

        while(!Q.isEmpty()) {
            const q = Q.pop()
            if (q.moves >= min) continue
            if (q.positions.every(p => grid[p[1]][p[0]] === 'S')) {
                min = q.moves
                break
            }

            for (const d of [[0,1], [0,-1], [1,0], [-1,0]]) {
                const newPos: number[][] = []
                for (let i = 0; i < q.positions.length; i++) {
                    const p = q.positions[i]
                    const newP = [p[0]+d[0],p[1]+d[1]]
                    if (grid[newP[1]][newP[0]] == '#') newPos.push(p)
                    else newPos.push(newP)
                }
                const s = JSON.stringify(newPos)
                const v = V.get(s) ?? Infinity
                if (v <= (q.moves+1)) continue
                //if (V.has(s)) continue
                //V.add(s)
                V.set(s, q.moves+1)
                const dis = Math.max(...newPos.map((r,i) => Math.abs(r[0]-goalX[i]) + Math.abs(r[1]-goalY)))
                Q.push({positions: newPos, moves: q.moves + 1},dis + q.moves + 1)
            }
        }
        console.log(min)
        return min
    }

    interface State {
        positions: number[][]
        moves: number
    }
}



function findDistanceToGoal(G: Record<string, string[]>, start: string, goals: string[]) {

    const D: Record<string, number> = {}
    D[start] = 0
    const Q = new Queue<string>()
    Q.push(start)
    while(!Q.isEmpty()) {
        const q = Q.pop()
        if (goals.includes(q)) return {d:D[q],g:q}

        for (const n of G[q]) {
            if (D[n] !== undefined) continue
            D[n] = D[q] + 1
            Q.push(n)
        }
    }
    throw "No goal reached"

}

function parseRegion(region: string[]): {G: Record<string, string[]>, robots: string[], shelters: string[]} {
    const G: Record<string, string[]> = {}
    const robots: string[] = []
    const shelters: string[] = []

    for (let y = 0; y < region.length; y++) {
        for (let x = 0; x < region[y].length; x++) {
            const t = region[y][x]
            if (t == '#') continue
            if (t == '@') robots.push(s(x,y))
            if (t == 'S') shelters.push(s(x,y))

            const tNode = s(x,y)
            if (region[y][x+1] !== '#') {
                addEdge(tNode, s(x+1,y))
            }
            if (region[y+1][x] !== '#') {
                addEdge(tNode, s(x,y+1))
            }
        }
    }

    function s(x:number,y:number) {
        return `${x}|${y}`
    }
    function addEdge(s1: string, s2: string) {
        if (G[s1] === undefined) G[s1] = []
        if (G[s2] === undefined) G[s2] = []
        G[s1].push(s2)
        G[s2].push(s1)
    }

    return {G,robots,shelters}
}

function splitRegions(input: string[]) {
    let curRegion: string[] = []
    const regions: string[][] = []
    for (const i of input) {
        if (i.length == 0) {
            regions.push(curRegion)
            curRegion = []
            continue
        }
        curRegion.push(i)
    }
    regions.push(curRegion)
    return regions
}